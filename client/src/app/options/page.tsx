import { Suspense } from "react";
import type { Metadata } from "next";
import { OptionsExperience } from "@/features/options/OptionsExperience";
import { getDictionary } from "@/lib/i18n";
import { readPreferences } from "@/lib/preferences.server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await readPreferences();
  const t = getDictionary(locale);

  return {
    title: `${t.options.title} — Travel Guide`,
    description: t.options.description,
  };
}

export default function OptionsPage() {
  return (
    <Suspense
      fallback={
        <div className="page-container py-20 text-center text-sm text-[var(--muted)]">
          <span className="animate-soft-pulse">•••</span>
        </div>
      }
    >
      <OptionsExperience />
    </Suspense>
  );
}
