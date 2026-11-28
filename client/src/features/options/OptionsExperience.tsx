"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check, QrCode, ScanLine } from "lucide-react";
import { OptionIcon } from "@/components/OptionIcon";
import {
  TRAVEL_OPTIONS,
  type TravelOptionId,
} from "@/features/options/config";
import { createScanResult, DEMO_QR_PAYLOAD } from "@/services/qr";
import { loadScanResult, saveScanResult } from "@/services/session";
import type { ScanResult, ScanSource } from "@/types/scan";

const SCAN_SOURCES: ScanSource[] = ["camera", "demo", "manual"];

function isScanSource(value: string | null): value is ScanSource {
  return value !== null && SCAN_SOURCES.includes(value as ScanSource);
}

export function OptionsExperience() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const codeParam = searchParams.get("code");
  const sourceParam = searchParams.get("source");
  const isDemo = searchParams.get("demo") === "1";

  const [scan, setScan] = useState<ScanResult | null>(null);
  const [selected, setSelected] = useState<TravelOptionId | null>(null);

  useEffect(() => {
    let result: ScanResult | null = null;

    if (codeParam && isScanSource(sourceParam)) {
      result = createScanResult(codeParam, sourceParam);
    } else if (isDemo) {
      result = createScanResult(DEMO_QR_PAYLOAD, "demo");
    } else {
      result = loadScanResult();
    }

    if (result) {
      saveScanResult(result);
    }
    setScan(result);
  }, [codeParam, sourceParam, isDemo]);

  const selectedOption = TRAVEL_OPTIONS.find((option) => option.id === selected);

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        href="/scan"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
      >
        <ScanLine className="h-4 w-4" aria-hidden="true" />
        Scan another code
      </Link>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <p className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-teal-700">
          <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
          Step 2 of 3
        </p>
        <div
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
            scan ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              scan ? "animate-soft-pulse bg-emerald-500" : "bg-slate-400"
            }`}
          />
          {scan ? (
            <>
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              Code {scan.code} ready · via {scan.source}
            </>
          ) : (
            "Preview mode — no QR scan detected"
          )}
        </div>
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        What would you like to do?
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
        Choose one option to continue. You can always come back and pick a different one.
      </p>

      <div
        role="radiogroup"
        aria-label="Travel options"
        className="mt-8 grid gap-4 sm:grid-cols-2"
      >
        {TRAVEL_OPTIONS.map((option) => {
          const isSelected = selected === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(option.id)}
              className={`group relative flex items-start gap-4 rounded-2xl border p-5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 sm:p-6 ${
                isSelected
                  ? "border-teal-500 bg-teal-50/60 ring-2 ring-teal-100"
                  : `border-slate-200 bg-white ${option.tileClass}`
              }`}
            >
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${option.iconClass}`}
              >
                <OptionIcon name={option.icon} className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold text-slate-900">
                  {option.title}
                </span>
                <span className="mt-1 block text-sm leading-6 text-slate-600">
                  {option.description}
                </span>
              </span>
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  isSelected
                    ? "border-teal-600 bg-teal-600 text-white"
                    : "border-slate-300 bg-white"
                }`}
              >
                {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          {selectedOption ? (
            <>
              Selected:{" "}
              <span className="font-semibold text-slate-900">{selectedOption.title}</span>
            </>
          ) : (
            "Pick an option above to enable Continue."
          )}
        </p>
        <button
          type="button"
          disabled={!selected}
          onClick={() => selected && router.push(`/continue/${selected}`)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
        >
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
