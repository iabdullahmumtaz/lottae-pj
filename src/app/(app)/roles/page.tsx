"use client";

import { Button, Checkbox, Modal, Space } from "antd";
import { Pencil } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill } from "@/components/ui/badge-pill";
import { DataTable } from "@/components/ui/data-table";
import { ModuleGuard } from "@/components/layout/module-guard";
import { notify } from "@/lib/toast";
import { useAppStore } from "@/store/app-store";
import type { Role } from "@/types";

const ALL_MODULES = [
  "dashboard",
  "projects",
  "tasks",
  "subtasks",
  "boards",
  "sprints",
  "teams",
  "users",
  "reports",
  "archived",
  "settings",
  "support",
] as const;

export default function RolesPage() {
  const users = useAppStore((s) => s.users);
  const session = useAppStore((s) => s.session);
  const rolePermissions = useAppStore((s) => s.rolePermissions);
  const updateRolePermissions = useAppStore((s) => s.updateRolePermissions);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [draft, setDraft] = useState<string[]>([]);

  const canEdit = session?.role === "Admin" || session?.role === "Project Manager";

  const rows = useMemo(
    () =>
      Object.entries(rolePermissions).map(([role, modules]) => ({
        key: role,
        role: role as Role,
        modules,
        people: users.filter((u) => u.role === role).length,
      })),
    [rolePermissions, users]
  );

  return (
    <ModuleGuard module="users">
      <div>
        <PageHeader
          title="Roles & permissions"
          description="Edit which modules each role can open. Changes apply immediately in the app shell."
        />
        <DataTable
          dataSource={rows}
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
              width: 90,
            },
            {
              title: "Can access",
              dataIndex: "modules",
              render: (modules: string[]) => (
                <div className="flex flex-wrap gap-1.5 py-1">
                  {(modules.includes("*") ? ["All modules"] : modules).map(
                    (module) => (
                      <BadgePill key={module} tone="slate">
                        {module}
                      </BadgePill>
                    )
                  )}
                </div>
              ),
            },
            {
              title: "Actions",
              width: 110,
              render: (_, row) => (
                <Button
                  size="small"
                  icon={<Pencil className="h-3.5 w-3.5" />}
                  disabled={!canEdit || row.role === "Admin"}
                  onClick={() => {
                    const current = rolePermissions[row.role] ?? [];
                    setDraft(
                      current.includes("*") ? [...ALL_MODULES] : [...current]
                    );
                    setEditingRole(row.role);
                  }}
                >
                  Edit
                </Button>
              ),
            },
          ]}
        />

        <Modal
          title={editingRole ? `Edit ${editingRole} permissions` : "Edit role"}
          open={!!editingRole}
          onCancel={() => setEditingRole(null)}
          onOk={() => {
            if (!editingRole) return;
            updateRolePermissions(editingRole, draft);
            notify.success(`${editingRole} permissions updated`);
            setEditingRole(null);
          }}
          okText="Save permissions"
        >
          <p className="mb-4 text-sm text-ink-500">
            Choose modules this role can open from the sidebar.
          </p>
          <Checkbox.Group
            className="flex w-full flex-col gap-2"
            value={draft}
            onChange={(values) => setDraft(values as string[])}
            options={ALL_MODULES.map((module) => ({
              label: module,
              value: module,
            }))}
          />
          <Space className="mt-4">
            <Button size="small" onClick={() => setDraft([...ALL_MODULES])}>
              Select all
            </Button>
            <Button size="small" onClick={() => setDraft([])}>
              Clear
            </Button>
          </Space>
        </Modal>
      </div>
    </ModuleGuard>
  );
}
