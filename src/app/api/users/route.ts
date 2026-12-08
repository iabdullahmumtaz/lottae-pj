import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSession } from "@/lib/auth";
import { mapUser, roleToDb } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/types";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const passwordHash = await bcrypt.hash(body.password || "demo1234", 10);
  const avatar = String(body.name)
    .split(" ")
    .map((p: string) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const user = await prisma.user.create({
    data: {
      name: body.name,
      email: String(body.email).toLowerCase(),
      passwordHash,
      role: roleToDb[body.role as Role] ?? "Developer",
      avatar,
    },
    include: { teamMemberships: true },
  });

  return NextResponse.json({ ok: true, user: mapUser(user) });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const data: Record<string, unknown> = {};
  if (body.role) data.role = roleToDb[body.role as Role];
  if (typeof body.active === "boolean") data.active = body.active;

  const user = await prisma.user.update({
    where: { id: body.id },
    data,
    include: { teamMemberships: true },
  });

  return NextResponse.json({ ok: true, user: mapUser(user) });
}
