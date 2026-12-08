"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Form, Input, Select } from "antd";
import { useState } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { notify } from "@/lib/toast";
import { useAppStore } from "@/store/app-store";
import type { Role } from "@/types";

const roles: Role[] = [
  "Developer",
  "QA Engineer",
  "Team Lead",
  "Scrum Master",
  "Project Manager",
  "Client",
];

export default function SignUpPage() {
  const router = useRouter();
  const signUp = useAppStore((s) => s.signUp);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <AuthCard
      title="Create your space"
      subtitle="Join Acme Inc. with a role that fits your flow."
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-semibold text-brand-700">
            Sign in
          </Link>
        </p>
      }
    >
      {error ? (
        <Alert className="mb-4" type="error" message={error} showIcon />
      ) : null}
      <Form
        layout="vertical"
        requiredMark={false}
        onFinish={async (values) => {
          setLoading(true);
          setError("");
          const result = await signUp(values);
          setLoading(false);
          if (!result.ok) {
            setError(result.message);
            notify.error(result.message);
            return;
          }
          notify.success(result.message);
          router.push("/dashboard");
        }}
        initialValues={{ role: "Developer" }}
      >
        <Form.Item
          label="Full name"
          name="name"
          rules={[{ required: true, message: "Name is required" }]}
        >
          <Input size="large" placeholder="Your name" />
        </Form.Item>
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Email is required" },
            { type: "email", message: "Enter a valid email" },
          ]}
        >
          <Input size="large" placeholder="you@company.com" />
        </Form.Item>
        <Form.Item
          label="Password"
          name="password"
          rules={[
            { required: true, message: "Password is required" },
            { min: 6, message: "At least 6 characters" },
          ]}
        >
          <Input.Password size="large" placeholder="Create a password" />
        </Form.Item>
        <Form.Item label="Role" name="role" rules={[{ required: true }]}>
          <Select
            size="large"
            options={roles.map((role) => ({ value: role, label: role }))}
          />
        </Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={loading}
        >
          Create account
        </Button>
      </Form>
    </AuthCard>
  );
}
