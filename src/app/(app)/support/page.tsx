"use client";

import Link from "next/link";
import { Button, Form, Input, Modal, Select } from "antd";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone } from "@/components/ui/badge-pill";
import { DataTable } from "@/components/ui/data-table";
import { notify } from "@/lib/toast";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import type { Priority, SupportTicket } from "@/types";

export default function SupportPage() {
  const tickets = useAppStore((s) => s.tickets);
  const users = useAppStore((s) => s.users);
  const addTicket = useAppStore((s) => s.addTicket);
  const updateTicketStatus = useAppStore((s) => s.updateTicketStatus);
  const dense = useAppStore((s) => s.settings.denseTables);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const data = useMemo(
    () =>
      tickets.map((ticket) => ({
        key: ticket.id,
        ...ticket,
        requester: users.find((u) => u.id === ticket.requesterId)?.name ?? "—",
      })),
    [tickets, users]
  );

  return (
    <div>
      <PageHeader
        title="Support"
        description="Create tickets, open details, and update status with dropdowns."
        actions={
          <Button
            type="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setOpen(true)}
          >
            New ticket
          </Button>
        }
      />

      <DataTable
        size={dense ? "small" : "middle"}
        dataSource={data}
        columns={[
          {
            title: "Subject",
            dataIndex: "subject",
            render: (subject: string, row) => (
              <Link
                href={`/support/${row.id}`}
                className="font-semibold hover:text-brand-700"
              >
                {subject}
              </Link>
            ),
          },
          { title: "Requester", dataIndex: "requester" },
          {
            title: "Priority",
            dataIndex: "priority",
            render: (v: string) => (
              <BadgePill tone={priorityTone(v)}>{v}</BadgePill>
            ),
          },
          {
            title: "Status",
            dataIndex: "status",
            render: (value: SupportTicket["status"], row) => (
              <Select
                size="small"
                value={value}
                style={{ minWidth: 130 }}
                options={["Open", "In Progress", "Resolved"].map((s) => ({
                  value: s,
                  label: s,
                }))}
                onChange={async (status) => {
                  await updateTicketStatus(row.id, status);
                  notify.success(`Ticket marked ${status}`);
                }}
              />
            ),
          },
          {
            title: "Created",
            dataIndex: "createdAt",
            render: (v: string) => formatDate(v),
          },
        ]}
      />

      <Modal
        title="Create support ticket"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          className="mt-4"
          initialValues={{ priority: "Medium" }}
          onFinish={async (values: {
            subject: string;
            message: string;
            priority: Priority;
          }) => {
            try {
              await addTicket(values.subject, values.message, values.priority);
              notify.success("Ticket created");
              setOpen(false);
              form.resetFields();
            } catch (error) {
              notify.error(
                error instanceof Error
                  ? error.message
                  : "Could not create ticket"
              );
            }
          }}
        >
          <Form.Item name="subject" label="Subject" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="message" label="Message" rules={[{ required: true }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="priority" label="Priority" rules={[{ required: true }]}>
            <Select
              options={["Low", "Medium", "High", "Critical"].map((p) => ({
                value: p,
                label: p,
              }))}
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Submit ticket
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
