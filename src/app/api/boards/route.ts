import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { DEFAULT_BOARD_COLUMNS, mapBoard } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.name || !body.projectId) {
    return NextResponse.json(
      { ok: false, message: "Name and project are required" },
      { status: 400 }
    );
  }

  const board = await prisma.board.create({
    data: {
      name: body.name,
      projectId: body.projectId,
      columns: body.columns ?? DEFAULT_BOARD_COLUMNS,
      archived: false,
    },
  });

  return NextResponse.json({ ok: true, board: mapBoard(board) });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.id) {
    return NextResponse.json({ ok: false, message: "Board id required" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (body.name) data.name = body.name;
  if (body.projectId) data.projectId = body.projectId;
  if (body.columns) data.columns = body.columns;
  if (typeof body.archived === "boolean") data.archived = body.archived;

  const board = await prisma.board.update({
    where: { id: body.id },
    data,
  });

  return NextResponse.json({ ok: true, board: mapBoard(board) });
}
