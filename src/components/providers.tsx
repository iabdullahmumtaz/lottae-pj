"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App as AntApp, ConfigProvider } from "antd";
import NextTopLoader from "nextjs-toploader";
import { useEffect, useMemo } from "react";
import { Toaster } from "sonner";
import { applyThemePreset, themePresets } from "@/lib/theme";
import { useAppStore } from "@/store/app-store";

export function Providers({ children }: { children: React.ReactNode }) {
  const bootstrap = useAppStore((s) => s.bootstrap);
  const hydrated = useAppStore((s) => s.hydrated);
  const presetId = useAppStore(
    (s) => s.settings?.themePreset ?? "mist"
  );

  useEffect(() => {
    if (!hydrated) {
      void bootstrap();
    }
  }, [bootstrap, hydrated]);

  useEffect(() => {
    applyThemePreset(presetId);
  }, [presetId, hydrated]);

  const preset =
    themePresets.find((p) => p.id === presetId) ?? themePresets[0];

  const theme = useMemo(
    () => ({
      token: {
        colorPrimary: preset.primary,
        colorInfo: preset.primary,
        colorSuccess: "#5f8f6d",
        colorWarning: "#b9894a",
        colorError: "#c45c5c",
        borderRadius: 12,
        fontFamily: "var(--font-sans), system-ui, sans-serif",
        colorBgContainer: "#ffffff",
        colorText: preset.ink,
        colorBgLayout: "#fbfcfc",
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
          headerBg: preset.soft,
          rowHoverBg: "#f8fafb",
        },
        Dropdown: {
          borderRadiusLG: 12,
        },
      },
    }),
    [preset]
  );

  return (
    <AntdRegistry>
      <ConfigProvider theme={theme}>
        <AntApp>
          <NextTopLoader
            color={preset.primary}
            height={2}
            showSpinner={false}
            shadow={`0 0 8px ${preset.primary}55`}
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
