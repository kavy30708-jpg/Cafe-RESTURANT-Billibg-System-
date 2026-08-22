import QRCode from "qrcode";

export interface QROptions {
  width?: number;
  margin?: number;
  errorCorrectionLevel?: "L" | "M" | "Q" | "H";
}

/**
 * Generates a high-contrast PNG Data URL using the official `qrcode` library.
 * Standard options: errorCorrectionLevel: "H", width: 512, margin: 4.
 */
export async function generateQRDataURL(text: string, options?: QROptions): Promise<string> {
  const width = options?.width || 512;
  const margin = options?.margin !== undefined ? options?.margin : 4;
  const errorCorrectionLevel = options?.errorCorrectionLevel || "H";

  return await QRCode.toDataURL(text, {
    errorCorrectionLevel,
    width,
    margin,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });
}

/**
 * Generates an SVG string representation using the official `qrcode` library.
 */
export async function generateQRSVG(text: string, options?: QROptions): Promise<string> {
  const width = options?.width || 512;
  const margin = options?.margin !== undefined ? options?.margin : 4;
  const errorCorrectionLevel = options?.errorCorrectionLevel || "H";

  return await QRCode.toString(text, {
    type: "svg",
    errorCorrectionLevel,
    width,
    margin,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });
}
