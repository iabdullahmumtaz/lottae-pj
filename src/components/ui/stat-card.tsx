"use client";

import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  accent = "teal",
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "teal" | "ink" | "amber" | "rose";
  /** @deprecated ignored — kept for call-site compatibility */
  delay?: number;
}) {
  const accents = {
    teal: "border-brand-100 bg-gradient-to-br from-brand-100/80 via-white to-white",
    ink: "border-ink-100 bg-gradient-to-br from-ink-100/80 via-white to-white",
    amber:
      "border-stone-200 bg-gradient-to-br from-stone-100 via-white to-white",
    rose: "border-slate-200 bg-gradient-to-br from-slate-100 via-white to-white",
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border p-3 shadow-panel sm:p-5",
        accents[accent]
      )}
    >
      <p className="relative text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-500 sm:text-xs sm:tracking-[0.14em]">
        {label}
      </p>
      <p className="relative mt-2 font-display text-2xl text-ink-900 sm:mt-3 sm:text-3xl">
        {value}
      </p>
      {hint ? (
        <p className="relative mt-1 line-clamp-2 text-xs text-ink-500 sm:mt-2 sm:text-sm">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
