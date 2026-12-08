"use client";

import Link from "next/link";
import { Progress } from "antd";
import { useMemo } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export default function DashboardPage() {
  const session = useAppStore((s) => s.session);
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);
  const sprints = useAppStore((s) => s.sprints);
  const tickets = useAppStore((s) => s.tickets);
  const users = useAppStore((s) => s.users);

  const activeProjects = useMemo(
    () => projects.filter((p) => p.status === "Active"),
    [projects]
  );
  const openTasks = useMemo(
    () => tasks.filter((t) => !t.archived && t.status !== "Done"),
    [tasks]
  );
  const activeSprint = useMemo(
    () => sprints.find((s) => s.status === "Active"),
    [sprints]
  );
  const openTickets = useMemo(
    () => tickets.filter((t) => t.status !== "Resolved"),
    [tickets]
  );

  const recentTasks = useMemo(
    () =>
      tasks
        .filter((t) => !t.archived)
        .slice(0, 6)
        .map((task) => ({
          key: task.id,
          id: task.id,
          title: task.title,
          project: projects.find((p) => p.id === task.projectId)?.key ?? "—",
          status: task.status,
          priority: task.priority,
          assignee: users.find((u) => u.id === task.assigneeId)?.name ?? "—",
          due: formatDate(task.dueDate),
        })),
    [tasks, projects, users]
  );

  const columns = useMemo(
    () => [
      {
        title: "Task",
        dataIndex: "title" as const,
        render: (title: string, row: { id: string }) => (
          <Link
            href={`/tasks/${row.id}`}
            className="font-medium hover:text-brand-700"
          >
            {title}
          </Link>
        ),
      },
      { title: "Project", dataIndex: "project" as const, width: 90 },
      {
        title: "Status",
        dataIndex: "status" as const,
        render: (value: string) => (
          <BadgePill tone={statusTone(value)}>{value}</BadgePill>
        ),
      },
      {
        title: "Priority",
        dataIndex: "priority" as const,
        render: (value: string) => (
          <BadgePill tone={priorityTone(value)}>{value}</BadgePill>
        ),
      },
      { title: "Assignee", dataIndex: "assignee" as const },
      { title: "Due", dataIndex: "due" as const, width: 110 },
    ],
    []
  );

  return (
    <div className="min-w-0">
      <PageHeader
        title={`Hey ${session?.name.split(" ")[0] ?? "there"}`}
        description="Your lean workspace pulse — projects, boards, sprints, and support in one place."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Active projects"
          value={activeProjects.length}
          hint={`${projects.length} total`}
          delay={0.05}
        />
        <StatCard
          label="Open tasks"
          value={openTasks.length}
          hint="Excludes archived"
          accent="ink"
          delay={0.1}
        />
        <StatCard
          label="Active sprint"
          value={activeSprint ? "1" : "0"}
          hint={activeSprint?.name ?? "No sprint running"}
          accent="amber"
          delay={0.15}
        />
        <StatCard
          label="Support queue"
          value={openTickets.length}
          hint="Open + in progress"
          accent="rose"
          delay={0.2}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:mt-8 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="lottae-panel min-w-0 overflow-hidden p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-xl sm:text-2xl">Recent tasks</h2>
            <Link
              href="/tasks"
              className="shrink-0 text-sm font-semibold text-brand-700"
            >
              View all
            </Link>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {recentTasks.length === 0 ? (
              <p className="text-sm text-ink-500">No tasks yet.</p>
            ) : (
              recentTasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/tasks/${task.id}`}
                  className="block rounded-xl border border-brand-50 bg-brand-50/30 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-ink-900">{task.title}</p>
                    <span className="shrink-0 text-xs font-semibold text-ink-400">
                      {task.project}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <BadgePill tone={statusTone(task.status)}>
                      {task.status}
                    </BadgePill>
                    <BadgePill tone={priorityTone(task.priority)}>
                      {task.priority}
                    </BadgePill>
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-ink-500">
                    <span>{task.assignee}</span>
                    <span>{task.due}</span>
                  </div>
                </Link>
              ))
            )}
          </div>

          {/* Desktop / tablet table */}
          <div className="hidden md:block">
            <DataTable
              panel={false}
              pagination={false}
              size="middle"
              rowKey="id"
              dataSource={recentTasks}
              columns={columns}
              scroll={{ x: 640 }}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="lottae-panel p-4 sm:p-5">
            <h2 className="font-display text-xl sm:text-2xl">Project health</h2>
            <div className="mt-4 space-y-4">
              {activeProjects.length === 0 ? (
                <p className="text-sm text-ink-500">No active projects.</p>
              ) : (
                activeProjects.map((project) => (
                  <div key={project.id} className="min-w-0">
                    <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                      <Link
                        href={`/projects/${project.id}`}
                        className="truncate font-semibold text-ink-800 hover:text-brand-700"
                      >
                        {project.name}
                      </Link>
                      <span className="shrink-0 text-ink-500">
                        {project.progress}%
                      </span>
                    </div>
                    <Progress
                      percent={Number(project.progress) || 0}
                      showInfo={false}
                      strokeColor="#157f90"
                    />
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="lottae-panel bg-gradient-to-br from-brand-700 to-brand-900 p-4 text-white sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-100">
              Flow tip
            </p>
            <p className="mt-3 font-display text-xl leading-snug sm:text-2xl">
              Move cards on Boards, then check Reports for sprint velocity.
            </p>
            <Link
              href="/boards"
              className="mt-4 inline-block text-sm font-semibold text-accent"
            >
              Open boards →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
