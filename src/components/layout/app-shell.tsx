"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button, Drawer } from "antd";
import {
  Archive,
  ChartColumn,
  CheckSquare,
  Columns3,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  ListTree,
  LogOut,
  Menu,
  Rocket,
  Settings,
  Shield,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { canAccess, navItems } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

const DRAWER_BODY_STYLES = { body: { padding: 0 } };

const icons = {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  ListTree,
  Columns3,
  Rocket,
  UsersRound,
  Users,
  Shield,
  ChartColumn,
  Archive,
  LifeBuoy,
  Settings,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const session = useAppStore((s) => s.session);
  const hydrated = useAppStore((s) => s.hydrated);
  const bootstrapping = useAppStore((s) => s.bootstrapping);
  const bootstrapError = useAppStore((s) => s.bootstrapError);
  const bootstrap = useAppStore((s) => s.bootstrap);
  const signOut = useAppStore((s) => s.signOut);
  const companyName = useAppStore(
    (s) => s.settings?.companyName ?? "Acme Inc."
  );
  const rolePermissions = useAppStore((s) => s.rolePermissions);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!hydrated || bootstrapError || session || bootstrapping) return;
    router.replace("/sign-in");
    // intentionally omit router from deps to avoid replace loops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, bootstrapError, session, bootstrapping]);

  const links = useMemo(
    () =>
      navItems.filter((item) =>
        canAccess(session?.role, item.module, rolePermissions ?? {})
      ),
    [session?.role, rolePermissions]
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mesh-light px-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (bootstrapError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mesh-light px-4">
        <div className="lottae-panel max-w-md p-6 text-center">
          <h2 className="font-display text-2xl">Database not ready</h2>
          <p className="mt-2 text-sm text-ink-500">{bootstrapError}</p>
          <Button
            className="mt-4"
            type="primary"
            onClick={() => void bootstrap()}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!session) {
    if (bootstrapping || !hydrated) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-mesh-light px-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        </div>
      );
    }
    return (
      <div className="flex min-h-screen items-center justify-center bg-mesh-light px-4">
        <div className="lottae-panel max-w-sm p-6 text-center">
          <p className="text-sm text-ink-500">Redirecting to sign in…</p>
          <Button
            className="mt-4"
            type="primary"
            onClick={() => router.replace("/sign-in")}
          >
            Go to sign in
          </Button>
        </div>
      </div>
    );
  }

  const Nav = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
      {links.map((item) => {
        const Icon = icons[item.icon];
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
              active
                ? "bg-brand-600 text-white shadow-soft"
                : "text-ink-600 hover:bg-brand-50 hover:text-brand-800"
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4",
                active
                  ? "text-white"
                  : "text-brand-600 group-hover:text-brand-700"
              )}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-mesh-light text-ink-900">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-brand-100/80 bg-white lg:flex">
          <div className="border-b border-brand-100 px-5 py-5">
            <Link href="/dashboard" className="block">
              <p className="font-display text-2xl tracking-tight text-ink-900">
                lottae<span className="text-brand-600">.</span>
              </p>
              <p className="mt-1 text-xs text-ink-500">{companyName}</p>
            </Link>
          </div>
          <Nav />
          <div className="border-t border-brand-100 p-4">
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-brand-50/80 px-3 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                {session.avatar}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{session.name}</p>
                <p className="truncate text-xs text-ink-500">{session.role}</p>
              </div>
            </div>
            <Button
              block
              icon={<LogOut className="h-4 w-4" />}
              onClick={async () => {
                await signOut();
                router.push("/sign-in");
              }}
            >
              Sign out
            </Button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-brand-100/70 bg-white px-3 py-3 sm:gap-3 sm:px-4 lg:px-8">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <Button
                className="shrink-0 lg:!hidden"
                type="text"
                icon={<Menu className="h-5 w-5" />}
                onClick={() => setOpen(true)}
                aria-label="Open menu"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600 sm:text-xs">
                  Workspace
                </p>
                <p className="truncate text-xs text-ink-500 sm:text-sm">
                  Projects, boards, sprints, and support
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden rounded-full border border-brand-100 bg-white px-3 py-1 text-xs font-semibold text-ink-600 sm:inline-flex">
                Demo mode
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white lg:hidden">
                {session.avatar}
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 overflow-x-hidden px-3 py-4 sm:px-4 sm:py-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        placement="left"
        width={280}
        closable={false}
        styles={DRAWER_BODY_STYLES}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-brand-100 px-4 py-4">
            <p className="font-display text-xl">lottae.</p>
            <Button
              type="text"
              icon={<X className="h-4 w-4" />}
              onClick={() => setOpen(false)}
            />
          </div>
          <Nav onNavigate={() => setOpen(false)} />
          <div className="border-t border-brand-100 p-4">
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-brand-50/80 px-3 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                {session.avatar}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{session.name}</p>
                <p className="truncate text-xs text-ink-500">{session.role}</p>
              </div>
            </div>
            <Button
              block
              icon={<LogOut className="h-4 w-4" />}
              onClick={async () => {
                setOpen(false);
                await signOut();
                router.push("/sign-in");
              }}
            >
              Sign out
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
