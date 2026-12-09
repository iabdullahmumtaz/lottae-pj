"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button, Form, Input, Modal, Popconfirm, Select, Space } from "antd";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { notify } from "@/lib/toast";
import { useAppStore } from "@/store/app-store";

const KanbanBoard = dynamic(
  () =>
    import("@/components/boards/kanban-board").then((m) => m.KanbanBoard),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 animate-pulse rounded-2xl border border-brand-100 bg-brand-50/40" />
    ),
  }
);

export default function BoardDetailPage() {
  const params = useParams<{ boardId: string }>();
  const router = useRouter();
  const boardId = Array.isArray(params.boardId)
    ? params.boardId[0]
    : params.boardId;
  const hydrated = useAppStore((s) => s.hydrated);
  const boards = useAppStore((s) => s.boards);
  const projects = useAppStore((s) => s.projects);
  const showHints = useAppStore((s) => s.settings.showBoardHints);
  const updateBoard = useAppStore((s) => s.updateBoard);
  const archiveBoard = useAppStore((s) => s.archiveBoard);
  const [editOpen, setEditOpen] = useState(false);
  const [form] = Form.useForm();

  const board = useMemo(
    () => boards.find((b) => b.id === boardId),
    [boards, boardId]
  );
  const project = useMemo(
    () => projects.find((p) => p.id === board?.projectId),
    [projects, board?.projectId]
  );
  const projectOptions = useMemo(
    () =>
      projects
        .filter((p) => p.status !== "Archived")
        .map((p) => ({ value: p.id, label: `${p.key} · ${p.name}` })),
    [projects]
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!board || board.archived) {
    return (
      <EmptyState
        title="Board not found"
        description="It may have been archived."
      />
    );
  }

  return (
    <div>
      <Button
        type="text"
        className="mb-3 px-0"
        icon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => router.push("/boards")}
      >
        Back to boards
      </Button>
      <PageHeader
        title={board.name}
        description={`${project?.name ?? "Project"} · Drag cards across columns to update status.`}
        actions={
          <Space wrap>
            {project ? (
              <Link href={`/projects/${project.id}`}>
                <Button>Project</Button>
              </Link>
            ) : null}
            <Button
              icon={<Pencil className="h-4 w-4" />}
              onClick={() => {
                form.setFieldsValue({
                  name: board.name,
                  projectId: board.projectId,
                });
                setEditOpen(true);
              }}
            >
              Edit
            </Button>
            <Popconfirm
              title="Archive this board?"
              onConfirm={async () => {
                await archiveBoard(board.id);
                notify.success("Board archived");
                router.push("/boards");
              }}
            >
              <Button danger icon={<Trash2 className="h-4 w-4" />}>
                Archive
              </Button>
            </Popconfirm>
          </Space>
        }
      />
      {showHints ? (
        <div className="mb-4 rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm text-ink-500">
          Tip: drag any card into another column. Status syncs immediately.
        </div>
      ) : null}
      <div className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
        <KanbanBoard board={board} />
      </div>

      <Modal
        title="Edit board"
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
              await updateBoard(board.id, values);
              notify.success("Board updated");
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
            name="projectId"
            label="Project"
            rules={[{ required: true }]}
          >
            <Select options={projectOptions} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Save changes
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
