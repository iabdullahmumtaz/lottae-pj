"use client";

import { Button, Form, Input, Modal, Select, Switch } from "antd";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { ModuleGuard } from "@/components/layout/module-guard";
import { PageHeader } from "@/components/ui/page-header";
import { BadgePill } from "@/components/ui/badge-pill";
import { DataTable, PAGINATION_8 } from "@/components/ui/data-table";
import { canAccess } from "@/lib/permissions";
import { notify } from "@/lib/toast";
import { useAppStore } from "@/store/app-store";
import type { Role } from "@/types";

const roles: Role[] = [
  "Admin",
  "Project Manager",
  "Scrum Master",
  "Team Lead",
  "QA Engineer",
  "Developer",
  "Client",
];

export default function UsersPage() {
  const users = useAppStore((s) => s.users);
  const session = useAppStore((s) => s.session);
  const addUser = useAppStore((s) => s.addUser);
  const updateUserRole = useAppStore((s) => s.updateUserRole);
  const toggleUserActive = useAppStore((s) => s.toggleUserActive);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const canManage = canAccess(session?.role, "users") || session?.role === "Admin";

  const data = useMemo(
    () =>
      users.map((user) => ({
        key: user.id,
        ...user})),
    [users]
  );

  return (
    <ModuleGuard module="users">
    <div>
      <PageHeader
        title="Users"
        description="Company members with roles that gate what they can open."
        actions={
          canManage ? (
            <Button type="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
              Invite user
            </Button>
          ) : null
        }
      />

      <div>
        <DataTable
          dataSource={data}
          rowKey="id"
          pagination={PAGINATION_8}
          columns={[
            {
              title: "User",
              render: (_, row) => (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                    {row.avatar}
                  </div>
                  <div>
                    <p className="font-semibold">{row.name}</p>
                    <p className="text-xs text-ink-500">{row.email}</p>
                  </div>
                </div>
              )},
            {
              title: "Role",
              dataIndex: "role",
              render: (value: Role, row) =>
                canManage ? (
                  <Select
                    size="small"
                    value={value}
                    style={{ minWidth: 160 }}
                    options={roles.map((role) => ({ value: role, label: role }))}
                    onChange={(role) => updateUserRole(row.id, role)}
                  />
                ) : (
                  <BadgePill>{value}</BadgePill>
                )},
            {
              title: "Active",
              render: (_, row) => (
                <Switch
                  checked={row.active}
                  disabled={!canManage || row.id === session?.id}
                  onChange={() => toggleUserActive(row.id)}
                />
              )},
          ]}
        />
      </div>

      <Modal
        title="Invite user"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          className="mt-4"
          initialValues={{ role: "Developer", password: "demo1234" }}
          onFinish={async (values) => {
            try {
              await addUser(values);
              notify.success("User invited");
              setOpen(false);
              form.resetFields();
            } catch (error) {
              notify.error(
                error instanceof Error ? error.message : "Could not invite user"
              );
            }
          }}
        >
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, type: "email" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="password" label="Temp password" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="role" label="Role" rules={[{ required: true }]}>
            <Select options={roles.map((role) => ({ value: role, label: role }))} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Invite
          </Button>
        </Form>
      </Modal>
    </div>
    </ModuleGuard>
  );
}
