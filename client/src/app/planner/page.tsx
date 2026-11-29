import type { Metadata } from "next";
import { PlannerExperience } from "@/features/planner/PlannerExperience";
import { getDictionary } from "@/lib/i18n";
import { readPreferences } from "@/lib/preferences.server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await readPreferences();
  const copy = getDictionary(locale).planner;
  return {
    title: `${copy.title} — Travel Guide`,
    description: copy.description,
  };
}

export default function PlannerPage() {
  return <PlannerExperience />;
}
