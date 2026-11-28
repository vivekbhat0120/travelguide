import type { ScanResult, ScanSource } from "@/types/scan";

const SCAN_SESSION_KEY = "travel-guide:scan-result";

/** The scan only lives for the current browser tab session. */
export function saveScanResult(result: ScanResult): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(SCAN_SESSION_KEY, JSON.stringify(result));
}

export function loadScanResult(): ScanResult | null {
  if (typeof window === "undefined") return null;

  const stored = window.sessionStorage.getItem(SCAN_SESSION_KEY);
  if (!stored) return null;

  try {
    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return null;
    const result = parsed as Partial<ScanResult>;
    const source = result.source as ScanSource | undefined;

    if (
      typeof result.code !== "string" ||
      typeof result.raw !== "string" ||
      typeof result.scannedAt !== "string" ||
      !source
    ) {
      return null;
    }

    return {
      code: result.code,
      raw: result.raw,
      source,
      scannedAt: result.scannedAt,
    };
  } catch {
    return null;
  }
}

export function clearScanResult(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(SCAN_SESSION_KEY);
}
