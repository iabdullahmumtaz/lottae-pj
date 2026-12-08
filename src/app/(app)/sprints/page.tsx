"use client";

import Link from "next/link";
import { Button, Form, Input, Modal, Select, Space } from "antd";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, statusTone } from "@/components/ui/badge-pill";
import { DataTable, PAGINATION_8 } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { notify } from "@/lib/toast";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

const STATUS_OPTIONS = ["Planning", "Active", "Completed"].map((s) => ({
  value: s,
  label: s,
}));

export default function SprintsPage() {
  const sprints = useAppStore((s) => s.sprints);
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);
  const addSprint = useAppStore((s) => s.addSprint);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const live = useMemo(() => sprints.filter((s) => !s.archived), [sprints]);
  const active = live.filter((s) => s.status === "Active").length;
  const planning = live.filter((s) => s.status === "Planning").length;
  const completed = live.filter((s) => s.status === "Completed").length;

  const projectOptions = useMemo(
    () =>
      projects
        .filter((p) => p.status !== "Archived")
        .map((p) => ({ value: p.id, label: p.name })),
    [projects]
  );

  const data = useMemo(
    () =>
      live.map((sprint) => {
        const sprintTasks = tasks.filter(
          (t) => t.sprintId === sprint.id && !t.archived
        );
        const done = sprintTasks.filter((t) => t.status === "Done").length;
        return {
          ...sprint,
          key: sprint.id,
          project: projects.find((p) => p.id === sprint.projectId)?.name ?? "—",
          taskCount: sprintTasks.length,
          done,
        };
      }),
    [live, tasks, projects]
  );

  const columns = useMemo(
    () => [
      {
        title: "Sprint",
        dataIndex: "name" as const,
        render: (name: string, row: { id: string }) => (
          <Link
            href={`/sprints/${row.id}`}
            className="font-semibold hover:text-brand-700"
          >
            {name}
          </Link>
        ),
      },
      { title: "Project", dataIndex: "project" as const },
      { title: "Goal", dataIndex: "goal" as const },
      {
        title: "Status",
        dataIndex: "status" as const,
        render: (v: string) => (
          <BadgePill tone={statusTone(v)}>{v}</BadgePill>
        ),
      },
      {
        title: "Window",
        render: (_: unknown, row: { startDate: string; endDate: string }) =>
          `${formatDate(row.startDate)} – ${formatDate(row.endDate)}`,
      },
      {
        title: "Tasks",
        render: (_: unknown, row: { done: number; taskCount: number }) =>
          `${row.done}/${row.taskCount}`,
      },
    ],
    []
  );

  return (
    <div>
      <PageHeader
        title="Sprints"
        description="Plan, open, edit, and archive delivery sprints."
        actions={
          <Button
            type="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => {
              form.resetFields();
              form.setFieldsValue({ status: "Planning" });
              setOpen(true);
            }}
          >
            New sprint
          </Button>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Active" value={active} delay={0.02} />
        <StatCard label="Planning" value={planning} accent="amber" delay={0.05} />
        <StatCard label="Completed" value={completed} accent="ink" delay={0.08} />
      </div>
      <DataTable
        rowKey="id"
        dataSource={data}
        pagination={PAGINATION_8}
        columns={columns}
      />

      <Modal
        title="New sprint"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          className="mt-4"
          onFinish={async (values) => {
            try {
              await addSprint(values);
              notify.success("Sprint created");
              setOpen(false);
              form.resetFields();
            } catch (error) {
              notify.error(
                error instanceof Error ? error.message : "Could not create sprint"
              );
            }
          }}
        >
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="goal" label="Goal" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item
            name="projectId"
            label="Project"
            rules={[{ required: true }]}
          >
            <Select options={projectOptions} />
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select options={STATUS_OPTIONS} />
          </Form.Item>
          <Space className="w-full" direction="vertical" size="middle">
            <Form.Item
              name="startDate"
              label="Start"
              rules={[{ required: true }]}
              className="mb-0"
            >
              <Input type="date" />
            </Form.Item>
            <Form.Item
              name="endDate"
              label="End"
              rules={[{ required: true }]}
              className="mb-0"
            >
              <Input type="date" />
            </Form.Item>
          </Space>
          <Button type="primary" htmlType="submit" block className="mt-4">
            Create sprint
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
