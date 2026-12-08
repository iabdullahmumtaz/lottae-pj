"use client";

import { Text, Title } from "rizzui";
import { cn } from "@/lib/utils";

export function BrandMark({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-baseline gap-1", className)}>
      <Title
        as="h2"
        className={cn(
          "font-display !font-semibold tracking-tight text-ink-900",
          compact ? "!text-xl" : "!text-3xl"
        )}
      >
        lottae
        <span className="text-brand-600">.</span>
      </Title>
      {!compact ? (
        <Text className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
          work os
        </Text>
      ) : null}
    </div>
  );
}
