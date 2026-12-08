"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App as AntApp, ConfigProvider } from "antd";
import NextTopLoader from "nextjs-toploader";
import { useEffect } from "react";
import { Toaster } from "sonner";
import { useAppStore } from "@/store/app-store";

const theme = {
  token: {
    colorPrimary: "#157f90",
    colorInfo: "#1aa3b3",
    colorSuccess: "#0f766e",
    colorWarning: "#d97706",
    colorError: "#e11d48",
    borderRadius: 12,
    fontFamily: "var(--font-sans), system-ui, sans-serif",
    colorBgContainer: "#ffffff",
    colorText: "#172026",
  },
  components: {
    Button: {
      controlHeight: 40,
      fontWeight: 600,
    },
    Input: {
      controlHeight: 42,
    },
    Select: {
      controlHeight: 42,
    },
    Table: {
      headerBg: "#eef5f6",
      rowHoverBg: "#f4fafb",
    },
  },
};

export function Providers({ children }: { children: React.ReactNode }) {
  const bootstrap = useAppStore((s) => s.bootstrap);
  const hydrated = useAppStore((s) => s.hydrated);

  useEffect(() => {
    if (!hydrated) {
      void bootstrap();
    }
  }, [bootstrap, hydrated]);

  return (
    <AntdRegistry>
      <ConfigProvider theme={theme}>
        <AntApp>
          <NextTopLoader
            color="#1aa3b3"
            height={3}
            showSpinner={false}
            shadow="0 0 12px #1aa3b3"
          />
          <Toaster
            richColors
            position="top-right"
            closeButton
            toastOptions={{
              className: "font-sans",
            }}
          />
          {children}
        </AntApp>
      </ConfigProvider>
    </AntdRegistry>
  );
}
