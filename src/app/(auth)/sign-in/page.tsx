"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Form, Input, Select, Space } from "antd";
import { useState } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { notify } from "@/lib/toast";
import { DEMO_PASSWORD, useAppStore } from "@/store/app-store";

const demos = [
  { label: "Admin — Ayesha Khan", email: "admin@lottae.app" },
  { label: "Project Manager", email: "pm@lottae.app" },
  { label: "Developer", email: "dev@lottae.app" },
  { label: "Client", email: "client@lottae.app" },
];

export default function SignInPage() {
  const router = useRouter();
  const signIn = useAppStore((s) => s.signIn);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const onFinish = async (values: { email: string; password: string }) => {
    setLoading(true);
    setError("");
    const result = await signIn(values.email, values.password);
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      notify.error(result.message);
      return;
    }
    notify.success(result.message);
    router.push("/dashboard");
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to continue planning, boarding, and shipping."
      footer={
        <p>
          New here?{" "}
          <Link href="/sign-up" className="font-semibold text-brand-700">
            Create an account
          </Link>
        </p>
      }
    >
      <Space direction="vertical" size="middle" className="mb-4 w-full">
        <Select
          placeholder="Quick fill a demo role"
          options={demos.map((d) => ({ value: d.email, label: d.label }))}
          onChange={(email) =>
            form.setFieldsValue({ email, password: DEMO_PASSWORD })
          }
          className="w-full"
        />
        {error ? <Alert type="error" message={error} showIcon /> : null}
      </Space>

      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={onFinish}
        initialValues={{ email: "admin@lottae.app", password: DEMO_PASSWORD }}
      >
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Email is required" },
            { type: "email", message: "Enter a valid email" },
          ]}
        >
          <Input size="large" placeholder="you@company.com" autoComplete="email" />
        </Form.Item>
        <Form.Item
          label="Password"
          name="password"
          rules={[{ required: true, message: "Password is required" }]}
        >
          <Input.Password size="large" placeholder="••••••••" autoComplete="current-password" />
        </Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={loading}
        >
          Sign in
        </Button>
      </Form>
    </AuthCard>
  );
}
