import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { applySessionCookie, createSessionToken } from "@/lib/auth";
import { mapSession, roleToUi } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { teamMemberships: true },
    });

    if (!user) {
      return NextResponse.json(
        { ok: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { ok: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!user.active) {
      return NextResponse.json(
        { ok: false, message: "This account is deactivated." },
        { status: 403 }
      );
    }

    const session = mapSession(user);
    const token = await createSessionToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    });

    const response = NextResponse.json({
      ok: true,
      message: `Welcome back, ${user.name.split(" ")[0]}.`,
      session: {
        ...session,
        role: roleToUi[user.role],
      },
    });

    return applySessionCookie(response, token);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { ok: false, message: "Sign in failed. Check database connection." },
      { status: 500 }
    );
  }
}
