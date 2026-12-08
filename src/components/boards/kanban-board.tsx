"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useMemo } from "react";
import { BadgePill, priorityTone } from "@/components/ui/badge-pill";
import { notify } from "@/lib/toast";
import { cn, formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import type { Board, Status } from "@/types";

export function KanbanBoard({ board }: { board: Board }) {
  const tasks = useAppStore((s) => s.tasks);
  const users = useAppStore((s) => s.users);
  const moveTask = useAppStore((s) => s.moveTask);

  const columns = useMemo(
    () =>
      board.columns.map((column) => ({
        ...column,
        cards: tasks.filter(
          (t) =>
            t.projectId === board.projectId &&
            !t.archived &&
            t.boardColumn === column.id
        ),
      })),
    [board, tasks]
  );

  const onDrop = (
    event: React.DragEvent<HTMLDivElement>,
    columnId: string,
    status: Status
  ) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/task-id");
    if (!taskId) return;
    void moveTask(taskId, status, columnId)
      .then(() => notify.success(`Moved to ${status}`))
      .catch((error) =>
        notify.error(error instanceof Error ? error.message : "Move failed")
      );
  };

  return (
    <div className="-mx-3 flex gap-3 overflow-x-auto px-3 pb-4 sm:mx-0 sm:gap-4 sm:px-0">
      {columns.map((column) => (
        <div
          key={column.id}
          className="w-[78vw] max-w-[280px] shrink-0 rounded-2xl border border-brand-100 bg-white/70 p-3 sm:w-72 sm:max-w-none"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => onDrop(e, column.id, column.status)}
        >
          <div className="mb-3 flex items-center justify-between px-1">
            <h3 className="text-sm font-semibold text-ink-800">{column.title}</h3>
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
              {column.cards.length}
            </span>
          </div>
          <div className="space-y-3">
            {column.cards.map((card, index) => {
              const assignee = users.find((u) => u.id === card.assigneeId);
              return (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <div
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/task-id", card.id);
                    }}
                    className={cn(
                      "cursor-grab rounded-xl border border-brand-100 bg-white p-3 shadow-sm active:cursor-grabbing",
                      "hover:border-brand-300 hover:shadow-panel"
                    )}
                  >
                    <Link
                      href={`/tasks/${card.id}`}
                      className="text-sm font-semibold text-ink-900 hover:text-brand-700"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {card.title}
                    </Link>
                    <p className="mt-1 line-clamp-2 text-xs text-ink-500">
                      {card.description}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <BadgePill tone={priorityTone(card.priority)}>
                        {card.priority}
                      </BadgePill>
                      <span className="text-[11px] text-ink-400">
                        {formatDate(card.dueDate)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                        {assignee?.avatar ?? "?"}
                      </div>
                      <span className="truncate text-xs text-ink-500">
                        {assignee?.name ?? "Unassigned"}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
