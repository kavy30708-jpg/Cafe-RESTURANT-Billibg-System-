import crypto from "crypto";
import os from "os";

const QR_SECRET = process.env.SUPABASE_JWT_SECRET || process.env.NEXTAUTH_SECRET || "restomind-customer-qr-secret-key-2026";

export interface QRTokenPayload {
  restaurantId: string;
  branchId: string;
  tableId: string;
  tableNumber: string;
  issuedAt: number;
}

/**
 * Generates a tamper-proof HMAC-SHA256 signed token for a dining table QR code.
 */
export function generateQRToken(payload: Omit<QRTokenPayload, "issuedAt">): string {
  const data: QRTokenPayload = {
    ...payload,
    issuedAt: Date.now(),
  };

  const json = JSON.stringify(data);
  const base64Data = Buffer.from(json).toString("base64url");
  const signature = crypto
    .createHmac("sha256", QR_SECRET)
    .update(base64Data)
    .digest("base64url");

  return `${base64Data}.${signature}`;
}

/**
 * Validates a signed QR token and extracts table metadata.
 * Returns null if token is invalid or tampered.
 */
export function verifyQRToken(token: string): QRTokenPayload | null {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [base64Data, signature] = parts;

  const expectedSignature = crypto
    .createHmac("sha256", QR_SECRET)
    .update(base64Data)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSignature);

  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const json = Buffer.from(base64Data, "base64url").toString("utf-8");
    const payload = JSON.parse(json) as QRTokenPayload;

    if (!payload.restaurantId || !payload.branchId || !payload.tableId || !payload.tableNumber) {
      return null;
    }

    return payload;
  } catch (err) {
    return null;
  }
}

/**
 * Gets the primary local network IPv4 address (e.g., 192.168.x.x or 10.x.x.x) for LAN testing.
 * Filters out internal loopback and virtual adapters (WSL, Hyper-V, VirtualBox, VMware, VPN).
 */
export function getLocalNetworkIP(): string {
  const interfaces = os.networkInterfaces();
  const skipKeywords = [
    "veth", "wsl", "virtual", "vmware", "vbox", "docker",
    "loopback", "pseudo", "vpn", "zerotier", "tailscale",
    "tap", "tun", "host-only"
  ];
  const preferredKeywords = ["wi-fi", "wifi", "wlan", "ethernet", "lan", "en0", "wlan0", "eth0"];

  // Pass 1: Look for physical Wi-Fi or Ethernet interfaces matching preferred names
  for (const name of Object.keys(interfaces)) {
    const lowerName = name.toLowerCase();
    if (skipKeywords.some((kw) => lowerName.includes(kw))) continue;
    if (preferredKeywords.some((kw) => lowerName.includes(kw))) {
      const ifaceList = interfaces[name];
      if (!ifaceList) continue;
      for (const iface of ifaceList) {
        if (iface.family === "IPv4" && !iface.internal && iface.address !== "127.0.0.1") {
          return iface.address;
        }
      }
    }
  }

  // Pass 2: Any non-internal IPv4 interface not in skip list
  for (const name of Object.keys(interfaces)) {
    const lowerName = name.toLowerCase();
    if (skipKeywords.some((kw) => lowerName.includes(kw))) continue;
    const ifaceList = interfaces[name];
    if (!ifaceList) continue;
    for (const iface of ifaceList) {
      if (iface.family === "IPv4" && !iface.internal && iface.address !== "127.0.0.1") {
        return iface.address;
      }
    }
  }

  // Pass 3: Any non-internal IPv4 as fallback
  for (const name of Object.keys(interfaces)) {
    const ifaceList = interfaces[name];
    if (!ifaceList) continue;
    for (const iface of ifaceList) {
      if (iface.family === "IPv4" && !iface.internal && iface.address !== "127.0.0.1") {
        return iface.address;
      }
    }
  }

  return "192.168.1.100";
}

/**
 * Generates the fully qualified scannable Customer QR URL.
 * Automatically avoids localhost/127.0.0.1/0.0.0.0 and uses LAN IP or configured app URL.
 */
export function buildCustomerQRUrl(
  params: {
    restaurantId: string;
    branchId: string;
    tableId: string;
    tableNumber: string;
    token?: string;
  },
  reqHost?: string | null
): string {
  const token = params.token || generateQRToken(params);
  
  let baseUrl = process.env.NEXT_PUBLIC_APP_URL || "";

  if (!baseUrl && reqHost) {
    baseUrl = `http://${reqHost}`;
  }

  if (!baseUrl && typeof window !== "undefined") {
    baseUrl = window.location.origin;
  }

  let port = "3000";
  if (reqHost && reqHost.includes(":")) {
    port = reqHost.split(":")[1];
  } else if (typeof window !== "undefined" && window.location.port) {
    port = window.location.port;
  }

  // Replace localhost, 127.0.0.1, or 0.0.0.0 with PC LAN IP for mobile scannability
  if (
    !baseUrl ||
    baseUrl.includes("localhost") ||
    baseUrl.includes("127.0.0.1") ||
    baseUrl.includes("0.0.0.0")
  ) {
    const lanIP = getLocalNetworkIP();
    baseUrl = `http://${lanIP}:${port}`;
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

