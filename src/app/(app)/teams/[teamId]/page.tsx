"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Avatar, Button, Progress, Table } from "antd";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill, statusTone } from "@/components/ui/badge-pill";
import { EmptyState } from "@/components/ui/empty-state";
import { useAppStore } from "@/store/app-store";

export default function TeamDetailPage() {
  const params = useParams<{ teamId: string }>();
  const router = useRouter();
  const teamId = Array.isArray(params.teamId) ? params.teamId[0] : params.teamId;
  const hydrated = useAppStore((s) => s.hydrated);
  const team = useAppStore((s) => s.teams.find((t) => t.id === teamId));
  const users = useAppStore((s) => s.users);
  const projects = useAppStore((s) =>
    s.projects.filter((p) => p.teamId === teamId)
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!team) {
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
          <div
            className="h-3 w-16 rounded-full"
            style={{ backgroundColor: team.color }}
          />
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-3">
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
                className="flex items-center justify-between rounded-xl border border-brand-50 px-3 py-2"
              >
                <div className="flex items-center gap-3">
                  <Avatar style={{ backgroundColor: team.color }} size="small">
                    {member.avatar}
                  </Avatar>
                  <div>
                    <p className="font-semibold">{member.name}</p>
                    <p className="text-xs text-ink-500">{member.email}</p>
                  </div>
                </div>
                <BadgePill tone="slate">{member.role}</BadgePill>
              </div>
            ))}
          </div>
        </div>

        <div className="lottae-panel overflow-hidden p-0">
          <div className="border-b border-brand-50 px-5 py-4">
            <h2 className="font-display text-2xl">Projects</h2>
          </div>
          <Table
            size="small"
            pagination={false}
            dataSource={projects.map((p) => ({ ...p, rowKey: p.id, key: p.id }))}
            locale={{ emptyText: "No projects for this team" }}
            columns={[
              {
                title: "Project",
                dataIndex: "name",
                render: (name: string, row) => (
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
                dataIndex: "status",
                render: (v: string) => (
                  <BadgePill tone={statusTone(v)}>{v}</BadgePill>
                ),
              },
              {
                title: "Progress",
                dataIndex: "progress",
                render: (v: number) => (
                  <Progress percent={Number(v) || 0} size="small" />
                ),
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
