"use client";

import { useParams, useRouter } from "next/navigation";
import { Button, Select, Space } from "antd";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
import { EmptyState } from "@/components/ui/empty-state";
import { notify } from "@/lib/toast";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import type { SupportTicket } from "@/types";

export default function SupportDetailPage() {
  const params = useParams<{ ticketId: string }>();
  const router = useRouter();
  const ticket = useAppStore((s) =>
    s.tickets.find((t) => t.id === params.ticketId)
  );
  const users = useAppStore((s) => s.users);
  const updateTicketStatus = useAppStore((s) => s.updateTicketStatus);
  const requester = users.find((u) => u.id === ticket?.requesterId);

  if (!ticket) {
    return <EmptyState title="Ticket not found" />;
  }

  return (
    <div>
      <Button
        type="text"
        className="mb-3 px-0"
        icon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => router.push("/support")}
      >
        Back to support
      </Button>
      <PageHeader
        title={ticket.subject}
        description={`Opened ${formatDate(ticket.createdAt)} by ${requester?.name ?? "Unknown"}`}
        actions={
          <Space>
            <BadgePill tone={priorityTone(ticket.priority)}>
              {ticket.priority}
            </BadgePill>
            <BadgePill tone={statusTone(ticket.status)}>
              {ticket.status}
            </BadgePill>
          </Space>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="lottae-panel p-5">
          <h2 className="mb-3 font-display text-2xl">Message</h2>
          <p className="whitespace-pre-wrap text-ink-700">{ticket.message}</p>
        </div>
        <div className="lottae-panel p-5">
          <h2 className="mb-3 font-display text-2xl">Update status</h2>
          <Select
            className="w-full"
            value={ticket.status}
            options={["Open", "In Progress", "Resolved"].map((s) => ({
              value: s,
              label: s,
            }))}
            onChange={async (status: SupportTicket["status"]) => {
              await updateTicketStatus(ticket.id, status);
              notify.success(`Ticket marked ${status}`);
            }}
          />
        </div>
      </div>
    </div>
  );
}
