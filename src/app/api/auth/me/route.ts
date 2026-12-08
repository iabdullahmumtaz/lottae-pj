import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { mapSession, roleToUi } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ session: null });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: { teamMemberships: true },
  });

  if (!user || !user.active) {
    return NextResponse.json({ session: null });
  }

  return NextResponse.json({
    session: {
      ...mapSession(user),
      role: roleToUi[user.role],
    },
  });
}
