import Link from "next/link";
import {
  ArrowRight,
  Compass,
  MapPinned,
  QrCode,
  Route,
  Sparkles,
} from "lucide-react";

const STEPS = [
  {
    icon: QrCode,
    title: "Scan",
    description: "Point your camera at a Travel Guide QR code to connect instantly.",
    color: "bg-teal-100 text-teal-700",
  },
  {
    icon: Sparkles,
    title: "Choose",
    description: "Pick what you need — explore places, find a stay, or plan a trip.",
    color: "bg-sky-100 text-sky-700",
  },
  {
    icon: Route,
    title: "Continue",
    description: "We open the right screen so you can keep moving with your plans.",
    color: "bg-violet-100 text-violet-700",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-teal-50/80 via-white to-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />

        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-teal-700">
              <MapPinned className="h-3.5 w-3.5" aria-hidden="true" />
              Travel discovery, simplified
            </p>

            <h1 className="max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Your next journey starts with a{" "}
              <span className="text-teal-600">scan.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              Scan a Travel Guide QR code, tell us what you feel like doing, and we will take you straight to the right place.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/scan"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
              >
                <QrCode className="h-4.5 w-4.5" aria-hidden="true" />
                Scan QR code
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/options?demo=1"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                Try the demo flow
              </Link>
            </div>

            <p className="mt-6 flex items-center gap-2 text-xs text-slate-500">
              <Compass className="h-4 w-4 text-teal-600" aria-hidden="true" />
              No account needed to explore the options.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute inset-4 rotate-3 rounded-[2.5rem] bg-teal-100/70" />
            <div className="absolute inset-4 -rotate-3 rounded-[2.5rem] bg-sky-100/70" />
            <div className="relative rounded-[2.25rem] border border-slate-200 bg-white p-7 shadow-xl shadow-slate-900/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Travel pass</span>
                <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700">Ready to scan</span>
              </div>
              <div className="my-7 flex justify-center">
                <div className="grid grid-cols-7 gap-1 rounded-2xl bg-slate-900 p-4">
                  {Array.from({ length: 49 }).map((_, index) => (
                    <span
                      key={index}
                      className={`h-2.5 w-2.5 rounded-[2px] ${
                        (index * 7 + Math.floor(index / 7)) % 3 === 0 ||
                        index % 11 === 0
                          ? "bg-white"
                          : "bg-white/10"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-center text-sm font-medium text-slate-800">One scan. More possibilities.</p>
              <p className="mt-1 text-center text-xs text-slate-500">Destinations · Stays · Trip plans</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">How it works</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Three small steps to get going
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${step.color}`}>
                <step.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
