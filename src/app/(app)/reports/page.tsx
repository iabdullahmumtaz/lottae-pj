"use client";

import Link from "next/link";
import { Progress, Segmented, Select, Table } from "antd";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
import { StatCard } from "@/components/ui/stat-card";
import { DataTable } from "@/components/ui/data-table";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export default function ReportsPage() {
  const tasks = useAppStore((s) => s.tasks);
  const projects = useAppStore((s) => s.projects);
  const sprints = useAppStore((s) => s.sprints);
  const tickets = useAppStore((s) => s.tickets);
  const users = useAppStore((s) => s.users);
  const [view, setView] = useState<string>("overview");
  const [projectFilter, setProjectFilter] = useState<string>("all");

  const liveTasks = tasks.filter((t) => !t.archived);
  const filteredTasks =
    projectFilter === "all"
      ? liveTasks
      : liveTasks.filter((t) => t.projectId === projectFilter);

  const byStatus = [
    "Backlog",
    "Todo",
    "In Progress",
    "In Review",
    "Done",
    "Blocked",
  ].map((status) => ({
    status,
    count: filteredTasks.filter((t) => t.status === status).length,
  }));
  const max = Math.max(...byStatus.map((s) => s.count), 1);

  const byPriority = ["Critical", "High", "Medium", "Low"].map((priority) => ({
    priority,
    count: filteredTasks.filter((t) => t.priority === priority).length,
  }));

  const doneRate = Math.round(
    (filteredTasks.filter((t) => t.status === "Done").length /
      Math.max(filteredTasks.length, 1)) *
      100
  );
  const supportResolved = Math.round(
    (tickets.filter((t) => t.status === "Resolved").length /
      Math.max(tickets.length, 1)) *
      100
  );

  const workload = useMemo(() => {
    return users
      .filter((u) => u.role !== "Client")
      .map((user) => {
        const assigned = filteredTasks.filter((t) => t.assigneeId === user.id);
        const open = assigned.filter((t) => t.status !== "Done").length;
        return {
          key: user.id,
          name: user.name,
          role: user.role,
          total: assigned.length,
          open,
          done: assigned.length - open,
        };
      })
      .sort((a, b) => b.open - a.open);
  }, [users, filteredTasks]);

  const overdue = filteredTasks
    .filter((t) => t.status !== "Done" && new Date(t.dueDate) < new Date())
    .slice(0, 8);

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Delivery health, workload, and support performance in one light view."
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
            <Select
              value={projectFilter}
              onChange={setProjectFilter}
              className="w-full min-w-0 sm:min-w-[180px]"
              options={[
                { value: "all", label: "All projects" },
                ...projects.map((p) => ({ value: p.id, label: p.name })),
              ]}
            />
            <Segmented
              value={view}
              onChange={(v) => setView(String(v))}
              className="w-full overflow-x-auto sm:w-auto"
              options={[
                { label: "Overview", value: "overview" },
                { label: "Workload", value: "workload" },
                { label: "Risks", value: "risks" },
              ]}
            />
          </div>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Done rate" value={`${doneRate}%`} delay={0.02} />
        <StatCard
          label="Active projects"
          value={projects.filter((p) => p.status === "Active").length}
          accent="ink"
          delay={0.05}
        />
        <StatCard
          label="Active sprints"
          value={sprints.filter((s) => s.status === "Active").length}
          accent="amber"
          delay={0.08}
        />
        <StatCard
          label="Support resolved"
          value={`${supportResolved}%`}
          accent="rose"
          delay={0.1}
        />
      </div>

      {view === "overview" ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="lottae-panel p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl">Task status mix</h2>
              <BadgePill>{filteredTasks.length} tasks</BadgePill>
            </div>
            <div className="space-y-4">
              {byStatus.map((row) => (
                <div key={row.status}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{row.status}</span>
                    <span className="text-ink-500">{row.count}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-brand-50">
                    <div
                      className="h-full rounded-full bg-brand-500/80"
                      style={{ width: `${(row.count / max) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lottae-panel p-5">
            <h2 className="mb-4 font-display text-2xl">Priority pressure</h2>
            <div className="grid grid-cols-2 gap-3">
              {byPriority.map((row) => (
                <div
                  key={row.priority}
                  className="rounded-2xl border border-brand-50 bg-brand-50/40 p-4"
                >
                  <BadgePill tone={priorityTone(row.priority)}>
                    {row.priority}
                  </BadgePill>
                  <p className="mt-3 font-display text-3xl text-ink-900">
                    {row.count}
                  </p>
                  <p className="text-xs text-ink-500">open items</p>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-3">
              <h3 className="text-sm font-semibold text-ink-700">
                Project progress
              </h3>
              {projects
                .filter((p) => p.status !== "Archived")
                .slice(0, 4)
                .map((project) => (
                  <div key={project.id}>
                    <div className="mb-1 flex justify-between text-sm">
                      <Link
                        href={`/projects/${project.id}`}
                        className="font-medium hover:text-brand-700"
                      >
                        {project.name}
                      </Link>
                      <span>{project.progress}%</span>
                    </div>
                    <Progress
                      percent={project.progress}
                      showInfo={false}
                      strokeColor="var(--lottae-primary, #5b8a92)"
                      size="small"
                    />
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : null}

      {view === "workload" ? (
        <DataTable
          dataSource={workload}
          columns={[
            { title: "Person", dataIndex: "name" },
            { title: "Role", dataIndex: "role" },
            { title: "Assigned", dataIndex: "total" },
            { title: "Open", dataIndex: "open" },
            { title: "Done", dataIndex: "done" },
            {
              title: "Load",
              render: (_, row) => (
                <Progress
                  percent={
                    row.total === 0
                      ? 0
                      : Math.round((row.open / Math.max(row.total, 1)) * 100)
                  }
                  size="small"
                  strokeColor="var(--lottae-primary, #5b8a92)"
                />
              ),
            },
          ]}
        />
      ) : null}

      {view === "risks" ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="lottae-panel p-5">
            <h2 className="mb-4 font-display text-2xl">Overdue tasks</h2>
            <Table
              size="small"
              pagination={false}
              dataSource={overdue.map((t) => ({ key: t.id, ...t }))}
              locale={{ emptyText: "No overdue tasks" }}
              columns={[
                {
                  title: "Task",
                  dataIndex: "title",
                  render: (title: string, row) => (
                    <Link
                      href={`/tasks/${row.id}`}
                      className="font-medium hover:text-brand-700"
                    >
                      {title}
                    </Link>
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
                  title: "Due",
                  dataIndex: "dueDate",
                  render: (v: string) => formatDate(v),
                },
              ]}
            />
          </div>
          <div className="lottae-panel p-5">
            <h2 className="mb-4 font-display text-2xl">Support queue</h2>
            <Table
              size="small"
              pagination={false}
              dataSource={tickets
                .filter((t) => t.status !== "Resolved")
                .map((t) => ({ key: t.id, ...t }))}
              columns={[
                {
                  title: "Subject",
                  dataIndex: "subject",
                  render: (subject: string, row) => (
                    <Link
                      href={`/support/${row.id}`}
                      className="font-medium hover:text-brand-700"
                    >
                      {subject}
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
              ]}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
