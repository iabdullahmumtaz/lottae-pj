import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  mapProject,
  mapSession,
  mapTask,
  mapTeam,
  mapUser,
  roleToUi,
  sprintStatusToUi,
  ticketStatusToUi,
} from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { Board, Subtask } from "@/types";

export async function GET() {
  try {
    const session = await getSession();

    const [
      users,
      teams,
      projects,
      tasks,
      subtasks,
      boards,
      sprints,
      tickets,
      settings,
    ] = await Promise.all([
      prisma.user.findMany({
        include: { teamMemberships: true },
        orderBy: { name: "asc" },
      }),
      prisma.team.findMany({
        include: { members: true },
        orderBy: { name: "asc" },
      }),
      prisma.project.findMany({ orderBy: { name: "asc" } }),
      prisma.task.findMany({ orderBy: { updatedAt: "desc" } }),
      prisma.subtask.findMany({ orderBy: { createdAt: "asc" } }),
      prisma.board.findMany({ orderBy: { name: "asc" } }),
      prisma.sprint.findMany({ orderBy: { startDate: "desc" } }),
      prisma.supportTicket.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.appSettings.findUnique({ where: { id: "default" } }),
    ]);

    const currentUser = session
      ? users.find((u) => u.id === session.id)
      : null;

    return NextResponse.json({
      ok: true,
      session: currentUser
        ? {
            ...mapSession(currentUser),
            role: roleToUi[currentUser.role],
          }
        : null,
      users: users.map(mapUser),
      teams: teams.map(mapTeam),
      projects: projects.map(mapProject),
      tasks: tasks.map(mapTask),
      subtasks: subtasks.map(
        (s): Subtask => ({
          id: s.id,
          taskId: s.taskId,
          title: s.title,
          done: s.done,
          assigneeId: s.assigneeId,
        })
      ),
      boards: boards.map(
        (b): Board => ({
          id: b.id,
          projectId: b.projectId,
          name: b.name,
          columns: b.columns as Board["columns"],
        })
      ),
      sprints: sprints.map((s) => ({
        id: s.id,
        projectId: s.projectId,
        name: s.name,
        goal: s.goal,
        status: sprintStatusToUi[s.status],
        startDate: s.startDate.toISOString().slice(0, 10),
        endDate: s.endDate.toISOString().slice(0, 10),
      })),
      tickets: tickets.map((t) => ({
        id: t.id,
        subject: t.subject,
        message: t.message,
        status: ticketStatusToUi[t.status],
        priority: t.priority,
        requesterId: t.requesterId,
        createdAt: t.createdAt.toISOString(),
      })),
      settings: settings
        ? {
            companyName: settings.companyName,
            timezone: settings.timezone,
            weekStartsOn: settings.weekStartsOn as "Monday" | "Sunday",
            notifications: settings.notifications,
            compactMode: settings.compactMode,
            theme: settings.theme as "light" | "dark",
            themePreset: (settings.themePreset as
              | "mist"
              | "slate"
              | "sage"
              | "sand") || "mist",
            denseTables: settings.denseTables,
            showBoardHints: settings.showBoardHints,
          }
        : {
            companyName: "Acme Inc.",
            timezone: "Asia/Karachi",
            weekStartsOn: "Monday" as const,
            notifications: true,
            compactMode: false,
            theme: "light" as const,
            themePreset: "mist" as const,
            denseTables: false,
            showBoardHints: true,
          },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      {
        ok: false,
        message:
          "Database not ready. Run `pnpm db:push` and `pnpm db:seed`, then retry.",
      },
      { status: 500 }
    );
  }
}
