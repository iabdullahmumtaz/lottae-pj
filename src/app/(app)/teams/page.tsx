"use client";

import Link from "next/link";
import { Avatar, Progress } from "antd";
import { PageHeader } from "@/components/ui/page-header";
import { useAppStore } from "@/store/app-store";

export default function TeamsPage() {
  const teams = useAppStore((s) => s.teams);
  const users = useAppStore((s) => s.users);
  const projects = useAppStore((s) => s.projects);

  return (
    <div>
      <PageHeader
        title="Teams"
        description="Open a team to see members, ownership, and linked projects."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {teams.map((team) => {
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
            <Link
              key={team.id}
              href={`/teams/${team.id}`}
              className="lottae-panel block p-5 transition hover:-translate-y-0.5 hover:border-brand-300"
            >
              <div
                className="mb-4 h-1.5 w-16 rounded-full"
                style={{ backgroundColor: team.color }}
              />
              <h2 className="font-display text-2xl text-ink-900">{team.name}</h2>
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
          );
        })}
      </div>
    </div>
  );
}
