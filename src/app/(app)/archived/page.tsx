"use client";

import { Button, Tabs } from "antd";
import { useMemo } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, statusTone } from "@/components/ui/badge-pill";
import { EmptyState } from "@/components/ui/empty-state";
import { notify } from "@/lib/toast";
import { useAppStore } from "@/store/app-store";

export default function ArchivedPage() {
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);
  const boards = useAppStore((s) => s.boards);
  const sprints = useAppStore((s) => s.sprints);
  const teams = useAppStore((s) => s.teams);
  const restoreProject = useAppStore((s) => s.restoreProject);
  const restoreTask = useAppStore((s) => s.restoreTask);
  const restoreBoard = useAppStore((s) => s.restoreBoard);
  const restoreSprint = useAppStore((s) => s.restoreSprint);
  const restoreTeam = useAppStore((s) => s.restoreTeam);

  const archivedProjects = useMemo(
    () => projects.filter((p) => p.status === "Archived"),
    [projects]
  );
  const archivedTasks = useMemo(
    () => tasks.filter((t) => t.archived),
    [tasks]
  );
  const archivedBoards = useMemo(
    () => boards.filter((b) => b.archived),
    [boards]
  );
  const archivedSprints = useMemo(
    () => sprints.filter((s) => s.archived),
    [sprints]
  );
  const archivedTeams = useMemo(
    () => teams.filter((t) => t.archived),
    [teams]
  );

  const items = useMemo(
    () => [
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
                <div className="flex flex-wrap items-center gap-2">
                  <BadgePill tone={statusTone(project.status)}>
                    {project.status}
                  </BadgePill>
                  <Button
                    type="primary"
                    onClick={async () => {
                      await restoreProject(project.id);
                      notify.success("Project restored");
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
                    await restoreTask(task.id);
                    notify.success("Task restored");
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
      {
        key: "boards",
        label: `Boards (${archivedBoards.length})`,
        children: archivedBoards.length ? (
          <div className="space-y-3">
            {archivedBoards.map((board) => (
              <div
                key={board.id}
                className="flex flex-col gap-3 rounded-xl border border-brand-100 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="font-semibold">{board.name}</p>
                <Button
                  type="primary"
                  onClick={async () => {
                    await restoreBoard(board.id);
                    notify.success("Board restored");
                  }}
                >
                  Restore
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No archived boards" />
        ),
      },
      {
        key: "sprints",
        label: `Sprints (${archivedSprints.length})`,
        children: archivedSprints.length ? (
          <div className="space-y-3">
            {archivedSprints.map((sprint) => (
              <div
                key={sprint.id}
                className="flex flex-col gap-3 rounded-xl border border-brand-100 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold">{sprint.name}</p>
                  <p className="text-sm text-ink-500">{sprint.goal}</p>
                </div>
                <Button
                  type="primary"
                  onClick={async () => {
                    await restoreSprint(sprint.id);
                    notify.success("Sprint restored");
                  }}
                >
                  Restore
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No archived sprints" />
        ),
      },
      {
        key: "teams",
        label: `Teams (${archivedTeams.length})`,
        children: archivedTeams.length ? (
          <div className="space-y-3">
            {archivedTeams.map((team) => (
              <div
                key={team.id}
                className="flex flex-col gap-3 rounded-xl border border-brand-100 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold">{team.name}</p>
                  <p className="text-sm text-ink-500">{team.description}</p>
                </div>
                <Button
                  type="primary"
                  onClick={async () => {
                    await restoreTeam(team.id);
                    notify.success("Team restored");
                  }}
                >
                  Restore
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No archived teams" />
        ),
      },
    ],
    [
      archivedProjects,
      archivedTasks,
      archivedBoards,
      archivedSprints,
      archivedTeams,
      restoreProject,
      restoreTask,
      restoreBoard,
      restoreSprint,
      restoreTeam,
    ]
  );

  return (
    <div>
      <PageHeader
        title="Archived"
        description="Restore projects, tasks, boards, sprints, and teams."
      />
      <div className="lottae-panel overflow-hidden p-2 sm:p-4">
        <Tabs items={items} />
      </div>
    </div>
  );
}
