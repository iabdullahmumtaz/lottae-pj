"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Progress, Table } from "antd";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>();
  const project = useAppStore((s) =>
    s.projects.find((p) => p.id === params.projectId)
  );
  const tasks = useAppStore((s) =>
    s.tasks.filter((t) => t.projectId === params.projectId && !t.archived)
  );
  const sprints = useAppStore((s) =>
    s.sprints.filter((sp) => sp.projectId === params.projectId)
  );
  const board = useAppStore((s) =>
    s.boards.find((b) => b.projectId === params.projectId)
  );
  const users = useAppStore((s) => s.users);
  const teams = useAppStore((s) => s.teams);

  if (!project) {
    return <EmptyState title="Project not found" description="It may have been removed." />;
  }

  const owner = users.find((u) => u.id === project.ownerId);
  const team = teams.find((t) => t.id === project.teamId);

  return (
    <div>
      <PageHeader
        title={project.name}
        description={project.description}
        actions={
          <div className="flex gap-2">
            {board ? (
              <Link href={`/boards/${board.id}`} className="text-sm font-semibold text-brand-700">
                Open board →
              </Link>
            ) : null}
          </div>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-500">Key</p>
          <p className="mt-2 font-semibold">{project.key}</p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-500">Status</p>
          <div className="mt-2">
            <BadgePill tone={statusTone(project.status)}>{project.status}</BadgePill>
          </div>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-500">Owner</p>
          <p className="mt-2 font-semibold">{owner?.name ?? "—"}</p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-500">Team</p>
          <p className="mt-2 font-semibold">{team?.name ?? "—"}</p>
        </div>
      </div>

      <div className="mb-6 lottae-panel p-5">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-semibold">Progress</span>
          <span>{project.progress}%</span>
        </div>
        <Progress percent={project.progress} strokeColor="#157f90" />
        <p className="mt-3 text-sm text-ink-500">
          {formatDate(project.startDate)} → {formatDate(project.dueDate)}
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="lottae-panel p-5">
          <h2 className="mb-4 font-display text-2xl">Tasks</h2>
          <Table
            size="small"
            pagination={false}
            dataSource={tasks.map((t) => ({ ...t, key: t.id }))}
            columns={[
              { title: "Title", dataIndex: "title" },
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
            ]}
          />
        </div>
        <div className="lottae-panel p-5">
          <h2 className="mb-4 font-display text-2xl">Sprints</h2>
          <div className="space-y-3">
            {sprints.map((sprint) => (
              <div
                key={sprint.id}
                className="rounded-xl border border-brand-100 bg-brand-50/40 px-4 py-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{sprint.name}</p>
                  <BadgePill tone={statusTone(sprint.status)}>
                    {sprint.status}
                  </BadgePill>
                </div>
                <p className="mt-1 text-sm text-ink-500">{sprint.goal}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
