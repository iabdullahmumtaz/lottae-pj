"use client";

import { Button } from "antd";
import { useEffect } from "react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-2xl border border-brand-100 bg-white px-6 py-16 text-center">
      <h2 className="font-display text-3xl text-ink-900">Something went wrong</h2>
      <p className="mt-2 max-w-md text-sm text-ink-500">
        {error.message || "This page hit a client error. Try again."}
      </p>
      <Button type="primary" className="mt-6" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
