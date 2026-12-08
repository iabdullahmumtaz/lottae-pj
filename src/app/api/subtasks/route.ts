import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const subtask = await prisma.subtask.create({
    data: {
      taskId: body.taskId,
      title: body.title,
      assigneeId: body.assigneeId,
      done: false,
    },
  });

  return NextResponse.json({
    ok: true,
    subtask: {
      id: subtask.id,
      taskId: subtask.taskId,
      title: subtask.title,
      done: subtask.done,
      assigneeId: subtask.assigneeId,
    },
  });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const current = await prisma.subtask.findUnique({ where: { id: body.id } });
  if (!current) {
    return NextResponse.json({ ok: false, message: "Not found" }, { status: 404 });
  }

  const subtask = await prisma.subtask.update({
    where: { id: body.id },
    data: { done: !current.done },
  });

  return NextResponse.json({
    ok: true,
    subtask: {
      id: subtask.id,
      taskId: subtask.taskId,
      title: subtask.title,
      done: subtask.done,
      assigneeId: subtask.assigneeId,
    },
  });
}
