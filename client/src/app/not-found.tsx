"use client";

import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";

export default function NotFound() {
  const { t } = usePreferences();

  return (
    <div className="page-container flex flex-col items-center py-24 text-center">
      <span
        className="flex h-16 w-16 items-center justify-center rounded-3xl border"
        style={{
          background: "var(--accent-soft)",
          borderColor: "var(--accent-border)",
          color: "var(--accent-strong)",
        }}
      >
        <Compass className="h-8 w-8" aria-hidden="true" />
      </span>
      <h1 className="mt-7 text-3xl font-bold tracking-tight sm:text-4xl">
        {t.notFound.title}
      </h1>
      <p className="section-copy mt-3 text-center">{t.notFound.description}</p>
      <Link href="/options" className="btn btn-primary mt-8">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t.notFound.button}
      </Link>
    </div>
  );
}
