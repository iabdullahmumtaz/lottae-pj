"use client";

import Link from "next/link";
import { Button, Form, Input, Modal, Popconfirm, Select, Space } from "antd";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { notify } from "@/lib/toast";
import { useAppStore } from "@/store/app-store";

export default function BoardsPage() {
  const boards = useAppStore((s) => s.boards);
  const projects = useAppStore((s) => s.projects);
  const addBoard = useAppStore((s) => s.addBoard);
  const updateBoard = useAppStore((s) => s.updateBoard);
  const archiveBoard = useAppStore((s) => s.archiveBoard);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();

  const liveBoards = useMemo(
    () => boards.filter((b) => !b.archived),
    [boards]
  );
  const projectOptions = useMemo(
    () =>
      projects
        .filter((p) => p.status !== "Archived")
        .map((p) => ({ value: p.id, label: `${p.key} · ${p.name}` })),
    [projects]
  );

  return (
    <div>
      <PageHeader
        title="Boards"
        description="Create, edit, and open Kanban boards linked to projects."
        actions={
          <Button
            type="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditingId(null);
              form.resetFields();
              setOpen(true);
            }}
          >
            New board
          </Button>
        }
      />

      {liveBoards.length === 0 ? (
        <EmptyState
          title="No boards yet"
          description="Create a board for any active project."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {liveBoards.map((board) => {
            const project = projects.find((p) => p.id === board.projectId);
            return (
              <div key={board.id} className="lottae-panel p-5">
                <Link href={`/boards/${board.id}`} className="block">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">
                    {project?.key ?? "PROJ"}
                  </p>
                  <h2 className="mt-2 font-display text-2xl text-ink-900">
                    {board.name}
                  </h2>
                  <p className="mt-2 text-sm text-ink-500">
                    {board.columns.length} columns · {project?.name ?? "—"}
                  </p>
                </Link>
                <Space className="mt-4" wrap>
                  <Button
                    size="small"
                    icon={<Pencil className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setEditingId(board.id);
                      form.setFieldsValue({
                        name: board.name,
                        projectId: board.projectId,
                      });
                      setOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Popconfirm
                    title="Archive this board?"
                    onConfirm={async () => {
                      await archiveBoard(board.id);
                      notify.success("Board archived");
                    }}
                  >
                    <Button size="small" danger icon={<Trash2 className="h-3.5 w-3.5" />}>
                      Archive
                    </Button>
                  </Popconfirm>
                </Space>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        title={editingId ? "Edit board" : "New board"}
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
              if (editingId) {
                await updateBoard(editingId, values);
                notify.success("Board updated");
              } else {
                await addBoard(values);
                notify.success("Board created");
              }
              setOpen(false);
              form.resetFields();
            } catch (error) {
              notify.error(
                error instanceof Error ? error.message : "Could not save board"
              );
            }
          }}
        >
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="Delivery board" />
          </Form.Item>
          <Form.Item
            name="projectId"
            label="Project"
            rules={[{ required: true }]}
          >
            <Select options={projectOptions} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            {editingId ? "Save changes" : "Create board"}
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
