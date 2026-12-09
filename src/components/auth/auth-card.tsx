"use client";

import Link from "next/link";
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
    <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-mesh-light px-3 py-8 sm:px-4 sm:py-10">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-brand-100 bg-white p-5 shadow-panel sm:rounded-3xl sm:p-8">
        <Link href="/" className="mb-5 inline-block sm:mb-6">
          <BrandMark />
        </Link>
        <h1 className="font-display text-2xl tracking-tight text-ink-900 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-ink-500">{subtitle}</p>
        <div className="mt-6 sm:mt-8">{children}</div>
        {footer ? <div className="mt-6 text-sm text-ink-500">{footer}</div> : null}
      </div>
    </div>
  );
}
