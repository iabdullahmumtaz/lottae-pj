"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Progress,
  Select,
  Space,
} from "antd";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
import { DataTable, PAGINATION_8 } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { notify } from "@/lib/toast";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

const STATUS_OPTIONS = ["Planning", "Active", "Completed"].map((s) => ({
  value: s,
  label: s,
}));

const SPRINT_EMPTY = { emptyText: "No tasks in this sprint" };

export default function SprintDetailPage() {
  const params = useParams<{ sprintId: string }>();
  const router = useRouter();
  const sprintId = Array.isArray(params.sprintId)
    ? params.sprintId[0]
    : params.sprintId;
  const hydrated = useAppStore((s) => s.hydrated);
  const sprints = useAppStore((s) => s.sprints);
  const projects = useAppStore((s) => s.projects);
  const allTasks = useAppStore((s) => s.tasks);
  const users = useAppStore((s) => s.users);
  const updateSprint = useAppStore((s) => s.updateSprint);
  const archiveSprint = useAppStore((s) => s.archiveSprint);
  const [editOpen, setEditOpen] = useState(false);
  const [form] = Form.useForm();

  const sprint = useMemo(
    () => sprints.find((item) => item.id === sprintId),
    [sprints, sprintId]
  );
  const project = useMemo(
    () => projects.find((p) => p.id === sprint?.projectId),
    [projects, sprint?.projectId]
  );
  const tasks = useMemo(
    () => allTasks.filter((t) => t.sprintId === sprintId && !t.archived),
    [allTasks, sprintId]
  );
  const projectOptions = useMemo(
    () =>
      projects
        .filter((p) => p.status !== "Archived")
        .map((p) => ({ value: p.id, label: p.name })),
    [projects]
  );

  const columns = useMemo(
    () => [
      {
        title: "Task",
        dataIndex: "title" as const,
        render: (title: string, row: { id: string }) => (
          <Link
            href={`/tasks/${row.id}`}
            className="font-semibold hover:text-brand-700"
          >
            {title}
          </Link>
        ),
      },
      {
        title: "Status",
        dataIndex: "status" as const,
        render: (v: string) => (
          <BadgePill tone={statusTone(v)}>{v}</BadgePill>
        ),
      },
      {
        title: "Priority",
        dataIndex: "priority" as const,
        render: (v: string) => (
          <BadgePill tone={priorityTone(v)}>{v}</BadgePill>
        ),
      },
      {
        title: "Assignee",
        dataIndex: "assigneeId" as const,
        render: (id: string) => users.find((u) => u.id === id)?.name ?? "—",
      },
      {
        title: "Due",
        dataIndex: "dueDate" as const,
        render: (v: string) => formatDate(v),
      },
    ],
    [users]
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!sprint || sprint.archived) {
    return <EmptyState title="Sprint not found" />;
  }

  const done = tasks.filter((t) => t.status === "Done").length;
  const pct =
    tasks.length === 0 ? 0 : Math.round((done / Math.max(tasks.length, 1)) * 100);

  return (
    <div>
      <Button
        type="text"
        className="mb-3 px-0"
        icon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => router.push("/sprints")}
      >
        Back to sprints
      </Button>
      <PageHeader
        title={sprint.name}
        description={sprint.goal}
        actions={
          <Space wrap>
            <BadgePill tone={statusTone(sprint.status)}>{sprint.status}</BadgePill>
            <Button
              icon={<Pencil className="h-4 w-4" />}
              onClick={() => {
                form.setFieldsValue(sprint);
                setEditOpen(true);
              }}
            >
              Edit
            </Button>
            <Popconfirm
              title="Archive this sprint?"
              onConfirm={async () => {
                await archiveSprint(sprint.id);
                notify.success("Sprint archived");
                router.push("/sprints");
              }}
            >
              <Button danger icon={<Trash2 className="h-4 w-4" />}>
                Archive
              </Button>
            </Popconfirm>
          </Space>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Project
          </p>
          <p className="mt-2 font-semibold">
            {project ? (
              <Link
                href={`/projects/${project.id}`}
                className="hover:text-brand-700"
              >
                {project.name}
              </Link>
            ) : (
              "—"
            )}
          </p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Window
          </p>
          <p className="mt-2 text-sm font-semibold">
            {formatDate(sprint.startDate)} → {formatDate(sprint.endDate)}
          </p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Tasks
          </p>
          <p className="mt-2 font-semibold">
            {done}/{tasks.length}
          </p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Completion
          </p>
          <div className="mt-2">
            <Progress percent={pct} size="small" strokeColor="#5b8a92" />
          </div>
        </div>
      </div>

      <div>
        <div className="rounded-t-2xl border border-b-0 border-brand-100 bg-white px-5 py-4">
          <h2 className="font-display text-2xl">Sprint backlog</h2>
        </div>
        <DataTable
          className="rounded-t-none"
          size="middle"
          rowKey="id"
          pagination={PAGINATION_8}
          dataSource={tasks}
          locale={SPRINT_EMPTY}
          columns={columns}
        />
      </div>

      <Modal
        title="Edit sprint"
        open={editOpen}
        onCancel={() => setEditOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          className="mt-4"
          onFinish={async (values) => {
            try {
              await updateSprint(sprint.id, values);
              notify.success("Sprint updated");
              setEditOpen(false);
            } catch (error) {
              notify.error(
                error instanceof Error ? error.message : "Update failed"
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
          <Form.Item name="startDate" label="Start" rules={[{ required: true }]}>
            <Input type="date" />
          </Form.Item>
          <Form.Item name="endDate" label="End" rules={[{ required: true }]}>
            <Input type="date" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Save changes
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
