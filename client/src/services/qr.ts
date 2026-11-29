import type { ScanResult, ScanSource } from "@/types/scan";

/**
 * QR payloads can be a plain code, a deep link such as
 * https://example.com/qr?code=ABC123, or JSON like {"code":"ABC123"}.
 * Normalize them to a single code so the rest of the app does not care.
 */
export function normalizeQrPayload(payload: string): string {
  const raw = payload.trim();

  if (!raw) {
    return "";
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      const record = parsed as Record<string, unknown>;
      const candidate = record.code ?? record.qr ?? record.qrCode ?? record.id;
      if (typeof candidate === "string" && candidate.trim()) {
        return candidate.trim();
      }
    }
  } catch {
    // Not JSON; continue with URL / plain-code handling.
  }

  try {
    const url = new URL(raw);
    const candidate =
      url.searchParams.get("code") ??
      url.searchParams.get("qr") ??
      url.searchParams.get("id");
    if (candidate?.trim()) {
      return candidate.trim();
    }
    const segment = url.pathname.split("/").filter(Boolean).pop();
    if (segment) {
      return decodeURIComponent(segment);
    }
  } catch {
    // Not a URL; treat the payload as a plain code.
  }

  return raw;
}

/** Normalize a pasted Travel Guide link before it enters the scan flow. */
export function normalizeQrLink(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;

  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    if (!url.hostname.includes(".") && url.hostname !== "localhost") {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export function createScanResult(
  payload: string,
  source: ScanSource,
): ScanResult {
  return {
    code: normalizeQrPayload(payload),
    raw: payload.trim(),
    source,
    scannedAt: new Date().toISOString(),
  };
}

/** Deterministic demo payload used by the "Try a demo scan" button. */
export const DEMO_QR_PAYLOAD = "https://travelguide.app/qr?code=DEMO-TRAVEL-GUIDE";
