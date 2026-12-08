"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button, Progress } from "antd";
import { ArrowLeft } from "lucide-react";
import { useMemo } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
import { DataTable, PAGINATION_8 } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export default function SprintDetailPage() {
  const params = useParams<{ sprintId: string }>();
  const router = useRouter();
  const sprintId = Array.isArray(params.sprintId)
    ? params.sprintId[0]
    : params.sprintId;
  const hydrated = useAppStore((s) => s.hydrated);
  const sprints = useAppStore((s) => s.sprints);
  const projects = useAppStore((s) => s.projects);
  const allTasks = useAppStore((s) => s.tasks);
  const users = useAppStore((s) => s.users);

  const sprint = useMemo(
    () => sprints.find((item) => item.id === sprintId),
    [sprints, sprintId]
  );
  const project = useMemo(
    () => projects.find((p) => p.id === sprint?.projectId),
    [projects, sprint?.projectId]
  );
  const tasks = useMemo(
    () => allTasks.filter((t) => t.sprintId === sprintId && !t.archived),
    [allTasks, sprintId]
  );

  const columns = useMemo(
    () => [
      {
        title: "Task",
        dataIndex: "title" as const,
        render: (title: string, row: { id: string }) => (
          <Link
            href={`/tasks/${row.id}`}
            className="font-semibold hover:text-brand-700"
          >
            {title}
          </Link>
        ),
      },
      {
        title: "Status",
        dataIndex: "status" as const,
        render: (v: string) => (
          <BadgePill tone={statusTone(v)}>{v}</BadgePill>
        ),
      },
      {
        title: "Priority",
        dataIndex: "priority" as const,
        render: (v: string) => (
          <BadgePill tone={priorityTone(v)}>{v}</BadgePill>
        ),
      },
      {
        title: "Assignee",
        dataIndex: "assigneeId" as const,
        render: (id: string) =>
          users.find((u) => u.id === id)?.name ?? "—",
      },
      {
        title: "Due",
        dataIndex: "dueDate" as const,
        render: (v: string) => formatDate(v),
      },
    ],
    [users]
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!sprint) {
    return <EmptyState title="Sprint not found" />;
  }

  const done = tasks.filter((t) => t.status === "Done").length;
  const pct =
    tasks.length === 0 ? 0 : Math.round((done / Math.max(tasks.length, 1)) * 100);

  return (
    <div>
      <Button
        type="text"
        className="mb-3 px-0"
        icon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => router.push("/sprints")}
      >
        Back to sprints
      </Button>
      <PageHeader
        title={sprint.name}
        description={sprint.goal}
        actions={
          <BadgePill tone={statusTone(sprint.status)}>{sprint.status}</BadgePill>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Project
          </p>
          <p className="mt-2 font-semibold">
            {project ? (
              <Link
                href={`/projects/${project.id}`}
                className="hover:text-brand-700"
              >
                {project.name}
              </Link>
            ) : (
              "—"
            )}
          </p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Window
          </p>
          <p className="mt-2 text-sm font-semibold">
            {formatDate(sprint.startDate)} → {formatDate(sprint.endDate)}
          </p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Tasks
          </p>
          <p className="mt-2 font-semibold">
            {done}/{tasks.length}
          </p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Completion
          </p>
          <div className="mt-2">
            <Progress percent={pct} size="small" strokeColor="#5b8a92" />
          </div>
        </div>
      </div>

      <div>
        <div className="rounded-t-2xl border border-b-0 border-brand-100 bg-white px-5 py-4">
          <h2 className="font-display text-2xl">Sprint backlog</h2>
        </div>
        <DataTable
          className="rounded-t-none"
          size="middle"
          rowKey="id"
          pagination={PAGINATION_8}
          dataSource={tasks}
          locale={{ emptyText: "No tasks in this sprint" }}
          columns={columns}
        />
      </div>
    </div>
  );
}
