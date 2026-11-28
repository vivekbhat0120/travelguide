import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-5 py-24 text-center sm:px-8">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">
        We could not find that screen
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        The option may have changed. Head back and choose one of the available travel options.
      </p>
      <Link
        href="/options"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to options
      </Link>
    </div>
  );
}
