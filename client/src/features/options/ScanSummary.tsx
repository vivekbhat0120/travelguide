"use client";

import { useEffect, useState } from "react";
import { QrCode } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";
import { LOCALE_META, interpolate } from "@/lib/i18n";
import { loadScanResult } from "@/services/session";
import type { ScanResult } from "@/types/scan";

export function ScanSummary() {
  const { t, locale } = usePreferences();
  const [scan, setScan] = useState<ScanResult | null>(null);

  useEffect(() => {
    setScan(loadScanResult());
  }, []);

  return (
    <div className="surface-card p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
        {t.continue.scanTitle}
      </p>
      {scan ? (
        <div className="mt-3 flex items-start gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}
          >
            <QrCode className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{scan.code}</p>
            <p className="text-xs text-[var(--muted)]">
              {interpolate(t.continue.scannedVia, {
                source: t.common.sources[scan.source],
                date: new Date(scan.scannedAt).toLocaleString(
                  LOCALE_META[locale].htmlLang,
                ),
              })}
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-[var(--muted)]">{t.continue.noScan}</p>
      )}
    </div>
  );
}
