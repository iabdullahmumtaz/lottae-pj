"use client";

import { Table } from "antd";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, statusTone } from "@/components/ui/badge-pill";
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
    const sprintTasks = tasks.filter((t) => t.sprintId === sprint.id && !t.archived);
    const done = sprintTasks.filter((t) => t.status === "Done").length;
    return {
      key: sprint.id,
      ...sprint,
      project: projects.find((p) => p.id === sprint.projectId)?.name ?? "—",
      taskCount: sprintTasks.length,
      done,
    };
  });

  return (
    <div>
      <PageHeader
        title="Sprints"
        description="Time-boxed delivery goals with linked task progress."
      />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard label="Active" value={active} delay={0.05} />
        <StatCard label="Planning" value={planning} accent="amber" delay={0.1} />
        <StatCard label="Completed" value={completed} accent="ink" delay={0.15} />
      </div>
      <div className="lottae-panel overflow-hidden">
        <Table
          dataSource={data}
          pagination={false}
          columns={[
            { title: "Sprint", dataIndex: "name" },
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
    </div>
  );
}
