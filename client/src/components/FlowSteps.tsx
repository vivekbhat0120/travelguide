"use client";

import { Check } from "lucide-react";

interface FlowStepsProps {
  current: 1 | 2 | 3;
  labels: [string, string, string];
}

export function FlowSteps({ current, labels }: FlowStepsProps) {
  return (
    <ol
      aria-label="Progress"
      className="flex flex-wrap items-center gap-x-2 gap-y-3"
    >
      {labels.map((label, index) => {
        const step = index + 1;
        const active = step === current;
        const complete = step < current;

        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className="step-pill"
              data-active={active || complete}
              aria-current={active ? "step" : undefined}
            >
              {complete ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                step
              )}
            </span>
            <span
              className="text-xs font-semibold sm:text-sm"
              style={{
                color: active || complete ? "var(--accent-strong)" : "var(--subtle)",
              }}
            >
              {label}
            </span>
            {step < labels.length && (
              <span
                aria-hidden="true"
                className="ml-1 hidden h-px w-6 sm:block"
                style={{ background: "var(--border-strong)" }}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
