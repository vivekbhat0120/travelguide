export type ScanSource = "camera" | "demo" | "manual";

export interface ScanResult {
  /** Normalized code extracted from the QR payload. */
  code: string;
  /** Original QR payload, kept for debugging and future backend mapping. */
  raw: string;
  source: ScanSource;
  scannedAt: string;
}
