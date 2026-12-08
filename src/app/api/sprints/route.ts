import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { mapSprint, sprintStatusToDb } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { Sprint } from "@/types";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.name || !body.projectId || !body.startDate || !body.endDate) {
    return NextResponse.json(
      { ok: false, message: "Name, project, and dates are required" },
      { status: 400 }
    );
  }

  const sprint = await prisma.sprint.create({
    data: {
      name: body.name,
      goal: body.goal ?? "",
      projectId: body.projectId,
      status: body.status
        ? sprintStatusToDb[body.status as Sprint["status"]]
        : "Planning",
      startDate: new Date(body.startDate),
      endDate: new Date(body.endDate),
      archived: false,
    },
  });

  return NextResponse.json({ ok: true, sprint: mapSprint(sprint) });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.id) {
    return NextResponse.json({ ok: false, message: "Sprint id required" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (body.name) data.name = body.name;
  if (typeof body.goal === "string") data.goal = body.goal;
  if (body.projectId) data.projectId = body.projectId;
  if (body.status) data.status = sprintStatusToDb[body.status as Sprint["status"]];
  if (body.startDate) data.startDate = new Date(body.startDate);
  if (body.endDate) data.endDate = new Date(body.endDate);
  if (typeof body.archived === "boolean") data.archived = body.archived;

  const sprint = await prisma.sprint.update({
    where: { id: body.id },
    data,
  });

  return NextResponse.json({ ok: true, sprint: mapSprint(sprint) });
}
