"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, MapPinned, QrCode, ScanLine } from "lucide-react";
import { FlowSteps } from "@/components/FlowSteps";
import { OptionIcon } from "@/components/OptionIcon";
import { usePreferences } from "@/components/PreferencesProvider";
import {
  TRAVEL_OPTIONS,
  type TravelOptionId,
} from "@/features/options/config";
import { interpolate } from "@/lib/i18n";
import {
  loadLocationRecord,
  requestPreciseLocation,
  type LocationRecord,
} from "@/services/location";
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
  const { t } = usePreferences();

  const codeParam = searchParams.get("code");
  const sourceParam = searchParams.get("source");
  const isDemo = searchParams.get("demo") === "1";

  const [scan, setScan] = useState<ScanResult | null>(null);
  const [selected, setSelected] = useState<TravelOptionId | null>(null);
  const [locationRecord, setLocationRecord] = useState<LocationRecord | null>(null);
  const [locating, setLocating] = useState(false);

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

  useEffect(() => {
    setLocationRecord(loadLocationRecord());
  }, []);

  const selectedOption = selected ? t.options.options[selected] : null;

  const locationChip = (() => {
    if (locating) return t.location.requesting;
    if (!locationRecord) return null;
    if (locationRecord.status === "ready") {
      return interpolate(t.location.ready, {
        accuracy: locationRecord.location
          ? String(Math.round(locationRecord.location.accuracy))
          : "—",
      });
    }
    if (locationRecord.status === "denied") return t.location.denied;
    if (locationRecord.status === "unavailable") return t.location.unavailable;
    return t.location.error;
  })();

  function handleOptionClick(optionId: TravelOptionId) {
    setSelected(optionId);
    if (optionId !== "planner") return;

    // Request GPS the moment "Plan my trip" is clicked.
    setLocating(true);
    void requestPreciseLocation().then((record) => {
      setLocationRecord(record);
      setLocating(false);
    });
  }

  return (
    <div className="page-container py-10 sm:py-14">
      <Link href="/scan" className="btn btn-ghost mb-7 -ml-3 px-3">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t.common.scanAnother}
      </Link>

      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow-pill">
            <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
            {t.options.step}
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            {t.options.title}
          </h1>
          <p className="section-copy mt-3">{t.options.description}</p>
        </div>
        <FlowSteps
          current={2}
          labels={[t.home.steps[0].title, t.home.steps[1].title, t.home.steps[2].title]}
        />
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium"
          style={{
            background: scan ? "var(--success-soft)" : "var(--surface-soft)",
            borderColor: scan ? "var(--accent-border)" : "var(--border)",
            color: scan ? "var(--success)" : "var(--muted)",
          }}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${scan ? "animate-soft-pulse bg-[var(--accent)]" : "bg-[var(--subtle)]"}`}
          />
          {scan ? (
            <>
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              {interpolate(t.options.scanSummary, {
                code: scan.code,
                source: t.common.sources[scan.source],
              })}
            </>
          ) : (
            t.options.noScan
          )}
        </div>
      </div>

      {locationChip && (
        <div
          role="status"
          className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium"
          style={{
            background:
              locating || locationRecord?.status !== "ready"
                ? "var(--warning-soft)"
                : "var(--success-soft)",
            borderColor: "var(--accent-border)",
            color:
              locating || locationRecord?.status !== "ready"
                ? "var(--warning)"
                : "var(--success)",
          }}
        >
          <MapPinned className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{locationChip}</span>
        </div>
      )}

      <div
        role="radiogroup"
        aria-label={t.options.title}
        className="grid gap-4 sm:grid-cols-2"
      >
        {TRAVEL_OPTIONS.map((option) => {
          const isSelected = selected === option.id;
          const copy = t.options.options[option.id];
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleOptionClick(option.id)}
              className={`surface-card card-lift group flex items-start gap-4 p-5 text-left sm:p-6 ${
                isSelected ? "ring-2 ring-[var(--accent)]" : ""
              }`}
              style={
                isSelected
                  ? { background: "var(--accent-soft)", borderColor: "var(--accent-border)" }
                  : undefined
              }
            >
              <span className={`icon-tile ${option.tone}`}>
                <OptionIcon name={option.icon} className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold">{copy.title}</span>
                <span className="mt-1.5 block text-sm leading-6 text-[var(--muted)]">
                  {copy.description}
                </span>
              </span>
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                  isSelected ? "border-[var(--accent)] bg-[var(--accent)]" : ""
                }`}
                style={!isSelected ? { borderColor: "var(--border-strong)" } : undefined}
              >
                {isSelected && (
                  <Check className="h-3.5 w-3.5 text-[var(--btn-text)]" aria-hidden="true" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className="sticky bottom-4 z-30 mt-8 flex flex-col gap-4 rounded-2xl border p-4 shadow-[var(--shadow)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-5"
        style={{
          background: "var(--surface-tint)",
          borderColor: "var(--border)",
        }}
      >
        <p className="text-sm text-[var(--muted)]">
          {selectedOption
            ? interpolate(t.options.selectedHint, { option: selectedOption.title })
            : t.options.selectHint}
        </p>
        <button
          type="button"
          disabled={!selected}
          onClick={() => selected && router.push(`/continue/${selected}`)}
          className="btn btn-primary px-7 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
        >
          {t.common.continue}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
