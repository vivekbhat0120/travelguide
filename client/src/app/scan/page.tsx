import type { Metadata } from "next";
import { ScanExperience } from "@/features/scan/ScanExperience";
import { getDictionary } from "@/lib/i18n";
import { readPreferences } from "@/lib/preferences.server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await readPreferences();
  const t = getDictionary(locale);

  return {
    title: `${t.scan.title} — Travel Guide`,
    description: t.scan.description,
  };
}

export default function ScanPage() {
  return <ScanExperience />;
}
