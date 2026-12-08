import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { mapTask, statusToDb } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { Priority, Status } from "@/types";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const task = await prisma.task.create({
    data: {
      projectId: body.projectId,
      title: body.title,
      description: body.description,
      priority: body.priority as Priority,
      assigneeId: body.assigneeId,
      reporterId: session.id,
      dueDate: new Date(body.dueDate),
      status: "Todo",
      boardColumn: "col_todo",
      labels: ["new"],
    },
  });

  return NextResponse.json({ ok: true, task: mapTask(task) });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const data: Record<string, unknown> = {};

  if (body.status && body.boardColumn) {
    data.status = statusToDb[body.status as Status];
    data.boardColumn = body.boardColumn;
  }
  if (typeof body.archived === "boolean") {
    data.archived = body.archived;
  }

  const task = await prisma.task.update({
    where: { id: body.id },
    data,
  });

  return NextResponse.json({ ok: true, task: mapTask(task) });
}
