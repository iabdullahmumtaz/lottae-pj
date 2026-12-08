"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Button, Form, Input, Modal, Progress, Select, Space } from "antd";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { notify } from "@/lib/toast";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>();
  const project = useAppStore((s) =>
    s.projects.find((p) => p.id === params.projectId)
  );
  const tasks = useAppStore((s) =>
    s.tasks.filter((t) => t.projectId === params.projectId && !t.archived)
  );
  const sprints = useAppStore((s) =>
    s.sprints.filter((sp) => sp.projectId === params.projectId)
  );
  const board = useAppStore((s) =>
    s.boards.find((b) => b.projectId === params.projectId)
  );
  const users = useAppStore((s) => s.users);
  const teams = useAppStore((s) => s.teams);
  const updateProject = useAppStore((s) => s.updateProject);
  const archiveProject = useAppStore((s) => s.archiveProject);
  const [editOpen, setEditOpen] = useState(false);
  const [form] = Form.useForm();

  if (!project) {
    return (
      <EmptyState
        title="Project not found"
        description="It may have been removed."
      />
    );
  }

  const owner = users.find((u) => u.id === project.ownerId);
  const team = teams.find((t) => t.id === project.teamId);

  return (
    <div>
      <PageHeader
        title={project.name}
        description={project.description}
        actions={
          <Space wrap>
            {board ? (
              <Link href={`/boards/${board.id}`}>
                <Button>Open board</Button>
              </Link>
            ) : null}
            <Button
              icon={<Pencil className="h-4 w-4" />}
              onClick={() => {
                form.setFieldsValue(project);
                setEditOpen(true);
              }}
            >
              Edit
            </Button>
            <Button
              danger
              onClick={async () => {
                await archiveProject(project.id);
                notify.success("Project archived");
              }}
            >
              Archive
            </Button>
          </Space>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">Key</p>
          <p className="mt-2 font-semibold">{project.key}</p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Status
          </p>
          <div className="mt-2">
            <BadgePill tone={statusTone(project.status)}>
              {project.status}
            </BadgePill>
          </div>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Owner
          </p>
          <p className="mt-2 font-semibold">{owner?.name ?? "—"}</p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">Team</p>
          <p className="mt-2 font-semibold">{team?.name ?? "—"}</p>
        </div>
      </div>

      <div className="mb-6 lottae-panel p-5">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-semibold">Progress</span>
          <span>{project.progress}%</span>
        </div>
        <Progress
          percent={project.progress}
          strokeColor="var(--lottae-primary, #5b8a92)"
        />
        <p className="mt-3 text-sm text-ink-500">
          {formatDate(project.startDate)} → {formatDate(project.dueDate)}
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div>
          <h2 className="mb-3 font-display text-2xl">Tasks</h2>
          <DataTable
            size="small"
            dataSource={tasks.map((t) => ({ key: t.id, ...t }))}
            columns={[
              {
                title: "Title",
                dataIndex: "title",
                render: (title: string, row) => (
                  <Link
                    href={`/tasks/${row.id}`}
                    className="font-medium hover:text-brand-700"
                  >
                    {title}
                  </Link>
                ),
              },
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
            ]}
          />
        </div>
        <div className="lottae-panel p-5">
          <h2 className="mb-4 font-display text-2xl">Sprints</h2>
          <div className="space-y-3">
            {sprints.map((sprint) => (
              <div
                key={sprint.id}
                className="rounded-xl border border-brand-100 bg-brand-50/40 px-4 py-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{sprint.name}</p>
                  <BadgePill tone={statusTone(sprint.status)}>
                    {sprint.status}
                  </BadgePill>
                </div>
                <p className="mt-1 text-sm text-ink-500">{sprint.goal}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal
        title="Edit project"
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
              await updateProject(project.id, values);
              notify.success("Project updated");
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
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select
              options={["Active", "On Hold", "Completed", "Archived"].map(
                (s) => ({ value: s, label: s })
              )}
            />
          </Form.Item>
          <Form.Item
            name="progress"
            label="Progress %"
            rules={[{ required: true }]}
          >
            <Input type="number" min={0} max={100} />
          </Form.Item>
          <Form.Item name="dueDate" label="Due date" rules={[{ required: true }]}>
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
