"use client";

import Link from "next/link";
import { Button } from "antd";
import { ShieldAlert } from "lucide-react";
import { canAccess } from "@/lib/permissions";
import { useAppStore } from "@/store/app-store";

export function ModuleGuard({
  module,
  children,
}: {
  module: string;
  children: React.ReactNode;
}) {
  const session = useAppStore((s) => s.session);
  const hydrated = useAppStore((s) => s.hydrated);
  const rolePermissions = useAppStore((s) => s.rolePermissions);

  if (!hydrated) return null;

  if (!canAccess(session?.role, module, rolePermissions)) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white/80 px-6 py-16 text-center">
        <ShieldAlert className="mb-4 h-10 w-10 text-rose-500" />
        <h2 className="font-display text-3xl text-ink-900">Access denied</h2>
        <p className="mt-2 max-w-md text-sm text-ink-500">
          Your role ({session?.role ?? "Guest"}) cannot open this module. Switch
          to an Admin or Project Manager demo account to explore it.
        </p>
        <Link href="/dashboard" className="mt-6">
          <Button type="primary">Back to dashboard</Button>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
