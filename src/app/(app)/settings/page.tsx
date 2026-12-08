"use client";

import { Button, Form, Input, Select, Switch } from "antd";
import { ModuleGuard } from "@/components/layout/module-guard";
import { PageHeader } from "@/components/ui/page-header";
import { notify } from "@/lib/toast";
import { themePresets } from "@/lib/theme";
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
          description="Company preferences, theme colors, and workspace display options."
        />

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="lottae-panel p-6">
            <Form
              form={form}
              layout="vertical"
              initialValues={settings}
              key={`${settings.companyName}-${settings.themePreset}`}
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
              <h2 className="mb-4 font-display text-2xl">Company</h2>
              <Form.Item
                name="companyName"
                label="Company name"
                rules={[{ required: true }]}
              >
                <Input />
              </Form.Item>
              <div className="grid gap-4 md:grid-cols-2">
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
              </div>

              <h2 className="mb-4 mt-2 font-display text-2xl">Theme & display</h2>
              <Form.Item
                name="themePreset"
                label="Theme color"
                rules={[{ required: true }]}
              >
                <Select
                  options={themePresets.map((preset) => ({
                    value: preset.id,
                    label: preset.label,
                  }))}
                />
              </Form.Item>

              <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                {themePresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="rounded-2xl border border-brand-100 bg-white p-3 text-left transition hover:border-brand-300"
                    onClick={() => form.setFieldValue("themePreset", preset.id)}
                  >
                    <span
                      className="mb-3 block h-8 w-full rounded-lg"
                      style={{ backgroundColor: preset.primary }}
                    />
                    <span className="text-xs font-semibold text-ink-700">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>

              <Form.Item name="theme" label="Mode">
                <Select
                  options={[
                    { value: "light", label: "Light" },
                    { value: "dark", label: "Dark (preview label)" },
                  ]}
                />
              </Form.Item>

              <div className="grid gap-2 md:grid-cols-2">
                <Form.Item
                  name="notifications"
                  label="Toast notifications"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>
                <Form.Item
                  name="compactMode"
                  label="Compact UI"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>
                <Form.Item
                  name="denseTables"
                  label="Dense tables"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>
                <Form.Item
                  name="showBoardHints"
                  label="Board drag hints"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>
              </div>

              <Button type="primary" htmlType="submit">
                Save settings
              </Button>
            </Form>
          </div>

          <div className="space-y-4">
            <div className="lottae-panel p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                Live preview
              </p>
              <h2 className="mt-2 font-display text-2xl">Calm workspace look</h2>
              <p className="mt-2 text-sm text-ink-500">
                Soft neutrals with a restrained primary accent. Pick a preset and
                save to apply across Ant Design controls and highlights.
              </p>
              <div className="mt-5 flex gap-2">
                <Button type="primary">Primary</Button>
                <Button>Secondary</Button>
              </div>
            </div>

            <div className="lottae-panel bg-ink-900 p-6 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
                Workspace sync
              </p>
              <h2 className="mt-3 font-display text-3xl">Reload live data</h2>
              <p className="mt-3 text-sm text-white/70">
                Pull the latest users, projects, boards, and tickets from
                Supabase.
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
      </div>
    </ModuleGuard>
  );
}
