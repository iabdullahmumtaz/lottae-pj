"use client";

import { Button, Form, Input, Select, Switch } from "antd";
import { ModuleGuard } from "@/components/layout/module-guard";
import { PageHeader } from "@/components/ui/page-header";
import { notify } from "@/lib/toast";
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
              key={settings.companyName}
              onFinish={async (values) => {
                try {
                  await updateSettings(values);
                  notify.success("Settings saved");
                } catch (error) {
                  notify.error(
                    error instanceof Error
                      ? error.message
                      : "Could not save settings"
                  );
                }
              }}
            >
              <Form.Item
                name="companyName"
                label="Company name"
                rules={[{ required: true }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="timezone"
                label="Timezone"
                rules={[{ required: true }]}
              >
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
              Workspace sync
            </p>
            <h2 className="mt-3 font-display text-3xl">Reload live data</h2>
            <p className="mt-3 text-sm text-white/75">
              Pull the latest users, projects, boards, and tickets from your
              Supabase database.
            </p>
            <Button
              className="mt-6"
              onClick={async () => {
                try {
                  await resetDemo();
                  form.setFieldsValue(useAppStore.getState().settings);
                  notify.success("Workspace data refreshed");
                } catch (error) {
                  notify.error(
                    error instanceof Error
                      ? error.message
                      : "Could not refresh data"
                  );
                }
              }}
            >
              Refresh data
            </Button>
          </div>
        </div>
      </div>
    </ModuleGuard>
  );
}
