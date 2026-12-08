"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ConfigProvider, App as AntApp } from "antd";
import NextTopLoader from "nextjs-toploader";
import { useEffect } from "react";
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
  const setHydrated = useAppStore((s) => s.setHydrated);
  const hydrated = useAppStore((s) => s.hydrated);

  useEffect(() => {
    if (!hydrated) {
      // Persist may already have rehydrated; force flag for SSR edge cases.
      useAppStore.persist.rehydrate().then(() => setHydrated(true));
    }
  }, [hydrated, setHydrated]);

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
          {children}
        </AntApp>
      </ConfigProvider>
    </AntdRegistry>
  );
}
