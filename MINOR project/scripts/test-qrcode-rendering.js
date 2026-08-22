const crypto = require("crypto");
const os = require("os");
const QRCode = require("qrcode");

const QR_SECRET = process.env.SUPABASE_JWT_SECRET || process.env.NEXTAUTH_SECRET || "restomind-customer-qr-secret-key-2026";

function generateQRToken(payload) {
  const data = { ...payload, issuedAt: Date.now() };
  const json = JSON.stringify(data);
  const base64Data = Buffer.from(json).toString("base64url");
  const signature = crypto.createHmac("sha256", QR_SECRET).update(base64Data).digest("base64url");
  return `${base64Data}.${signature}`;
}

function verifyQRToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [base64Data, signature] = parts;
  const expectedSignature = crypto.createHmac("sha256", QR_SECRET).update(base64Data).digest("base64url");
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSignature);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    return JSON.parse(Buffer.from(base64Data, "base64url").toString("utf-8"));
  } catch (err) {
    return null;
  }
}

function getLocalNetworkIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    const ifaceList = interfaces[name];
    if (!ifaceList) continue;
    for (const iface of ifaceList) {
      if (iface.family === "IPv4" && !iface.internal) return iface.address;
    }
  }
  return "192.168.1.100";
}

function buildCustomerQRUrl(params, reqHost) {
  const token = params.token || generateQRToken(params);
  let baseUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  if (!baseUrl && reqHost) baseUrl = `http://${reqHost}`;
  if (!baseUrl || baseUrl.includes("localhost") || baseUrl.includes("127.0.0.1")) {
    let port = "3000";
    if (reqHost && reqHost.includes(":")) port = reqHost.split(":")[1];
    baseUrl = `http://${getLocalNetworkIP()}:${port}`;
  }
  baseUrl = baseUrl.replace(/\/$/, "");
  const url = new URL(`${baseUrl}/customer/login`);
  url.searchParams.set("restaurantId", params.restaurantId);
  url.searchParams.set("branchId", params.branchId);
  url.searchParams.set("tableId", params.tableId);
  url.searchParams.set("tableNumber", params.tableNumber);
  url.searchParams.set("token", token);
  return url.toString();
}

async function testQCRendering() {
  console.log("\n========================================================");
  console.log("📷 TESTING CUSTOMER QR RENDERING & SCANNING PIPELINE");
  console.log("========================================================\n");

  try {
    const params = {
      restaurantId: "rest-12345",
      branchId: "branch-67890",
      tableId: "table-11111",
      tableNumber: "T-01",
    };

    const token = generateQRToken(params);
    const targetUrl = buildCustomerQRUrl({ ...params, token }, "192.168.1.15:3000");

    console.log(`📍 Target Scannable QR URL: ${targetUrl}`);

    // Generate PNG Data URL with qrcode npm package
    const qrDataUrl = await QRCode.toDataURL(targetUrl, {
      errorCorrectionLevel: "H",
      width: 512,
      margin: 4,
      color: { dark: "#000000", light: "#FFFFFF" },
    });

    console.log(`✅ QR PNG Data URL generated successfully!`);
    console.log(`   Prefix: ${qrDataUrl.substring(0, 35)}...`);
    console.log(`   Data URL Length: ${qrDataUrl.length} characters`);

    // Verify it is a valid PNG base64 Data URL
    if (!qrDataUrl.startsWith("data:image/png;base64,")) {
      throw new Error("❌ FAIL: QR Data URL is not a valid PNG image data URL!");
    }

    // Verify token & target payload
    const payload = verifyQRToken(token);
    if (!payload || payload.tableNumber !== "T-01") {
      throw new Error("❌ FAIL: QR token payload verification failed!");
    }

    console.log(`✅ QR Token Signature Verified for Table ${payload.tableNumber}!`);
    console.log("========================================================");
    console.log("🎉 CUSTOMER QR RENDERING PIPELINE VERIFIED 100%!");
    console.log("========================================================\n");

    process.exit(0);
  } catch (err) {
    console.error("\n❌ TEST FAILED:", err.message || err);
    process.exit(1);
  }
}

testQCRendering();
