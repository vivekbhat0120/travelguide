"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Keyboard, ScanLine, Sparkles } from "lucide-react";
import { QrScanner, type ScannerStatus } from "@/components/QrScanner";
import { createScanResult, DEMO_QR_PAYLOAD } from "@/services/qr";
import { saveScanResult } from "@/services/session";
import type { ScanResult } from "@/types/scan";

export function ScanExperience() {
  const router = useRouter();
  const [scannerStatus, setScannerStatus] = useState<ScannerStatus>("requesting");
  const [manualOpen, setManualOpen] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [manualError, setManualError] = useState("");

  const completeScan = useCallback(
    (result: ScanResult) => {
      saveScanResult(result);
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

  const handleManualSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = manualCode.trim();

    if (!code) {
      setManualError("Enter the code printed with the QR code.");
      return;
    }

    setManualError("");
    completeScan(createScanResult(code, "manual"));
  };

  const cameraBlocked =
    scannerStatus === "denied" ||
    scannerStatus === "unsupported" ||
    scannerStatus === "error";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.85fr)] lg:items-start lg:gap-12">
      <section aria-labelledby="scanner-heading">
        <div className="mb-5">
          <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-teal-700">
            <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
            Step 1 of 2
          </p>
          <h1 id="scanner-heading" className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Scan the QR code
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            Hold the QR code inside the frame. We will read it automatically and take you to the next step.
          </p>
        </div>

        <QrScanner onDetected={handleDetected} onStatusChange={setScannerStatus} />

        <p className="mt-3 text-center text-xs text-slate-500">
          Camera access works on HTTPS or localhost. Nothing is uploaded while scanning.
        </p>
      </section>

      <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">No QR code handy?</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            You can still try the full flow with a demo scan or by entering a code.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDemo}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-4 text-left transition hover:border-teal-300 hover:bg-teal-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-teal-700 shadow-sm">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-slate-900">Try a demo scan</span>
              <span className="block text-xs text-slate-600">Jump straight to the options screen</span>
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
        </button>

        <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />
          OR
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        {!manualOpen ? (
          <button
            type="button"
            onClick={() => setManualOpen(true)}
            className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 px-4 py-4 text-left transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <Keyboard className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-slate-900">Enter a code manually</span>
              <span className="block text-xs text-slate-600">Use the code printed next to the QR</span>
            </span>
          </button>
        ) : (
          <form onSubmit={handleManualSubmit} className="space-y-3">
            <label htmlFor="manual-code" className="block text-sm font-medium text-slate-800">
              QR code
            </label>
            <input
              id="manual-code"
              value={manualCode}
              onChange={(event) => {
                setManualCode(event.target.value);
                setManualError("");
              }}
              placeholder="e.g. TG-2048 or https://…/qr?code=TG-2048"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              autoComplete="off"
            />
            {manualError && <p className="text-xs text-red-600">{manualError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              Continue with code
            </button>
          </form>
        )}

        {cameraBlocked && (
          <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
            Camera scanning is unavailable at the moment. The demo and manual options above still work.
          </p>
        )}

        <div className="mt-7 border-t border-slate-100 pt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">What happens next</p>
          <ol className="mt-3 space-y-2 text-sm text-slate-600">
            <li>1. We read and validate the QR code</li>
            <li>2. You choose what you want to do</li>
            <li>3. We open the screen you selected</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}
