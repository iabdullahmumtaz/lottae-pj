import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { mapTeam } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.name || !body.leadId) {
    return NextResponse.json(
      { ok: false, message: "Name and lead are required" },
      { status: 400 }
    );
  }

  const memberIds: string[] = Array.from(
    new Set([body.leadId, ...((body.memberIds as string[]) ?? [])])
  );

  const team = await prisma.team.create({
    data: {
      name: body.name,
      description: body.description ?? "",
      color: body.color ?? "#5b8a92",
      leadId: body.leadId,
      archived: false,
      members: {
        create: memberIds.map((userId) => ({ userId })),
      },
    },
    include: { members: true },
  });

  return NextResponse.json({ ok: true, team: mapTeam(team) });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.id) {
    return NextResponse.json({ ok: false, message: "Team id required" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (body.name) data.name = body.name;
  if (typeof body.description === "string") data.description = body.description;
  if (body.color) data.color = body.color;
  if (body.leadId) data.leadId = body.leadId;
  if (typeof body.archived === "boolean") data.archived = body.archived;

  if (Array.isArray(body.memberIds)) {
    const memberIds: string[] = Array.from(
      new Set([
        (body.leadId as string) ||
          (
            await prisma.team.findUnique({
              where: { id: body.id },
              select: { leadId: true },
            })
          )?.leadId,
        ...body.memberIds,
      ].filter(Boolean) as string[])
    );

    await prisma.teamMember.deleteMany({ where: { teamId: body.id } });
    await prisma.teamMember.createMany({
      data: memberIds.map((userId) => ({ teamId: body.id, userId })),
      skipDuplicates: true,
    });
  }

  const team = await prisma.team.update({
    where: { id: body.id },
    data,
    include: { members: true },
  });

  return NextResponse.json({ ok: true, team: mapTeam(team) });
}
