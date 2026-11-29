import type { Metadata } from "next";
import { PlanResultsExperience } from "@/features/planner/PlanResultsExperience";
import { getDictionary } from "@/lib/i18n";
import { readPreferences } from "@/lib/preferences.server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await readPreferences();
  const copy = getDictionary(locale).planner;
  return {
    title: `${copy.resultsTitle} — Travel Guide`,
    description: copy.resultsDescription,
  };
}

export default function PlanResultsPage() {
  return <PlanResultsExperience />;
}
