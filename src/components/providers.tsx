"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App as AntApp, ConfigProvider, theme as antdTheme } from "antd";
import NextTopLoader from "nextjs-toploader";
import { useEffect, useMemo, useRef } from "react";
import { Toaster } from "sonner";
import { applyThemePreset, themePresets } from "@/lib/theme";
import { useAppStore } from "@/store/app-store";

const TOAST_OPTIONS = { className: "font-sans" };

export function Providers({ children }: { children: React.ReactNode }) {
  const hydrated = useAppStore((s) => s.hydrated);
  const presetId = useAppStore((s) => s.settings?.themePreset ?? "mist");
  const compactMode = useAppStore((s) => s.settings?.compactMode ?? false);
  const colorMode = useAppStore((s) => s.settings?.theme ?? "light");
  const bootstrapped = useRef(false);

  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    void useAppStore.persist.rehydrate().finally(() => {
      void useAppStore.getState().bootstrap();
    });
  }, []);

  useEffect(() => {
    applyThemePreset(presetId);
  }, [presetId]);

  useEffect(() => {
    document.documentElement.classList.toggle("compact-ui", compactMode);
    document.documentElement.dataset.theme = colorMode;
  }, [compactMode, colorMode]);

  const preset =
    themePresets.find((p) => p.id === presetId) ?? themePresets[0];
  const isDark = colorMode === "dark";

  const theme = useMemo(
    () => ({
      algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      token: {
        colorPrimary: preset.primary,
        colorInfo: preset.primary,
        colorSuccess: "#5f8f6d",
        colorWarning: "#b9894a",
        colorError: "#c45c5c",
        borderRadius: 12,
        fontFamily: "var(--font-sans), system-ui, sans-serif",
        colorBgContainer: isDark ? "#1c2426" : "#ffffff",
        colorText: isDark ? "#e8eef0" : preset.ink,
        colorBgLayout: isDark ? "#12181a" : "#fbfcfc",
        controlHeight: compactMode ? 34 : 40,
      },
      components: {
        Button: {
          controlHeight: compactMode ? 34 : 40,
          fontWeight: 600,
        },
        Input: {
          controlHeight: compactMode ? 34 : 42,
        },
        Select: {
          controlHeight: compactMode ? 34 : 42,
        },
        Table: {
          headerBg: isDark ? "#243033" : preset.soft,
          rowHoverBg: isDark ? "#243033" : "#f8fafb",
        },
        Dropdown: {
          borderRadiusLG: 12,
        },
      },
    }),
    [preset, isDark, compactMode]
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
            toastOptions={TOAST_OPTIONS}
          />
          {!hydrated ? (
            <div className="flex min-h-screen items-center justify-center bg-[#fbfcfc]">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#5b8a92] border-t-transparent" />
            </div>
          ) : (
            children
          )}
        </AntApp>
      </ConfigProvider>
    </AntdRegistry>
  );
}
