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

  if (!board) {
    return <EmptyState title="Board not found" />;
  }

  return (
    <div>
      <PageHeader
        title={board.name}
        description={`${project?.name ?? "Project"} · Drag a card into another column to update status instantly.`}
      />
      <KanbanBoard board={board} />
    </div>
  );
}
