import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  mapBoard,
  mapProject,
  mapSprint,
  mapTask,
  mapTeam,
  mapUser,
  ticketStatusToUi,
} from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { Subtask } from "@/types";

export async function GET() {
  try {
    const [session, users, teams, projects, tasks, subtasks, boards, sprints, tickets, settings] =
      await Promise.all([
        getSession(),
        prisma.user.findMany({
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar: true,
            active: true,
            teamMemberships: { select: { teamId: true } },
          },
          orderBy: { name: "asc" },
        }),
        prisma.team.findMany({
          select: {
            id: true,
            name: true,
            description: true,
            color: true,
            leadId: true,
            archived: true,
            members: { select: { userId: true } },
          },
          orderBy: { name: "asc" },
        }),
        prisma.project.findMany({
          select: {
            id: true,
            name: true,
            key: true,
            description: true,
            status: true,
            progress: true,
            ownerId: true,
            teamId: true,
            startDate: true,
            dueDate: true,
            tags: true,
          },
          orderBy: { name: "asc" },
        }),
        prisma.task.findMany({
          select: {
            id: true,
            projectId: true,
            title: true,
            description: true,
            status: true,
            priority: true,
            assigneeId: true,
            reporterId: true,
            sprintId: true,
            boardColumn: true,
            dueDate: true,
            labels: true,
            archived: true,
          },
          orderBy: { updatedAt: "desc" },
        }),
        prisma.subtask.findMany({
          select: {
            id: true,
            taskId: true,
            title: true,
            done: true,
            assigneeId: true,
          },
          orderBy: { createdAt: "asc" },
        }),
        prisma.board.findMany({
          select: {
            id: true,
            projectId: true,
            name: true,
            columns: true,
            archived: true,
          },
          orderBy: { name: "asc" },
        }),
        prisma.sprint.findMany({
          select: {
            id: true,
            projectId: true,
            name: true,
            goal: true,
            status: true,
            startDate: true,
            endDate: true,
            archived: true,
          },
          orderBy: { startDate: "desc" },
        }),
        prisma.supportTicket.findMany({
          select: {
            id: true,
            subject: true,
            message: true,
            status: true,
            priority: true,
            requesterId: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.appSettings.findUnique({ where: { id: "default" } }),
      ]);

    const mappedUsers = users.map(mapUser);
    const currentUser = session
      ? mappedUsers.find((u) => u.id === session.id)
      : null;

    return NextResponse.json({
      ok: true,
      session: currentUser
        ? {
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            role: currentUser.role,
            avatar: currentUser.avatar,
            teamIds: currentUser.teamIds,
            active: currentUser.active,
          }
        : null,
      users: mappedUsers,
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
      boards: boards.map(mapBoard),
      sprints: sprints.map(mapSprint),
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
            themePreset:
              (settings.themePreset as "mist" | "slate" | "sage" | "sand") ||
              "mist",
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
