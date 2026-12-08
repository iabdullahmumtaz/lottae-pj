"use client";

import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { useAppStore } from "@/store/app-store";

export default function BoardsPage() {
  const boards = useAppStore((s) => s.boards);
  const projects = useAppStore((s) => s.projects);

  if (!boards.length) {
    return <EmptyState title="No boards yet" />;
  }

  return (
    <div>
      <PageHeader
        title="Boards"
        description="Trello-style boards linked to projects. Drag cards to update status."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {boards.map((board) => {
          const project = projects.find((p) => p.id === board.projectId);
          return (
            <Link
              key={board.id}
              href={`/boards/${board.id}`}
              className="lottae-panel group block p-5 transition hover:-translate-y-0.5 hover:border-brand-300"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">
                {project?.key ?? "PROJ"}
              </p>
              <h2 className="mt-2 font-display text-2xl text-ink-900 group-hover:text-brand-800">
                {board.name}
              </h2>
              <p className="mt-2 text-sm text-ink-500">
                {board.columns.length} columns · {project?.name}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
