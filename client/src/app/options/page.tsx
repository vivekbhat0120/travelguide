import { Suspense } from "react";
import { OptionsExperience } from "@/features/options/OptionsExperience";

export const metadata = {
  title: "Choose an option — Travel Guide",
};

export default function OptionsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-slate-500">Loading options…</div>}>
      <OptionsExperience />
    </Suspense>
  );
}
