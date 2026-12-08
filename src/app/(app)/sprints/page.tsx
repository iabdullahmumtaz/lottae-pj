"use client";

import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, statusTone } from "@/components/ui/badge-pill";
import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export default function SprintsPage() {
  const sprints = useAppStore((s) => s.sprints);
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);

  const active = sprints.filter((s) => s.status === "Active").length;
  const planning = sprints.filter((s) => s.status === "Planning").length;
  const completed = sprints.filter((s) => s.status === "Completed").length;

  const data = sprints.map((sprint) => {
    const sprintTasks = tasks.filter(
      (t) => t.sprintId === sprint.id && !t.archived
    );
    const done = sprintTasks.filter((t) => t.status === "Done").length;
    return {
      ...sprint,
      key: sprint.id,
      project: projects.find((p) => p.id === sprint.projectId)?.name ?? "—",
      taskCount: sprintTasks.length,
      done,
    };
  });

  return (
    <div>
      <PageHeader
        title="Sprints"
        description="Open a sprint for backlog, completion, and linked project context."
      />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard label="Active" value={active} delay={0.02} />
        <StatCard
          label="Planning"
          value={planning}
          accent="amber"
          delay={0.05}
        />
        <StatCard
          label="Completed"
          value={completed}
          accent="ink"
          delay={0.08}
        />
      </div>
      <DataTable
        dataSource={data}
        columns={[
          {
            title: "Sprint",
            dataIndex: "name",
            render: (name: string, row) => (
              <Link
                href={`/sprints/${row.id}`}
                className="font-semibold hover:text-brand-700"
              >
                {name}
              </Link>
            ),
          },
          { title: "Project", dataIndex: "project" },
          { title: "Goal", dataIndex: "goal" },
          {
            title: "Status",
            dataIndex: "status",
            render: (v: string) => (
              <BadgePill tone={statusTone(v)}>{v}</BadgePill>
            ),
          },
          {
            title: "Window",
            render: (_, row) =>
              `${formatDate(row.startDate)} – ${formatDate(row.endDate)}`,
          },
          {
            title: "Tasks",
            render: (_, row) => `${row.done}/${row.taskCount}`,
          },
        ]}
      />
    </div>
  );
}
