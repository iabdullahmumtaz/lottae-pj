"use client";

import Link from "next/link";
import { Progress, Table } from "antd";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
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

  const activeProjects = projects.filter((p) => p.status === "Active");
  const openTasks = tasks.filter((t) => !t.archived && t.status !== "Done");
  const activeSprint = sprints.find((s) => s.status === "Active");
  const openTickets = tickets.filter((t) => t.status !== "Resolved");

  const recentTasks = tasks
    .filter((t) => !t.archived)
    .slice(0, 6)
    .map((task) => ({
      key: task.id,
      title: task.title,
      project: projects.find((p) => p.id === task.projectId)?.key ?? "—",
      status: task.status,
      priority: task.priority,
      assignee: users.find((u) => u.id === task.assigneeId)?.name ?? "—",
      due: formatDate(task.dueDate),
    }));

  return (
    <div>
      <PageHeader
        title={`Hey ${session?.name.split(" ")[0] ?? "there"}`}
        description="Your lean workspace pulse — projects, boards, sprints, and support in one place."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="lottae-panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl">Recent tasks</h2>
            <Link href="/tasks" className="text-sm font-semibold text-brand-700">
              View all
            </Link>
          </div>
          <Table
            pagination={false}
            size="middle"
            dataSource={recentTasks}
            columns={[
              { title: "Task", dataIndex: "title" },
              { title: "Project", dataIndex: "project", width: 90 },
              {
                title: "Status",
                dataIndex: "status",
                render: (value: string) => (
                  <BadgePill tone={statusTone(value)}>{value}</BadgePill>
                ),
              },
              {
                title: "Priority",
                dataIndex: "priority",
                render: (value: string) => (
                  <BadgePill tone={priorityTone(value)}>{value}</BadgePill>
                ),
              },
              { title: "Assignee", dataIndex: "assignee" },
              { title: "Due", dataIndex: "due", width: 110 },
            ]}
          />
        </div>

        <div className="space-y-4">
          <div className="lottae-panel p-5">
            <h2 className="font-display text-2xl">Project health</h2>
            <div className="mt-4 space-y-4">
              {activeProjects.map((project) => (
                <div key={project.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <Link
                      href={`/projects/${project.id}`}
                      className="font-semibold text-ink-800 hover:text-brand-700"
                    >
                      {project.name}
                    </Link>
                    <span className="text-ink-500">{project.progress}%</span>
                  </div>
                  <Progress
                    percent={project.progress}
                    showInfo={false}
                    strokeColor="#157f90"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="lottae-panel bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-100">
              Flow tip
            </p>
            <p className="mt-3 font-display text-2xl leading-snug">
              Move cards on Boards, then check Reports for sprint velocity.
            </p>
            <Link href="/boards" className="mt-4 inline-block text-sm font-semibold text-accent">
              Open boards →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
