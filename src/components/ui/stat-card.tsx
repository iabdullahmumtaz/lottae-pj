"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  accent = "teal",
  delay = 0,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "teal" | "ink" | "amber" | "rose";
  delay?: number;
}) {
  const accents = {
    teal: "from-brand-100/80 via-transparent to-transparent border-brand-100",
    ink: "from-ink-100/80 via-transparent to-transparent border-ink-100",
    amber: "from-stone-100 via-transparent to-transparent border-stone-200",
    rose: "from-slate-100 via-transparent to-transparent border-slate-200",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-white/80 p-3 shadow-panel backdrop-blur sm:p-5",
        accents[accent]
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-br",
          accents[accent]
        )}
      />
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
    </motion.div>
  );
}
