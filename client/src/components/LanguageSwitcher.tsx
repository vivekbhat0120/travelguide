"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Languages } from "lucide-react";
import { LOCALES, LOCALE_META } from "@/lib/i18n";
import { usePreferences } from "@/components/PreferencesProvider";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = usePreferences();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.common.language}: ${LOCALE_META[locale].nativeLabel}`}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border px-2.5 text-sm font-medium transition hover:border-[var(--accent-border)] hover:text-[var(--accent-strong)] sm:px-3"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border)",
          color: "var(--text)",
        }}
      >
        <Languages className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        <span className="hidden sm:inline">{LOCALE_META[locale].nativeLabel}</span>
        <span className="sm:hidden">{locale.toUpperCase()}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[var(--subtle)] transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.common.language}
          className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-2xl border p-1.5 shadow-[var(--shadow)]"
          style={{ background: "var(--surface-strong)", borderColor: "var(--border)" }}
        >
          {LOCALES.map((option) => {
            const active = option === locale;
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLocale(option);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:bg-[var(--accent-soft)]"
                style={{ color: active ? "var(--accent-strong)" : "var(--text)" }}
              >
                <span className="flex flex-col">
                  <span className="font-medium">{LOCALE_META[option].nativeLabel}</span>
                  <span className="text-xs text-[var(--subtle)]">
                    {LOCALE_META[option].label}
                  </span>
                </span>
                {active && <Check className="h-4 w-4" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
