"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BrandMark } from "@/components/ui/brand-mark";

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-mesh-light px-4 py-10">
      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-brand-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-brand-600/20 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/70 bg-white/85 p-8 shadow-panel backdrop-blur-xl"
      >
        <Link href="/" className="mb-6 inline-block">
          <BrandMark />
        </Link>
        <h1 className="font-display text-3xl tracking-tight text-ink-900">
          {title}
        </h1>
        <p className="mt-2 text-sm text-ink-500">{subtitle}</p>
        <div className="mt-8">{children}</div>
        {footer ? <div className="mt-6 text-sm text-ink-500">{footer}</div> : null}
      </motion.div>
    </div>
  );
}
