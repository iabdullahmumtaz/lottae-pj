"use client";

import { Button, Form, Input, Modal, Select, Table } from "antd";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
import { notify } from "@/lib/toast";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import type { Priority, SupportTicket } from "@/types";

export default function SupportPage() {
  const tickets = useAppStore((s) => s.tickets);
  const users = useAppStore((s) => s.users);
  const addTicket = useAppStore((s) => s.addTicket);
  const updateTicketStatus = useAppStore((s) => s.updateTicketStatus);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const data = useMemo(
    () =>
      tickets.map((ticket) => ({
        key: ticket.id,
        ...ticket,
        requester: users.find((u) => u.id === ticket.requesterId)?.name ?? "—"})),
    [tickets, users]
  );

  return (
    <div>
      <PageHeader
        title="Support"
        description="Client and team tickets with priority and status tracking."
        actions={
          <Button type="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
            New ticket
          </Button>
        }
      />

      <div className="lottae-panel overflow-hidden">
        <Table
          dataSource={data}
          pagination={{ pageSize: 8 }}
          columns={[
            { title: "Subject", dataIndex: "subject" },
            { title: "Requester", dataIndex: "requester" },
            {
              title: "Priority",
              dataIndex: "priority",
              render: (v: string) => (
                <BadgePill tone={priorityTone(v)}>{v}</BadgePill>
              )},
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
                    label: s}))}
                  onChange={(status) => updateTicketStatus(row.id, status)}
                />
              )},
            {
              title: "Created",
              dataIndex: "createdAt",
              render: (v: string) => formatDate(v)},
          ]}
          expandable={{
            expandedRowRender: (row) => (
              <p className="text-sm text-ink-600">{row.message}</p>
            )}}
        />
      </div>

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
                error instanceof Error ? error.message : "Could not create ticket"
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
                label: p}))}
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
