import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { mapProject, projectStatusToDb } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { Project } from "@/types";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const project = await prisma.project.create({
    data: {
      name: body.name,
      key: String(body.key).toUpperCase(),
      description: body.description,
      ownerId: body.ownerId,
      teamId: body.teamId,
      startDate: new Date(body.startDate),
      dueDate: new Date(body.dueDate),
      tags: body.tags ?? ["new"],
      status: "Active",
      progress: 0,
    },
  });

  return NextResponse.json({ ok: true, project: mapProject(project) });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const project = await prisma.project.update({
    where: { id: body.id },
    data: {
      status: projectStatusToDb[body.status as Project["status"]],
    },
  });

  return NextResponse.json({ ok: true, project: mapProject(project) });
}
