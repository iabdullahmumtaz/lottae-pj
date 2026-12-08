"use client";

import { Button, Checkbox, Form, Input, Modal, Select } from "antd";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill } from "@/components/ui/badge-pill";
import { DataTable, PAGINATION_10 } from "@/components/ui/data-table";
import { notify } from "@/lib/toast";
import { useAppStore } from "@/store/app-store";

export default function SubtasksPage() {
  const subtasks = useAppStore((s) => s.subtasks);
  const tasks = useAppStore((s) => s.tasks);
  const users = useAppStore((s) => s.users);
  const toggleSubtask = useAppStore((s) => s.toggleSubtask);
  const addSubtask = useAppStore((s) => s.addSubtask);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const data = useMemo(
    () =>
      subtasks.map((st) => ({
        key: st.id,
        ...st,
        task: tasks.find((t) => t.id === st.taskId)?.title ?? "—",
        assignee: users.find((u) => u.id === st.assigneeId)?.name ?? "—"})),
    [subtasks, tasks, users]
  );

  const doneCount = subtasks.filter((s) => s.done).length;

  return (
    <div>
      <PageHeader
        title="Subtasks"
        description={`${doneCount}/${subtasks.length} completed — keep checklists moving.`}
        actions={
          <Button type="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
            Add subtask
          </Button>
        }
      />

      <div>
        <DataTable
          dataSource={data}
          rowKey="id"
          pagination={PAGINATION_10}
          columns={[
            {
              title: "Done",
              width: 80,
              render: (_, row) => (
                <Checkbox
                  checked={row.done}
                  onChange={() => toggleSubtask(row.id)}
                />
              )},
            {
              title: "Subtask",
              dataIndex: "title",
              render: (value: string, row) => (
                <span className={row.done ? "text-ink-400 line-through" : ""}>
                  {value}
                </span>
              )},
            { title: "Parent task", dataIndex: "task" },
            { title: "Assignee", dataIndex: "assignee" },
            {
              title: "State",
              render: (_, row) => (
                <BadgePill tone={row.done ? "green" : "amber"}>
                  {row.done ? "Done" : "Open"}
                </BadgePill>
              )},
          ]}
        />
      </div>

      <Modal
        title="Add subtask"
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
              await addSubtask(values.taskId, values.title, values.assigneeId);
              notify.success("Subtask added");
              setOpen(false);
              form.resetFields();
            } catch (error) {
              notify.error(
                error instanceof Error ? error.message : "Could not add subtask"
              );
            }
          }}
        >
          <Form.Item name="taskId" label="Parent task" rules={[{ required: true }]}>
            <Select
              options={tasks
                .filter((t) => !t.archived)
                .map((t) => ({ value: t.id, label: t.title }))}
            />
          </Form.Item>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="assigneeId" label="Assignee" rules={[{ required: true }]}>
            <Select options={users.map((u) => ({ value: u.id, label: u.name }))} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Add
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
