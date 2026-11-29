import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContinueExperience } from "@/features/options/ContinueExperience";
import {
  getTravelOption,
  TRAVEL_OPTIONS,
} from "@/features/options/config";
import { getDictionary } from "@/lib/i18n";
import { readPreferences } from "@/lib/preferences.server";

interface ContinuePageProps {
  params: Promise<{ option: string }>;
}

export function generateStaticParams() {
  return TRAVEL_OPTIONS.map((option) => ({ option: option.id }));
}

export async function generateMetadata({ params }: ContinuePageProps): Promise<Metadata> {
  const [{ option }, { locale }] = await Promise.all([params, readPreferences()]);
  const selected = getTravelOption(option);

  if (!selected) {
    return { title: "Travel Guide" };
  }

  const copy = getDictionary(locale).options.options[selected.id];
  return {
    title: `${copy.title} — Travel Guide`,
    description: copy.description,
  };
}

export default async function ContinuePage({ params }: ContinuePageProps) {
  const { option } = await params;
  const selected = getTravelOption(option);

  if (!selected) {
    notFound();
  }

  return <ContinueExperience optionId={selected.id} />;
}
