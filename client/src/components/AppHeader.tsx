import Link from "next/link";
import { Compass, QrCode } from "lucide-react";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm shadow-teal-600/30">
            <Compass className="h-5 w-5" strokeWidth={2} />
          </span>
          <span className="text-base font-semibold tracking-tight text-slate-900">
            Travel Guide
          </span>
        </Link>

        <Link
          href="/scan"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <QrCode className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Scan QR code</span>
          <span className="sm:hidden">Scan</span>
        </Link>
      </div>
    </header>
  );
}
