"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button, Progress, Table } from "antd";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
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
  const sprint = useAppStore((s) => s.sprints.find((s) => s.id === sprintId));
  const project = useAppStore((s) =>
    s.projects.find((p) => p.id === sprint?.projectId)
  );
  const tasks = useAppStore((s) =>
    s.tasks.filter((t) => t.sprintId === sprintId && !t.archived)
  );
  const users = useAppStore((s) => s.users);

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

      <div className="lottae-panel overflow-hidden p-0">
        <div className="border-b border-brand-50 px-5 py-4">
          <h2 className="font-display text-2xl">Sprint backlog</h2>
        </div>
        <Table
          size="middle"
          pagination={{ pageSize: 8, showSizeChanger: true }}
          dataSource={tasks.map((t) => ({ ...t, key: t.id }))}
          locale={{ emptyText: "No tasks in this sprint" }}
          columns={[
            {
              title: "Task",
              dataIndex: "title",
              render: (title: string, row) => (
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
              dataIndex: "status",
              render: (v: string) => (
                <BadgePill tone={statusTone(v)}>{v}</BadgePill>
              ),
            },
            {
              title: "Priority",
              dataIndex: "priority",
              render: (v: string) => (
                <BadgePill tone={priorityTone(v)}>{v}</BadgePill>
              ),
            },
            {
              title: "Assignee",
              dataIndex: "assigneeId",
              render: (id: string) =>
                users.find((u) => u.id === id)?.name ?? "—",
            },
            {
              title: "Due",
              dataIndex: "dueDate",
              render: (v: string) => formatDate(v),
            },
          ]}
        />
      </div>
    </div>
  );
}
