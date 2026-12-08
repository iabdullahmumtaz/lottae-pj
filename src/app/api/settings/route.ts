import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const settings = await prisma.appSettings.upsert({
    where: { id: "default" },
    update: body,
    create: {
      id: "default",
      companyName: body.companyName ?? "Acme Inc.",
      timezone: body.timezone ?? "Asia/Karachi",
      weekStartsOn: body.weekStartsOn ?? "Monday",
      notifications: body.notifications ?? true,
      compactMode: body.compactMode ?? false,
      theme: body.theme ?? "light",
      themePreset: body.themePreset ?? "mist",
      denseTables: body.denseTables ?? false,
      showBoardHints: body.showBoardHints ?? true,
    },
  });

  return NextResponse.json({ ok: true, settings });
}
