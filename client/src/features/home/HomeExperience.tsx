"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  Check,
  Compass,
  ExternalLink,
  Globe2,
  Mail,
  MapPinned,
  Phone,
  QrCode,
  Route,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { OptionIcon } from "@/components/OptionIcon";
import { FlowSteps } from "@/components/FlowSteps";
import { usePreferences } from "@/components/PreferencesProvider";
import { TRAVEL_OPTIONS } from "@/features/options/config";
import { requestPreciseLocation } from "@/services/location";

const STEP_ICONS = [QrCode, Sparkles, Route];
const STEP_TONES = ["tone-sky", "tone-emerald", "tone-violet"];

export function HomeExperience() {
  const { t } = usePreferences();
  const about = t.home.about;
  const trecMetrics = [
    { value: about.experienceValue, label: about.experienceLabel },
    { value: about.digitalValue, label: about.digitalLabel },
    {
      value: String(about.services.length),
      label: about.servicesCountLabel,
    },
    { value: about.supportValue, label: about.supportLabel },
  ];

  return (
    <>
      <section className="relative overflow-hidden pb-4 pt-12 sm:pt-20">
        <div
          aria-hidden="true"
          className="animate-float absolute -right-24 top-10 h-72 w-72 rounded-full blur-3xl"
          style={{ background: "var(--glow-a)" }}
        />
        <div
          aria-hidden="true"
          className="absolute -left-32 top-64 h-80 w-80 rounded-full blur-3xl"
          style={{ background: "var(--glow-b)" }}
        />

        <div className="page-container relative grid items-center gap-14 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <p className="eyebrow-pill">
              <MapPinned className="h-3.5 w-3.5" aria-hidden="true" />
              {t.home.eyebrow}
            </p>

            <h1 className="mt-6 max-w-2xl text-[2.7rem] font-bold leading-[1.06] tracking-tight sm:text-6xl lg:text-[4.2rem]">
              {t.home.titleLead}{" "}
              <span className="hero-accent">{t.home.titleAccent}</span>
            </h1>

            <p className="section-copy mt-6 text-lg">{t.home.description}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/scan" className="btn btn-primary px-7 py-3.5 text-base">
                <QrCode className="h-5 w-5" aria-hidden="true" />
                {t.home.primaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/options?demo=1" className="btn btn-secondary px-7 py-3.5 text-base">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {t.home.secondaryCta}
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--muted)]">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                {t.home.trust}
              </span>
              <span className="inline-flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
                English · ಕನ್ನಡ · हिन्दी
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-[3rem] opacity-70 blur-2xl"
              style={{ background: "var(--glow-a)" }}
            />
            <div className="glass-card relative overflow-hidden p-7 sm:p-9">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--subtle)]">
                  {t.home.passLabel}
                </span>
                <span className="eyebrow-pill !py-1 text-[10px]">
                  <span className="animate-soft-pulse h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                  {t.home.passStatus}
                </span>
              </div>

              <div className="my-8 flex justify-center">
                <div className="relative rounded-3xl border border-white/10 bg-[#0b1723] p-5 shadow-[var(--shadow)]">
                  <div className="grid grid-cols-7 gap-1.5">
                    {Array.from({ length: 49 }).map((_, index) => (
                      <span
                        key={index}
                        data-off={
                          !(
                            (index * 7 + Math.floor(index / 7)) % 3 === 0 ||
                            index % 11 === 0
                          )
                        }
                        className="qr-chip"
                      />
                    ))}
                  </div>
                  <span className="absolute -bottom-3 -right-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--surface)] text-[var(--accent)] shadow-[var(--shadow-sm)]">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </div>

              <p className="text-center text-base font-semibold">{t.home.passTitle}</p>
              <p className="mt-1 text-center text-xs text-[var(--muted)]">
                {t.home.passSubtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="page-container relative mt-14">
          <div className="glass-card grid grid-cols-3 divide-x"
            style={{ borderColor: "var(--border)" }}
          >
            {t.home.highlights.map((item) => (
              <div key={item.label} className="px-3 py-5 text-center sm:px-6 sm:py-6">
                <p className="text-2xl font-bold text-[var(--accent-strong)] sm:text-3xl">
                  {item.value}
                </p>
                <p className="mt-1 text-[11px] leading-4 text-[var(--muted)] sm:text-xs">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about-trec" className="page-container pb-16 sm:pb-24">
        <div className="spotlight-card">
          <div className="grid lg:grid-cols-[1.02fr_0.98fr]">
            <div className="p-7 sm:p-10 lg:p-12">
              <p className="eyebrow-pill">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                {about.eyebrow}
              </p>
              <h2 className="section-title mt-4">{about.title}</h2>
              <p className="section-copy mt-4">{about.description}</p>

              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {trecMetrics.map((metric) => (
                  <div key={metric.label} className="trec-metric">
                    <p className="text-xl font-bold text-[var(--accent-strong)] sm:text-2xl">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-[11px] leading-4 text-[var(--muted)]">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div
                  className="flex items-start gap-3 rounded-2xl border p-4"
                  style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
                >
                  <MapPinned
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
                      {about.locationLabel}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-[var(--text)]">
                      {about.location}
                    </p>
                  </div>
                </div>
                <div
                  className="flex items-start gap-3 rounded-2xl border p-4"
                  style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
                >
                  <Building2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--secondary)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
                      {about.addressLabel}
                    </p>
                    <p className="mt-1 break-words text-sm leading-6 text-[var(--muted)]">
                      {about.address}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs text-[var(--subtle)]">
                <span className="font-semibold text-[var(--muted)]">
                  {about.businessHoursLabel}:
                </span>{" "}
                {about.businessHours}
              </p>

              <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href="https://treccompany.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary px-6"
                >
                  <Globe2 className="h-4 w-4" aria-hidden="true" />
                  {about.cta}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
                    {about.contactTitle}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <a
                      href={`mailto:${about.contactEmail}`}
                      className="inline-flex items-center gap-2 text-[var(--muted)] transition-colors hover:text-[var(--accent-strong)]"
                    >
                      <Mail className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                      {about.contactEmail}
                    </a>
                    <a
                      href={`tel:${about.contactPhone.replace(/\s/g, "")}`}
                      className="inline-flex items-center gap-2 text-[var(--muted)] transition-colors hover:text-[var(--accent-strong)]"
                    >
                      <Phone className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                      {about.contactPhone}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="border-t p-7 sm:p-10 lg:border-l lg:border-t-0"
              style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
            >
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
                <TrendingUp className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                {about.resultsTitle}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {about.results.map((result) => (
                  <div key={result.label} className="trec-result">
                    <p className="text-2xl font-bold text-[var(--accent-strong)]">
                      {result.value}
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-[var(--muted)]">
                      {result.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-7 grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
                    {about.servicesTitle}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {about.services.map((service) => (
                      <li key={service} className="flex items-start gap-2 text-sm text-[var(--text)]">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                          aria-hidden="true"
                        />
                        {service}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
                    {about.valuesTitle}
                  </p>
                  <ul className="mt-3 space-y-3">
                    {about.values.map((value) => (
                      <li key={value.title}>
                        <p className="text-sm font-semibold text-[var(--text)]">
                          {value.title}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                          {value.description}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-7 border-t pt-5" style={{ borderColor: "var(--border)" }}>
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
                  <Award className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
                  {about.partnersTitle}
                </p>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {about.partners}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-container py-16 sm:py-24">
        <p className="eyebrow-pill">{t.home.optionsEyebrow}</p>
        <h2 className="section-title mt-4">{t.home.optionsTitle}</h2>
        <p className="section-copy mt-3">{t.home.optionsDescription}</p>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRAVEL_OPTIONS.map((option) => {
            const copy = t.options.options[option.id];
            return (
              <Link
                key={option.id}
                href="/options"
                onClick={() => {
                  if (option.id === "planner") void requestPreciseLocation();
                }}
                className="surface-card card-lift group flex flex-col p-6"
              >
                <span className={`icon-tile ${option.tone}`}>
                  <OptionIcon name={option.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-base font-semibold">{copy.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-[var(--muted)]">
                  {copy.description}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-strong)]">
                  {t.common.continue}
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="page-container pb-16 sm:pb-24">
        <div className="surface-card overflow-hidden p-7 sm:p-10">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div>
              <p className="eyebrow-pill">{t.home.stepsEyebrow}</p>
              <h2 className="section-title mt-4">{t.home.stepsTitle}</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {t.home.steps.map((step, index) => {
                const Icon = STEP_ICONS[index];
                return (
                  <div key={step.title} className="rounded-2xl border p-5"
                    style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
                  >
                    <span className={`icon-tile ${STEP_TONES[index]}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--subtle)]">
                      0{index + 1}
                    </p>
                    <h3 className="mt-1 text-base font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-10 border-t pt-8" style={{ borderColor: "var(--border)" }}>
            <FlowSteps
              current={1}
              labels={[t.home.steps[0].title, t.home.steps[1].title, t.home.steps[2].title]}
            />
          </div>
        </div>
      </section>

      <section className="page-container pb-20">
        <div
          className="relative overflow-hidden rounded-[2rem] px-7 py-12 text-center sm:px-12"
          style={{
            background: "linear-gradient(135deg, var(--accent-soft), var(--secondary-soft))",
            border: "1px solid var(--accent-border)",
          }}
        >
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl"
            style={{ background: "var(--glow-b)" }}
          />
          <div className="relative">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t.home.ctaTitle}
            </h2>
            <p className="section-copy mx-auto mt-3">{t.home.ctaDescription}</p>
            <Link href="/scan" className="btn btn-primary mt-7 px-7 py-3.5 text-base">
              <QrCode className="h-5 w-5" aria-hidden="true" />
              {t.home.ctaButton}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
