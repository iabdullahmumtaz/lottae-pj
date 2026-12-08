"use client";

import { Table } from "antd";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill } from "@/components/ui/badge-pill";
import { rolePermissions } from "@/data/seed";
import { useAppStore } from "@/store/app-store";

export default function RolesPage() {
  const users = useAppStore((s) => s.users);

  const rows = Object.entries(rolePermissions).map(([role, modules]) => ({
    key: role,
    role,
    modules: modules.includes("*") ? ["All modules"] : modules,
    people: users.filter((u) => u.role === role).length,
  }));

  return (
    <div>
      <PageHeader
        title="Roles & permissions"
        description="Same idea as Jira permissions — the app checks role before opening a module."
      />
      <div className="lottae-panel overflow-hidden">
        <Table
          dataSource={rows}
          pagination={false}
          columns={[
            {
              title: "Role",
              dataIndex: "role",
              render: (value: string) => (
                <span className="font-semibold">{value}</span>
              ),
            },
            {
              title: "People",
              dataIndex: "people",
              width: 100,
            },
            {
              title: "Can access",
              dataIndex: "modules",
              render: (modules: string[]) => (
                <div className="flex flex-wrap gap-1.5 py-1">
                  {modules.map((module) => (
                    <BadgePill key={module} tone="teal">
                      {module}
                    </BadgePill>
                  ))}
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
