import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  teal: "bg-brand-50 text-brand-700 ring-brand-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
  violet: "bg-sky-50 text-sky-700 ring-sky-200",
};

export function BadgePill({
  children,
  tone = "teal",
  className,
}: {
  children: React.ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function priorityTone(priority: string) {
  if (priority === "Critical") return "rose";
  if (priority === "High") return "amber";
  if (priority === "Medium") return "violet";
  return "slate";
}

export function statusTone(status: string) {
  if (status === "Done" || status === "Completed" || status === "Resolved")
    return "green";
  if (status === "In Progress" || status === "Active") return "teal";
  if (status === "Blocked" || status === "On Hold") return "rose";
  if (status === "Archived") return "slate";
  return "amber";
}
