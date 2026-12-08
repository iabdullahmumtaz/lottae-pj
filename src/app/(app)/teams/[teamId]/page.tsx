"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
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
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, statusTone } from "@/components/ui/badge-pill";
import { DataTable } from "@/components/ui/data-table";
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

const PROJECTS_EMPTY = { emptyText: "No projects for this team" };

export default function TeamDetailPage() {
  const params = useParams<{ teamId: string }>();
  const router = useRouter();
  const teamId = Array.isArray(params.teamId) ? params.teamId[0] : params.teamId;
  const hydrated = useAppStore((s) => s.hydrated);
  const teams = useAppStore((s) => s.teams);
  const users = useAppStore((s) => s.users);
  const allProjects = useAppStore((s) => s.projects);
  const updateTeam = useAppStore((s) => s.updateTeam);
  const archiveTeam = useAppStore((s) => s.archiveTeam);
  const [editOpen, setEditOpen] = useState(false);
  const [form] = Form.useForm();

  const team = useMemo(
    () => teams.find((t) => t.id === teamId),
    [teams, teamId]
  );
  const projects = useMemo(
    () => allProjects.filter((p) => p.teamId === teamId),
    [allProjects, teamId]
  );
  const userOptions = useMemo(
    () => users.filter((u) => u.active).map((u) => ({ value: u.id, label: u.name })),
    [users]
  );
  const projectColumns = useMemo(
    () => [
      {
        title: "Project",
        dataIndex: "name" as const,
        render: (name: string, row: { id: string }) => (
          <Link
            href={`/projects/${row.id}`}
            className="font-medium hover:text-brand-700"
          >
            {name}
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
        title: "Progress",
        dataIndex: "progress" as const,
        render: (v: number) => (
          <Progress percent={Number(v) || 0} size="small" />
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

  if (!team || team.archived) {
    return <EmptyState title="Team not found" />;
  }

  const members = users.filter((u) => team.memberIds.includes(u.id));
  const lead = users.find((u) => u.id === team.leadId);
  const avg =
    projects.length === 0
      ? 0
      : Math.round(
          projects.reduce((sum, p) => sum + (Number(p.progress) || 0), 0) /
            projects.length
        );

  return (
    <div>
      <Button
        type="text"
        className="mb-3 px-0"
        icon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => router.push("/teams")}
      >
        Back to teams
      </Button>
      <PageHeader
        title={team.name}
        description={team.description}
        actions={
          <Space wrap>
            <div
              className="h-3 w-16 rounded-full"
              style={{ backgroundColor: team.color }}
            />
            <Button
              icon={<Pencil className="h-4 w-4" />}
              onClick={() => {
                form.setFieldsValue({
                  name: team.name,
                  description: team.description,
                  leadId: team.leadId,
                  memberIds: team.memberIds,
                  color: team.color,
                });
                setEditOpen(true);
              }}
            >
              Edit
            </Button>
            <Popconfirm
              title="Archive this team?"
              onConfirm={async () => {
                await archiveTeam(team.id);
                notify.success("Team archived");
                router.push("/teams");
              }}
            >
              <Button danger icon={<Trash2 className="h-4 w-4" />}>
                Archive
              </Button>
            </Popconfirm>
          </Space>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">Lead</p>
          <p className="mt-2 font-semibold">{lead?.name ?? "—"}</p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Members
          </p>
          <p className="mt-2 font-semibold">{members.length}</p>
        </div>
        <div className="lottae-panel p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
            Avg progress
          </p>
          <div className="mt-2">
            <Progress percent={avg} size="small" strokeColor={team.color} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="lottae-panel p-5">
          <h2 className="mb-4 font-display text-2xl">Members</h2>
          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-brand-50 px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar style={{ backgroundColor: team.color }} size="small">
                    {member.avatar}
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{member.name}</p>
                    <p className="truncate text-xs text-ink-500">{member.email}</p>
                  </div>
                </div>
                <BadgePill tone="slate">{member.role}</BadgePill>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="rounded-t-2xl border border-b-0 border-brand-100 bg-white px-5 py-4">
            <h2 className="font-display text-2xl">Projects</h2>
          </div>
          <DataTable
            className="rounded-t-none"
            size="small"
            pagination={false}
            rowKey="id"
            dataSource={projects}
            locale={PROJECTS_EMPTY}
            columns={projectColumns}
          />
        </div>
      </div>

      <Modal
        title="Edit team"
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
              await updateTeam(team.id, values);
              notify.success("Team updated");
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
            Save changes
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
