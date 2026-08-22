try {
  const QRCode = require("qrcode");
  console.log("SUCCESS: qrcode module found!");
} catch (e) {
  console.log("NOT_FOUND: qrcode module error:", e.message);
}
