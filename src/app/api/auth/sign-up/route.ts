import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { applySessionCookie, createSessionToken } from "@/lib/auth";
import { mapSession, roleToDb, roleToUi } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = (body.role || "Developer") as Role;

    if (!name || !email || !password) {
      return NextResponse.json(
        { ok: false, message: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json(
        { ok: false, message: "Email already registered." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const avatar = name
      .split(" ")
      .map((p: string) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: roleToDb[role] ?? "Developer",
        avatar,
      },
      include: { teamMemberships: true },
    });

    const token = await createSessionToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    });

    const response = NextResponse.json({
      ok: true,
      message: "Account created.",
      session: {
        ...mapSession(user),
        role: roleToUi[user.role],
      },
    });

    return applySessionCookie(response, token);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { ok: false, message: "Sign up failed." },
      { status: 500 }
    );
  }
}
