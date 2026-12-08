import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { ticketStatusToDb, ticketStatusToUi } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { Priority, SupportTicket } from "@/types";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const ticket = await prisma.supportTicket.create({
    data: {
      subject: body.subject,
      message: body.message,
      priority: body.priority as Priority,
      requesterId: session.id,
      status: "Open",
    },
  });

  return NextResponse.json({
    ok: true,
    ticket: {
      id: ticket.id,
      subject: ticket.subject,
      message: ticket.message,
      status: ticketStatusToUi[ticket.status],
      priority: ticket.priority,
      requesterId: ticket.requesterId,
      createdAt: ticket.createdAt.toISOString(),
    },
  });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const ticket = await prisma.supportTicket.update({
    where: { id: body.id },
    data: {
      status: ticketStatusToDb[body.status as SupportTicket["status"]],
    },
  });

  return NextResponse.json({
    ok: true,
    ticket: {
      id: ticket.id,
      subject: ticket.subject,
      message: ticket.message,
      status: ticketStatusToUi[ticket.status],
      priority: ticket.priority,
      requesterId: ticket.requesterId,
      createdAt: ticket.createdAt.toISOString(),
    },
  });
}
