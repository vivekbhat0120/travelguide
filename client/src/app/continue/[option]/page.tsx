import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, ScanLine } from "lucide-react";
import { OptionIcon } from "@/components/OptionIcon";
import {
  getTravelOption,
  TRAVEL_OPTIONS,
} from "@/features/options/config";
import { ScanSummary } from "@/features/options/ScanSummary";

interface ContinuePageProps {
  params: Promise<{ option: string }>;
}

export function generateStaticParams() {
  return TRAVEL_OPTIONS.map((option) => ({ option: option.id }));
}

export default async function ContinuePage({ params }: ContinuePageProps) {
  const { option } = await params;
  const selected = getTravelOption(option);

  if (!selected) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        href="/options"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to options
      </Link>

      <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-teal-700">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Step 3 of 3
      </p>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <span className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${selected.iconClass}`}>
            <OptionIcon name={selected.icon} className="h-7 w-7" />
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {selected.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
            {selected.description}
          </p>

          <div className="mt-8 rounded-2xl border border-teal-100 bg-teal-50/60 p-5">
            <p className="text-sm font-semibold text-teal-900">
              This is where the real experience begins.
            </p>
            <p className="mt-1 text-sm leading-6 text-teal-900/80">
              The interface is ready. These screens will connect to the Django API in the next phase.
            </p>
            <ul className="mt-4 space-y-2.5">
              {selected.nextSteps.map((step) => (
                <li key={step} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                  {step}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/options"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
            >
              Choose another option
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/scan"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              Scan another code
            </Link>
          </div>
        </section>

        <aside className="space-y-5">
          <ScanSummary />
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Flow complete
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Scan → choose → continue. The selected option is{" "}
              <span className="font-semibold text-slate-900">{selected.id}</span>.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
