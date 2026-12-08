export const themePresets = [
  {
    id: "mist",
    label: "Mist Teal",
    primary: "#5b8a92",
    soft: "#e8f1f2",
    ink: "#243033",
  },
  {
    id: "slate",
    label: "Soft Slate",
    primary: "#64748b",
    soft: "#f1f5f9",
    ink: "#1e293b",
  },
  {
    id: "sage",
    label: "Sage",
    primary: "#6b8f71",
    soft: "#eef4ef",
    ink: "#243028",
  },
  {
    id: "sand",
    label: "Warm Sand",
    primary: "#8b7355",
    soft: "#f7f3ee",
    ink: "#2c241c",
  },
] as const;

export type ThemePresetId = (typeof themePresets)[number]["id"];

export function applyThemePreset(presetId: string) {
  const preset =
    themePresets.find((p) => p.id === presetId) ?? themePresets[0];
  if (typeof document === "undefined") return preset;
  const root = document.documentElement;
  root.style.setProperty("--lottae-primary", preset.primary);
  root.style.setProperty("--lottae-soft", preset.soft);
  root.style.setProperty("--lottae-ink", preset.ink);
  root.dataset.themePreset = preset.id;
  return preset;
}
