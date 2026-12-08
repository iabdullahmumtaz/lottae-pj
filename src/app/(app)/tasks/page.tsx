"use client";

import Link from "next/link";
import { Button, Dropdown, Form, Input, Modal, Popconfirm, Select } from "antd";
import { MoreHorizontal, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
import { DataTable } from "@/components/ui/data-table";
import { notify } from "@/lib/toast";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import type { Priority } from "@/types";

export default function TasksPage() {
  const tasks = useAppStore((s) => s.tasks);
  const projects = useAppStore((s) => s.projects);
  const users = useAppStore((s) => s.users);
  const addTask = useAppStore((s) => s.addTask);
  const archiveTask = useAppStore((s) => s.archiveTask);
  const dense = useAppStore((s) => s.settings.denseTables);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const data = useMemo(
    () =>
      tasks
        .filter((t) => !t.archived)
        .map((task) => ({
          key: task.id,
          ...task,
          project: projects.find((p) => p.id === task.projectId)?.name ?? "—",
          assignee: users.find((u) => u.id === task.assigneeId)?.name ?? "—",
        })),
    [tasks, projects, users]
  );

  return (
    <div>
      <PageHeader
        title="Tasks"
        description="Create, open details, edit, and archive work items across projects."
        actions={
          <Button
            type="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setOpen(true)}
          >
            New task
          </Button>
        }
      />

      <DataTable
        size={dense ? "small" : "middle"}
        dataSource={data}
        columns={[
          {
            title: "Task",
            dataIndex: "title",
            render: (title: string, row) => (
              <Link
                href={`/tasks/${row.id}`}
                className="font-semibold text-ink-900 hover:text-brand-700"
              >
                {title}
              </Link>
            ),
          },
          { title: "Project", dataIndex: "project" },
          {
            title: "Status",
            dataIndex: "status",
            render: (v: string) => (
              <BadgePill tone={statusTone(v)}>{v}</BadgePill>
            ),
          },
          {
            title: "Priority",
            dataIndex: "priority",
            render: (v: string) => (
              <BadgePill tone={priorityTone(v)}>{v}</BadgePill>
            ),
          },
          { title: "Assignee", dataIndex: "assignee" },
          {
            title: "Due",
            dataIndex: "dueDate",
            render: (v: string) => formatDate(v),
          },
          {
            title: "",
            width: 72,
            render: (_, row) => (
              <Dropdown
                menu={{
                  items: [
                    {
                      key: "open",
                      label: <Link href={`/tasks/${row.id}`}>Open details</Link>,
                    },
                    {
                      key: "archive",
                      label: (
                        <Popconfirm
                          title="Archive task?"
                          onConfirm={async () => {
                            await archiveTask(row.id);
                            notify.success("Task archived");
                          }}
                        >
                          <span>Archive</span>
                        </Popconfirm>
                      ),
                    },
                  ],
                }}
                trigger={["click"]}
              >
                <Button
                  type="text"
                  icon={<MoreHorizontal className="h-4 w-4" />}
                />
              </Dropdown>
            ),
          },
        ]}
      />

      <Modal
        title="Create task"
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
            projectId: string;
            title: string;
            description: string;
            priority: Priority;
            assigneeId: string;
            dueDate: string;
          }) => {
            try {
              await addTask(values);
              notify.success("Task created");
              setOpen(false);
              form.resetFields();
            } catch (error) {
              notify.error(
                error instanceof Error ? error.message : "Could not create task"
              );
            }
          }}
        >
          <Form.Item name="projectId" label="Project" rules={[{ required: true }]}>
            <Select
              options={projects
                .filter((p) => p.status !== "Archived")
                .map((p) => ({ value: p.id, label: p.name }))}
            />
          </Form.Item>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="priority" label="Priority" rules={[{ required: true }]}>
            <Select
              options={["Low", "Medium", "High", "Critical"].map((p) => ({
                value: p,
                label: p,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="assigneeId"
            label="Assignee"
            rules={[{ required: true }]}
          >
            <Select options={users.map((u) => ({ value: u.id, label: u.name }))} />
          </Form.Item>
          <Form.Item name="dueDate" label="Due date" rules={[{ required: true }]}>
            <Input type="date" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Create task
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
