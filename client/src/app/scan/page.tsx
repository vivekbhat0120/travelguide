import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ScanExperience } from "@/features/scan/ScanExperience";

export const metadata = {
  title: "Scan QR code — Travel Guide",
};

export default function ScanPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to home
      </Link>
      <ScanExperience />
    </div>
  );
}
