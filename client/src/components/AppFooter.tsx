"use client";

import Link from "next/link";
import { Compass, ExternalLink, Heart } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";

export function AppFooter() {
  const { t } = usePreferences();

  return (
    <footer
      className="mt-8 border-t"
      style={{
        borderColor: "var(--border)",
        background: "var(--surface-tint)",
      }}
    >
      <div className="page-container flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
            style={{ background: "linear-gradient(135deg, #14b8a6, #4f46e5)" }}
          >
            <Compass className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold">Travel Guide</p>
            <p className="mt-0.5 text-xs text-[var(--muted)]">{t.footer.tagline}</p>
          </div>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[var(--muted)]">
          <Link href="/" className="transition hover:text-[var(--accent-strong)]">
            {t.nav.home}
          </Link>
          <Link href="/scan" className="transition hover:text-[var(--accent-strong)]">
            {t.nav.scan}
          </Link>
          <Link href="/options" className="transition hover:text-[var(--accent-strong)]">
            {t.nav.options}
          </Link>
        </nav>

        <div className="flex flex-col gap-1 text-xs text-[var(--subtle)] sm:items-end">
          <p className="inline-flex items-center gap-1.5">
            <Heart className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            {t.footer.madeFor}
          </p>
          <a
            href="https://treccompany.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition hover:text-[var(--accent-strong)]"
          >
            {t.footer.poweredBy}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
