"use client";

import { Button, Form, Input, Select, Switch, message } from "antd";
import { ModuleGuard } from "@/components/layout/module-guard";
import { PageHeader } from "@/components/ui/page-header";
import { useAppStore } from "@/store/app-store";

export default function SettingsPage() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const [form] = Form.useForm();

  return (
    <ModuleGuard module="settings">
    <div>
      <PageHeader
        title="Settings"
        description="Company preferences for the lean demo workspace."
      />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="lottae-panel p-6">
          <Form
            form={form}
            layout="vertical"
            initialValues={settings}
            onFinish={(values) => {
              updateSettings(values);
              message.success("Settings saved");
            }}
          >
            <Form.Item
              name="companyName"
              label="Company name"
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
            <Form.Item name="timezone" label="Timezone" rules={[{ required: true }]}>
              <Select
                options={[
                  "Asia/Karachi",
                  "UTC",
                  "America/New_York",
                  "Europe/London",
                ].map((tz) => ({ value: tz, label: tz }))}
              />
            </Form.Item>
            <Form.Item name="weekStartsOn" label="Week starts on">
              <Select
                options={[
                  { value: "Monday", label: "Monday" },
                  { value: "Sunday", label: "Sunday" },
                ]}
              />
            </Form.Item>
            <Form.Item
              name="notifications"
              label="Email notifications"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
            <Form.Item
              name="compactMode"
              label="Compact tables"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
            <Button type="primary" htmlType="submit">
              Save settings
            </Button>
          </Form>
        </div>

        <div className="lottae-panel bg-gradient-to-br from-ink-900 to-brand-900 p-6 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-200">
            Demo controls
          </p>
          <h2 className="mt-3 font-display text-3xl">Reset seed data</h2>
          <p className="mt-3 text-sm text-white/75">
            Restores Acme Inc. users, projects, boards, sprints, and tickets to
            the original assignment dataset.
          </p>
          <Button
            className="mt-6"
            onClick={() => {
              resetDemo();
              form.setFieldsValue(useAppStore.getState().settings);
              message.success("Demo data reset");
            }}
          >
            Reset demo
          </Button>
        </div>
      </div>
    </div>
    </ModuleGuard>
  );
}
