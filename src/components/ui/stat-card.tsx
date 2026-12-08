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
        "relative overflow-hidden rounded-2xl border bg-white/80 p-5 shadow-panel backdrop-blur",
        accents[accent]
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-br",
          accents[accent]
        )}
      />
      <p className="relative text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
        {label}
      </p>
      <p className="relative mt-3 font-display text-3xl text-ink-900">{value}</p>
      {hint ? (
        <p className="relative mt-2 text-sm text-ink-500">{hint}</p>
      ) : null}
    </motion.div>
  );
}
