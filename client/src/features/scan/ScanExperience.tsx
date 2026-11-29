"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Link2,
  MapPinned,
  ScanLine,
  Sparkles,
} from "lucide-react";
import { FlowSteps } from "@/components/FlowSteps";
import { QrScanner, type ScannerStatus } from "@/components/QrScanner";
import { usePreferences } from "@/components/PreferencesProvider";
import {
  createScanResult,
  DEMO_QR_PAYLOAD,
  normalizeQrLink,
} from "@/services/qr";
import { requestPreciseLocation } from "@/services/location";
import { saveScanResult } from "@/services/session";
import type { ScanResult } from "@/types/scan";

export function ScanExperience() {
  const router = useRouter();
  const { t } = usePreferences();
  const [scannerStatus, setScannerStatus] = useState<ScannerStatus>("requesting");
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [linkError, setLinkError] = useState("");

  const completeScan = useCallback(
    (result: ScanResult) => {
      saveScanResult(result);
      // Ask while the scan action is fresh so the browser prompt appears now.
      void requestPreciseLocation();
      const params = new URLSearchParams({
        code: result.code,
        source: result.source,
      });
      router.push(`/options?${params.toString()}`);
    },
    [router],
  );

  const handleDetected = useCallback(
    (payload: string) => {
      completeScan(createScanResult(payload, "camera"));
    },
    [completeScan],
  );

  const handleDemo = () => {
    completeScan(createScanResult(DEMO_QR_PAYLOAD, "demo"));
  };

  const handleLinkSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const link = normalizeQrLink(linkValue);

    if (!link) {
      setLinkError(t.scan.manualError);
      return;
    }

    setLinkError("");
    completeScan(createScanResult(link, "manual"));
  };

  const cameraBlocked =
    scannerStatus === "denied" ||
    scannerStatus === "unsupported" ||
    scannerStatus === "error";

  return (
    <div className="page-container py-10 sm:py-14">
      <Link href="/" className="btn btn-ghost mb-7 -ml-3 px-3">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t.common.backHome}
      </Link>

      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow-pill">
            <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
            {t.scan.step}
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            {t.scan.title}
          </h1>
          <p className="section-copy mt-3">{t.scan.description}</p>
        </div>
        <FlowSteps
          current={1}
          labels={[t.home.steps[0].title, t.home.steps[1].title, t.home.steps[2].title]}
        />
      </div>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] lg:items-start">
        <section aria-label={t.scan.title}>
          <QrScanner
            onDetected={handleDetected}
            onStatusChange={setScannerStatus}
            statusLabels={t.scan.status}
          />
          <p className="mt-3 text-center text-xs text-[var(--subtle)]">
            {t.scan.cameraNote}
          </p>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-xs text-[var(--muted)]">
            <MapPinned className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            {t.location.scanNote}
          </p>
        </section>

        <aside className="glass-card p-6 sm:p-7">
          <div>
            <h2 className="text-lg font-semibold">{t.scan.noQrTitle}</h2>
            <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
              {t.scan.noQrDescription}
            </p>
          </div>

          <button
            type="button"
            onClick={handleDemo}
            className="group mt-6 flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:border-[var(--accent-border)] hover:shadow-[var(--shadow-sm)]"
            style={{ borderColor: "var(--accent-border)", background: "var(--accent-soft)" }}
          >
            <span className="flex items-center gap-3">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-xl border"
                style={{ background: "var(--surface)", borderColor: "var(--accent-border)", color: "var(--accent-strong)" }}
              >
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{t.scan.demoTitle}</span>
                <span className="block text-xs text-[var(--muted)]">
                  {t.scan.demoDescription}
                </span>
              </span>
            </span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[var(--accent-strong)] transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>

          <div className="my-6 flex items-center gap-3 text-xs text-[var(--subtle)]">
            <span className="h-px flex-1" style={{ background: "var(--border)" }} />
            {t.common.or.toUpperCase()}
            <span className="h-px flex-1" style={{ background: "var(--border)" }} />
          </div>

          {!linkOpen ? (
            <button
              type="button"
              onClick={() => setLinkOpen(true)}
              className="flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:border-[var(--accent-border)]"
              style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-xl border"
                style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--muted)" }}
              >
                <Link2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{t.scan.manualTitle}</span>
                <span className="block text-xs text-[var(--muted)]">
                  {t.scan.manualDescription}
                </span>
              </span>
            </button>
          ) : (
            <form onSubmit={handleLinkSubmit} className="space-y-3">
              <label htmlFor="manual-link" className="block text-sm font-medium">
                {t.scan.manualLabel}
              </label>
              <input
                id="manual-link"
                type="text"
                value={linkValue}
                onChange={(event) => {
                  setLinkValue(event.target.value);
                  setLinkError("");
                }}
                placeholder={t.scan.manualPlaceholder}
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition placeholder:text-[var(--subtle)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
                style={{ background: "var(--surface)", borderColor: "var(--border-strong)", color: "var(--text)" }}
                inputMode="url"
                autoComplete="url"
                spellCheck={false}
                aria-invalid={Boolean(linkError)}
                aria-describedby={linkError ? "manual-link-error" : undefined}
              />
              {linkError && (
                <p id="manual-link-error" className="text-xs" style={{ color: "#f87171" }}>
                  {linkError}
                </p>
              )}
              <button type="submit" className="btn btn-primary w-full">
                {t.scan.manualSubmit}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          )}

          {cameraBlocked && (
            <p
              className="mt-5 rounded-xl px-4 py-3 text-xs leading-5"
              style={{ background: "var(--warning-soft)", color: "var(--warning)" }}
            >
              {t.scan.cameraBlocked}
            </p>
          )}

          <div className="mt-7 border-t pt-5" style={{ borderColor: "var(--border)" }}>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
              {t.scan.nextTitle}
            </p>
            <ol className="mt-3 space-y-2.5">
              {t.scan.nextSteps.map((step, index) => (
                <li key={step} className="flex items-start gap-2.5 text-sm text-[var(--muted)]">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span>{index + 1}. {step}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
