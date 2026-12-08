import { Inbox } from "lucide-react";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-200 bg-white/60 px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <Inbox className="h-5 w-5" />
      </div>
      <h3 className="font-display text-xl text-ink-900">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-sm text-sm text-ink-500">{description}</p>
      ) : null}
    </div>
  );
}
