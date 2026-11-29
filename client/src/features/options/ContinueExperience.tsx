"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  ScanLine,
  Sparkles,
} from "lucide-react";
import { FlowSteps } from "@/components/FlowSteps";
import { OptionIcon } from "@/components/OptionIcon";
import { usePreferences } from "@/components/PreferencesProvider";
import { ScanSummary } from "@/features/options/ScanSummary";
import {
  getTravelOption,
  type TravelOptionId,
} from "@/features/options/config";
import { PlannerExperience } from "@/features/planner/PlannerExperience";
import { PreferencesExperience } from "@/features/preferences/PreferencesExperience";
import { interpolate } from "@/lib/i18n";

interface ContinueExperienceProps {
  optionId: TravelOptionId;
}

export function ContinueExperience({ optionId }: ContinueExperienceProps) {
  const { t } = usePreferences();
  const option = t.options.options[optionId];
  const optionConfig = getTravelOption(optionId);

  if (optionId === "planner") {
    return <PlannerExperience />;
  }

  if (optionId === "preferences") {
    return <PreferencesExperience />;
  }

  return (
    <div className="page-container py-10 sm:py-14">
      <Link href="/options" className="btn btn-ghost mb-7 -ml-3 px-3">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t.common.backToOptions}
      </Link>

      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow-pill">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {t.continue.step}
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            {t.continue.eyebrow}
          </h1>
        </div>
        <FlowSteps
          current={3}
          labels={[t.home.steps[0].title, t.home.steps[1].title, t.home.steps[2].title]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        <section className="glass-card p-6 sm:p-9">
          <span className={`icon-tile !h-14 !w-14 tone-${optionConfig?.tone ?? "sky"}`}>
            <OptionIcon
              name={optionConfig?.icon ?? "compass"}
              className="h-7 w-7"
            />
          </span>

          <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
            {option.title}
          </h2>
          <p className="section-copy mt-3">{option.description}</p>

          <div
            className="mt-8 rounded-2xl border p-5 sm:p-6"
            style={{ borderColor: "var(--accent-border)", background: "var(--accent-soft)" }}
          >
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-strong)]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {t.continue.intro}
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              {t.continue.introDescription}
            </p>

            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
              {t.continue.upcomingTitle}
            </p>
            <ul className="mt-3 space-y-3">
              {option.nextSteps.map((step) => (
                <li key={step} className="flex items-start gap-2.5 text-sm text-[var(--text)]">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  {step}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/options" className="btn btn-primary">
              {t.common.chooseAnother}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/scan" className="btn btn-secondary">
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              {t.common.scanAnother}
            </Link>
          </div>
        </section>

        <aside className="space-y-5">
          <ScanSummary />
          <div className="surface-card p-5">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              {t.continue.completeTitle}
            </p>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {interpolate(t.continue.completeDescription, { option: option.title })}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
