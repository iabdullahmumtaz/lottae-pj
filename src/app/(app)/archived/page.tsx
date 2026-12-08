"use client";

import { Button, Tabs } from "antd";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, statusTone } from "@/components/ui/badge-pill";
import { EmptyState } from "@/components/ui/empty-state";
import { notify } from "@/lib/toast";
import { useAppStore } from "@/store/app-store";

export default function ArchivedPage() {
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);
  const restoreProject = useAppStore((s) => s.restoreProject);
  const restoreTask = useAppStore((s) => s.restoreTask);

  const archivedProjects = projects.filter((p) => p.status === "Archived");
  const archivedTasks = tasks.filter((t) => t.archived);

  return (
    <div>
      <PageHeader
        title="Archived"
        description="Restore projects and tasks when work needs to come back."
      />

      <div className="lottae-panel p-4">
        <Tabs
          items={[
            {
              key: "projects",
              label: `Projects (${archivedProjects.length})`,
              children: archivedProjects.length ? (
                <div className="space-y-3">
                  {archivedProjects.map((project) => (
                    <div
                      key={project.id}
                      className="flex flex-col gap-3 rounded-xl border border-brand-100 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold">{project.name}</p>
                        <p className="text-sm text-ink-500">{project.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <BadgePill tone={statusTone(project.status)}>
                          {project.status}
                        </BadgePill>
                        <Button
                          type="primary"
                          onClick={async () => {
                            try {
                              await restoreProject(project.id);
                              notify.success("Project restored");
                            } catch (error) {
                              notify.error(
                                error instanceof Error
                                  ? error.message
                                  : "Restore failed"
                              );
                            }
                          }}
                        >
                          Restore
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No archived projects" />
              ),
            },
            {
              key: "tasks",
              label: `Tasks (${archivedTasks.length})`,
              children: archivedTasks.length ? (
                <div className="space-y-3">
                  {archivedTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex flex-col gap-3 rounded-xl border border-brand-100 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold">{task.title}</p>
                        <p className="text-sm text-ink-500">{task.description}</p>
                      </div>
                      <Button
                        type="primary"
                        onClick={async () => {
                          try {
                            await restoreTask(task.id);
                            notify.success("Task restored");
                          } catch (error) {
                            notify.error(
                              error instanceof Error
                                ? error.message
                                : "Restore failed"
                            );
                          }
                        }}
                      >
                        Restore
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No archived tasks" />
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
