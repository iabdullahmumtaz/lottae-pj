"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Checkbox,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
} from "antd";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, priorityTone, statusTone } from "@/components/ui/badge-pill";
import { EmptyState } from "@/components/ui/empty-state";
import { notify } from "@/lib/toast";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

const STATUS_OPTIONS = [
  "Backlog",
  "Todo",
  "In Progress",
  "In Review",
  "Done",
  "Blocked",
].map((s) => ({ value: s, label: s }));

const PRIORITY_OPTIONS = ["Low", "Medium", "High", "Critical"].map((p) => ({
  value: p,
  label: p,
}));

export default function TaskDetailPage() {
  const params = useParams<{ taskId: string }>();
  const router = useRouter();
  const taskId = Array.isArray(params.taskId) ? params.taskId[0] : params.taskId;
  const hydrated = useAppStore((s) => s.hydrated);
  const tasks = useAppStore((s) => s.tasks);
  const projects = useAppStore((s) => s.projects);
  const users = useAppStore((s) => s.users);
  const allSubtasks = useAppStore((s) => s.subtasks);
  const boards = useAppStore((s) => s.boards);
  const updateTask = useAppStore((s) => s.updateTask);
  const archiveTask = useAppStore((s) => s.archiveTask);
  const toggleSubtask = useAppStore((s) => s.toggleSubtask);
  const addSubtask = useAppStore((s) => s.addSubtask);
  const [editOpen, setEditOpen] = useState(false);
  const [subOpen, setSubOpen] = useState(false);
  const [form] = Form.useForm();
  const [subForm] = Form.useForm();

  const task = useMemo(
    () => tasks.find((t) => t.id === taskId),
    [tasks, taskId]
  );
  const subtasks = useMemo(
    () => allSubtasks.filter((st) => st.taskId === taskId),
    [allSubtasks, taskId]
  );
  const project = useMemo(
    () => projects.find((p) => p.id === task?.projectId),
    [projects, task?.projectId]
  );
  const board = useMemo(
    () => boards.find((b) => b.projectId === task?.projectId && !b.archived),
    [boards, task?.projectId]
  );
  const assignee = useMemo(
    () => users.find((u) => u.id === task?.assigneeId),
    [users, task?.assigneeId]
  );
  const userOptions = useMemo(
    () => users.map((u) => ({ value: u.id, label: u.name })),
    [users]
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!task) {
    return (
      <EmptyState
        title="Task not found"
        description="It may have been archived or removed."
      />
    );
  }

  return (
    <div>
      <Button
        type="text"
        className="mb-3 px-0"
        icon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => router.push("/tasks")}
      >
        Back to tasks
      </Button>

      <PageHeader
        title={task.title}
        description={task.description}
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
                form.setFieldsValue(task);
                setEditOpen(true);
              }}
            >
              Edit
            </Button>
            <Popconfirm
              title="Archive this task?"
              onConfirm={async () => {
                await archiveTask(task.id);
                notify.success("Task archived");
                router.push("/tasks");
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
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">Status</p>
          <div className="mt-2">
            <BadgePill tone={statusTone(task.status)}>{task.status}</BadgePill>
          </div>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">Priority</p>
          <div className="mt-2">
            <BadgePill tone={priorityTone(task.priority)}>{task.priority}</BadgePill>
          </div>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">Assignee</p>
          <p className="mt-2 font-semibold">{assignee?.name ?? "—"}</p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">Due</p>
          <p className="mt-2 font-semibold">{formatDate(task.dueDate)}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="lottae-panel p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl">Subtasks</h2>
            <Button size="small" onClick={() => setSubOpen(true)}>
              Add subtask
            </Button>
          </div>
          <div className="space-y-3">
            {subtasks.length === 0 ? (
              <p className="text-sm text-ink-500">No subtasks yet.</p>
            ) : (
              subtasks.map((st) => (
                <label
                  key={st.id}
                  className="flex items-center gap-3 rounded-xl border border-brand-50 bg-brand-50/30 px-3 py-2"
                >
                  <Checkbox
                    checked={st.done}
                    onChange={() => void toggleSubtask(st.id)}
                  />
                  <span className={st.done ? "text-ink-400 line-through" : ""}>
                    {st.title}
                  </span>
                </label>
              ))
            )}
          </div>
        </div>

        <div className="lottae-panel p-5">
          <h2 className="mb-4 font-display text-2xl">Details</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">Project</dt>
              <dd>
                {project ? (
                  <Link
                    href={`/projects/${project.id}`}
                    className="font-semibold text-brand-700"
                  >
                    {project.name}
                  </Link>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">Labels</dt>
              <dd className="flex flex-wrap justify-end gap-1">
                {(task.labels ?? []).map((label) => (
                  <BadgePill key={label} tone="slate">
                    {label}
                  </BadgePill>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <Modal
        title="Edit task"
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
              await updateTask(task.id, values);
              notify.success("Task updated");
              setEditOpen(false);
            } catch (error) {
              notify.error(
                error instanceof Error ? error.message : "Update failed"
              );
            }
          }}
        >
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
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select options={STATUS_OPTIONS} />
          </Form.Item>
          <Form.Item name="priority" label="Priority" rules={[{ required: true }]}>
            <Select options={PRIORITY_OPTIONS} />
          </Form.Item>
          <Form.Item
            name="assigneeId"
            label="Assignee"
            rules={[{ required: true }]}
          >
            <Select options={userOptions} />
          </Form.Item>
          <Form.Item name="dueDate" label="Due date" rules={[{ required: true }]}>
            <Input type="date" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Save changes
          </Button>
        </Form>
      </Modal>

      <Modal
        title="Add subtask"
        open={subOpen}
        onCancel={() => setSubOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={subForm}
          layout="vertical"
          className="mt-4"
          initialValues={{ assigneeId: task.assigneeId }}
          onFinish={async (values) => {
            await addSubtask(task.id, values.title, values.assigneeId);
            notify.success("Subtask added");
            setSubOpen(false);
            subForm.resetFields();
          }}
        >
          <Form.Item name="title" label="Title" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="assigneeId"
            label="Assignee"
            rules={[{ required: true }]}
          >
            <Select options={userOptions} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Add
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
