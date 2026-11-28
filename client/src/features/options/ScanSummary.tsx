"use client";

import { useEffect, useState } from "react";
import { QrCode } from "lucide-react";
import { loadScanResult } from "@/services/session";
import type { ScanResult } from "@/types/scan";

export function ScanSummary() {
  const [scan, setScan] = useState<ScanResult | null>(null);

  useEffect(() => {
    setScan(loadScanResult());
  }, []);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        Your scan
      </p>
      {scan ? (
        <div className="mt-3 flex items-start gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <QrCode className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{scan.code}</p>
            <p className="text-xs text-slate-500">
              Scanned via {scan.source} · {new Date(scan.scannedAt).toLocaleString()}
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-500">
          No QR scan detected in this browser session.
        </p>
      )}
    </div>
  );
}
