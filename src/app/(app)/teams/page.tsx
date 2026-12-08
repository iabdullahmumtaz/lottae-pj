"use client";

import Link from "next/link";
import {
  Avatar,
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Progress,
  Select,
  Space,
} from "antd";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { notify } from "@/lib/toast";
import { useAppStore } from "@/store/app-store";

const COLOR_OPTIONS = [
  { value: "#5b8a92", label: "Mist" },
  { value: "#6b7c8a", label: "Slate" },
  { value: "#6f8f7a", label: "Sage" },
  { value: "#a8895c", label: "Sand" },
  { value: "#c45c5c", label: "Rose" },
];

export default function TeamsPage() {
  const teams = useAppStore((s) => s.teams);
  const users = useAppStore((s) => s.users);
  const projects = useAppStore((s) => s.projects);
  const addTeam = useAppStore((s) => s.addTeam);
  const updateTeam = useAppStore((s) => s.updateTeam);
  const archiveTeam = useAppStore((s) => s.archiveTeam);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();

  const liveTeams = useMemo(() => teams.filter((t) => !t.archived), [teams]);
  const userOptions = useMemo(
    () => users.filter((u) => u.active).map((u) => ({ value: u.id, label: u.name })),
    [users]
  );

  return (
    <div>
      <PageHeader
        title="Teams"
        description="Create, edit, open, and archive delivery teams."
        actions={
          <Button
            type="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditingId(null);
              form.resetFields();
              form.setFieldsValue({ color: "#5b8a92", memberIds: [] });
              setOpen(true);
            }}
          >
            New team
          </Button>
        }
      />

      {liveTeams.length === 0 ? (
        <EmptyState title="No teams yet" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {liveTeams.map((team) => {
            const members = users.filter((u) => team.memberIds.includes(u.id));
            const lead = users.find((u) => u.id === team.leadId);
            const teamProjects = projects.filter((p) => p.teamId === team.id);
            const avg =
              teamProjects.length === 0
                ? 0
                : Math.round(
                    teamProjects.reduce(
                      (sum, p) => sum + (Number(p.progress) || 0),
                      0
                    ) / teamProjects.length
                  );

            return (
              <div key={team.id} className="lottae-panel p-5">
                <Link href={`/teams/${team.id}`} className="block">
                  <div
                    className="mb-4 h-1.5 w-16 rounded-full"
                    style={{ backgroundColor: team.color }}
                  />
                  <h2 className="font-display text-2xl text-ink-900">
                    {team.name}
                  </h2>
                  <p className="mt-2 text-sm text-ink-500">{team.description}</p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                    Lead · {lead?.name ?? "—"}
                  </p>
                  <div className="mt-3 flex -space-x-2">
                    {members.map((member) => (
                      <Avatar
                        key={member.id}
                        style={{ backgroundColor: team.color }}
                        size="small"
                      >
                        {member.avatar}
                      </Avatar>
                    ))}
                  </div>
                  <div className="mt-5">
                    <div className="mb-1 flex justify-between text-xs text-ink-500">
                      <span>{teamProjects.length} projects</span>
                      <span>{avg}% avg</span>
                    </div>
                    <Progress
                      percent={avg}
                      showInfo={false}
                      strokeColor={team.color}
                    />
                  </div>
                </Link>
                <Space className="mt-4" wrap>
                  <Button
                    size="small"
                    icon={<Pencil className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setEditingId(team.id);
                      form.setFieldsValue({
                        name: team.name,
                        description: team.description,
                        leadId: team.leadId,
                        memberIds: team.memberIds,
                        color: team.color,
                      });
                      setOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Popconfirm
                    title="Archive this team?"
                    onConfirm={async () => {
                      await archiveTeam(team.id);
                      notify.success("Team archived");
                    }}
                  >
                    <Button
                      size="small"
                      danger
                      icon={<Trash2 className="h-3.5 w-3.5" />}
                    >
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
        title={editingId ? "Edit team" : "New team"}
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
                await updateTeam(editingId, values);
                notify.success("Team updated");
              } else {
                await addTeam(values);
                notify.success("Team created");
              }
              setOpen(false);
              form.resetFields();
            } catch (error) {
              notify.error(
                error instanceof Error ? error.message : "Could not save team"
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
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="leadId" label="Lead" rules={[{ required: true }]}>
            <Select options={userOptions} />
          </Form.Item>
          <Form.Item name="memberIds" label="Members" rules={[{ required: true }]}>
            <Select mode="multiple" options={userOptions} />
          </Form.Item>
          <Form.Item name="color" label="Color" rules={[{ required: true }]}>
            <Select options={COLOR_OPTIONS} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            {editingId ? "Save changes" : "Create team"}
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
