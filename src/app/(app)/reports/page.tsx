"use client";

import { Progress } from "antd";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { useAppStore } from "@/store/app-store";

export default function ReportsPage() {
  const tasks = useAppStore((s) => s.tasks);
  const projects = useAppStore((s) => s.projects);
  const sprints = useAppStore((s) => s.sprints);
  const tickets = useAppStore((s) => s.tickets);

  const liveTasks = tasks.filter((t) => !t.archived);
  const byStatus = ["Backlog", "Todo", "In Progress", "In Review", "Done", "Blocked"].map(
    (status) => ({
      status,
      count: liveTasks.filter((t) => t.status === status).length,
    })
  );
  const max = Math.max(...byStatus.map((s) => s.count), 1);
  const doneRate = Math.round(
    (liveTasks.filter((t) => t.status === "Done").length /
      Math.max(liveTasks.length, 1)) *
      100
  );
  const supportResolved = Math.round(
    (tickets.filter((t) => t.status === "Resolved").length /
      Math.max(tickets.length, 1)) *
      100
  );

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Lightweight delivery and support metrics for class demos."
      />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Task done rate" value={`${doneRate}%`} delay={0.05} />
        <StatCard
          label="Active projects"
          value={projects.filter((p) => p.status === "Active").length}
          accent="ink"
          delay={0.1}
        />
        <StatCard
          label="Sprints tracked"
          value={sprints.length}
          accent="amber"
          delay={0.15}
        />
        <StatCard
          label="Support resolved"
          value={`${supportResolved}%`}
          accent="rose"
          delay={0.2}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="lottae-panel p-5">
          <h2 className="font-display text-2xl">Task distribution</h2>
          <div className="mt-5 space-y-4">
            {byStatus.map((row) => (
              <div key={row.status}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium">{row.status}</span>
                  <span className="text-ink-500">{row.count}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-brand-50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400"
                    style={{ width: `${(row.count / max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lottae-panel p-5">
          <h2 className="font-display text-2xl">Project progress</h2>
          <div className="mt-5 space-y-4">
            {projects
              .filter((p) => p.status !== "Archived")
              .map((project) => (
                <div key={project.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{project.name}</span>
                    <span>{project.progress}%</span>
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
      </div>
    </div>
  );
}
