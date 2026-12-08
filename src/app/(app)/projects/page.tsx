"use client";

import Link from "next/link";
import { Button, Form, Input, Modal, Progress, Select, Table } from "antd";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, statusTone } from "@/components/ui/badge-pill";
import { notify } from "@/lib/toast";
import { formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export default function ProjectsPage() {
  const projects = useAppStore((s) => s.projects);
  const users = useAppStore((s) => s.users);
  const teams = useAppStore((s) => s.teams);
  const addProject = useAppStore((s) => s.addProject);
  const archiveProject = useAppStore((s) => s.archiveProject);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const data = useMemo(
    () =>
      projects
        .filter((p) => p.status !== "Archived")
        .map((project) => {
          const { key: projectKey, ...rest } = project;
          return {
            ...rest,
            key: project.id,
            projectKey,
            owner: users.find((u) => u.id === project.ownerId)?.name ?? "—",
            team: teams.find((t) => t.id === project.teamId)?.name ?? "—"};
        }),
    [projects, users, teams]
  );

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Company initiatives with owners, teams, and delivery progress."
        actions={
          <Button type="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
            New project
          </Button>
        }
      />

      <div className="lottae-panel overflow-hidden">
        <Table
          dataSource={data}
          pagination={{ pageSize: 8 }}
          columns={[
            {
              title: "Project",
              render: (_, row) => (
                <div>
                  <Link
                    href={`/projects/${row.id}`}
                    className="font-semibold text-ink-900 hover:text-brand-700"
                  >
                    {row.name}
                  </Link>
                    <p className="text-xs text-ink-500">{row.projectKey}</p>
                </div>
              )},
            {
              title: "Status",
              dataIndex: "status",
              render: (value: string) => (
                <BadgePill tone={statusTone(value)}>{value}</BadgePill>
              )},
            {
              title: "Progress",
              dataIndex: "progress",
              render: (value: number) => (
                <Progress percent={value} size="small" strokeColor="#157f90" />
              )},
            { title: "Owner", dataIndex: "owner" },
            { title: "Team", dataIndex: "team" },
            {
              title: "Due",
              dataIndex: "dueDate",
              render: (value: string) => formatDate(value)},
            {
              title: "",
              width: 110,
              render: (_, row) => (
                <Button size="small" onClick={() => archiveProject(row.id)}>
                  Archive
                </Button>
              )},
          ]}
        />
      </div>

      <Modal
        title="Create project"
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
              await addProject(values);
              notify.success("Project created");
              setOpen(false);
              form.resetFields();
            } catch (error) {
              notify.error(
                error instanceof Error ? error.message : "Could not create project"
              );
            }
          }}
        >
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="key" label="Key" rules={[{ required: true }]}>
            <Input placeholder="ATL" />
          </Form.Item>
          <Form.Item name="description" label="Description" rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="ownerId" label="Owner" rules={[{ required: true }]}>
            <Select
              options={users.map((u) => ({ value: u.id, label: u.name }))}
            />
          </Form.Item>
          <Form.Item name="teamId" label="Team" rules={[{ required: true }]}>
            <Select
              options={teams.map((t) => ({ value: t.id, label: t.name }))}
            />
          </Form.Item>
          <Form.Item name="startDate" label="Start" rules={[{ required: true }]}>
            <Input type="date" />
          </Form.Item>
          <Form.Item name="dueDate" label="Due" rules={[{ required: true }]}>
            <Input type="date" />
          </Form.Item>
          <Form.Item name="tags" label="Tags" initialValue={["new"]}>
            <Select mode="tags" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Create
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
