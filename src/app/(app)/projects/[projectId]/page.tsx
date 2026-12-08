"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Progress,
  Select,
  Space,
} from "antd";
import { ArrowLeft, Pencil } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
import { DataTable, PAGINATION_5 } from "@/components/ui/data-table";

const PROJECT_TASKS_EMPTY = { emptyText: "No tasks in this project yet" };
import { EmptyState } from "@/components/ui/empty-state";
import { notify } from "@/lib/toast";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>();
  const router = useRouter();
  const projectId = Array.isArray(params.projectId)
    ? params.projectId[0]
    : params.projectId;
  const hydrated = useAppStore((s) => s.hydrated);
  const projects = useAppStore((s) => s.projects);
  const allTasks = useAppStore((s) => s.tasks);
  const allSprints = useAppStore((s) => s.sprints);
  const boards = useAppStore((s) => s.boards);
  const users = useAppStore((s) => s.users);
  const teams = useAppStore((s) => s.teams);
  const updateProject = useAppStore((s) => s.updateProject);
  const archiveProject = useAppStore((s) => s.archiveProject);
  const [editOpen, setEditOpen] = useState(false);
  const [form] = Form.useForm();

  const project = useMemo(
    () => projects.find((p) => p.id === projectId),
    [projects, projectId]
  );
  const tasks = useMemo(
    () => allTasks.filter((t) => t.projectId === projectId && !t.archived),
    [allTasks, projectId]
  );
  const sprints = useMemo(
    () => allSprints.filter((sp) => sp.projectId === projectId),
    [allSprints, projectId]
  );
  const board = useMemo(
    () => boards.find((b) => b.projectId === projectId),
    [boards, projectId]
  );
  const owner = useMemo(
    () => users.find((u) => u.id === project?.ownerId),
    [users, project?.ownerId]
  );
  const team = useMemo(
    () => teams.find((t) => t.id === project?.teamId),
    [teams, project?.teamId]
  );

  const taskColumns = useMemo(
    () => [
      {
        title: "Title",
        dataIndex: "title" as const,
        render: (title: string, row: { id: string }) => (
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
    ],
    []
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!project) {
    return (
      <EmptyState
        title="Project not found"
        description="It may have been archived or the link is invalid."
      />
    );
  }

  const progress = Number(project.progress) || 0;

  return (
    <div>
      <Button
        type="text"
        className="mb-3 px-0"
        icon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => router.push("/projects")}
      >
        Back to projects
      </Button>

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
                form.setFieldsValue({
                  name: project.name,
                  description: project.description,
                  status: project.status,
                  progress,
                  dueDate: project.dueDate,
                });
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
                router.push("/projects");
              }}
            >
              Archive
            </Button>
          </Space>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
          <p className="mt-2 font-semibold">
            {team ? (
              <Link href={`/teams/${team.id}`} className="hover:text-brand-700">
                {team.name}
              </Link>
            ) : (
              "—"
            )}
          </p>
        </div>
      </div>

      <div className="mb-6 lottae-panel p-5">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-semibold">Progress</span>
          <span>{progress}%</span>
        </div>
        <Progress percent={progress} strokeColor="#5b8a92" />
        <p className="mt-3 text-sm text-ink-500">
          {formatDate(project.startDate)} → {formatDate(project.dueDate)}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(project.tags ?? []).map((tag) => (
            <BadgePill key={tag} tone="slate">
              {tag}
            </BadgePill>
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div>
          <div className="mb-0 rounded-t-2xl border border-b-0 border-brand-100 bg-white px-5 py-4">
            <h2 className="font-display text-2xl">Tasks</h2>
          </div>
          <DataTable
            className="rounded-t-none"
            size="small"
            rowKey="id"
            pagination={PAGINATION_5}
            dataSource={tasks}
            locale={PROJECT_TASKS_EMPTY}
            columns={taskColumns}
          />
        </div>

        <div className="lottae-panel p-5">
          <h2 className="mb-4 font-display text-2xl">Sprints</h2>
          <div className="space-y-3">
            {sprints.length === 0 ? (
              <p className="text-sm text-ink-500">No sprints linked yet.</p>
            ) : (
              sprints.map((sprint) => (
                <Link
                  key={sprint.id}
                  href={`/sprints/${sprint.id}`}
                  className="block rounded-xl border border-brand-100 bg-brand-50/40 px-4 py-3 transition hover:border-brand-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{sprint.name}</p>
                    <BadgePill tone={statusTone(sprint.status)}>
                      {sprint.status}
                    </BadgePill>
                  </div>
                  <p className="mt-1 text-sm text-ink-500">{sprint.goal}</p>
                </Link>
              ))
            )}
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
              await updateProject(project.id, {
                ...values,
                progress: Number(values.progress) || 0,
              });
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
            <InputNumber min={0} max={100} className="w-full" />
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
