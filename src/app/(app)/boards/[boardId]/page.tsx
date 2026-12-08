"use client";

import { useParams } from "next/navigation";
import { KanbanBoard } from "@/components/boards/kanban-board";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { useAppStore } from "@/store/app-store";

export default function BoardDetailPage() {
  const params = useParams<{ boardId: string }>();
  const board = useAppStore((s) => s.boards.find((b) => b.id === params.boardId));
  const project = useAppStore((s) =>
    s.projects.find((p) => p.id === board?.projectId)
  );
  const showHints = useAppStore((s) => s.settings.showBoardHints);

  if (!board) {
    return <EmptyState title="Board not found" />;
  }

  return (
    <div>
      <PageHeader
        title={board.name}
        description={`${project?.name ?? "Project"} · Drag cards across columns to update status.`}
      />
      {showHints ? (
        <div className="mb-4 rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm text-ink-500">
          Tip: drag any card into another column. Status syncs immediately and
          shows a toast confirmation.
        </div>
      ) : null}
      <KanbanBoard board={board} />
    </div>
  );
}
