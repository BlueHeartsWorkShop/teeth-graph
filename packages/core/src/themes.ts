import type { ChartTheme, ToothStatus } from "./types.js";

export interface ChartThemeMeta {
  readonly id: ChartTheme;
  readonly label: string;
  readonly colorScheme: "system" | "light" | "dark";
  readonly previewBg: string;
  readonly previewFg: string;
  readonly previewAccent: string;
}

export const CHART_THEMES: readonly ChartThemeMeta[] = Object.freeze([
  {
    id: "default",
    label: "Default",
    colorScheme: "system",
    previewBg: "#ffffff",
    previewFg: "#171717",
    previewAccent: "#2563eb",
  },
  {
    id: "clinical",
    label: "Clinical EMR",
    colorScheme: "light",
    previewBg: "#f0f7ff",
    previewFg: "#0f2942",
    previewAccent: "#0284c7",
  },
  {
    id: "radiology",
    label: "Radiology Dark",
    colorScheme: "dark",
    previewBg: "#090f18",
    previewFg: "#e2f1ff",
    previewAccent: "#38bdf8",
  },
  {
    id: "pediatric",
    label: "Pediatric Pastel",
    colorScheme: "light",
    previewBg: "#fffaf2",
    previewFg: "#3b2f2f",
    previewAccent: "#f97316",
  },
  {
    id: "high-contrast",
    label: "High Contrast",
    colorScheme: "dark",
    previewBg: "#000000",
    previewFg: "#ffffff",
    previewAccent: "#fde047",
  },
  {
    id: "paper",
    label: "Paper Print",
    colorScheme: "light",
    previewBg: "#faf8f3",
    previewFg: "#1c1917",
    previewAccent: "#57534e",
  },
]);

export const TOOTH_STATUS_COLORS: Readonly<Record<ToothStatus, string>> = Object.freeze({
  healthy: "#f4f1ea",
  caries: "#dc2626",
  filled: "#2563eb",
  crown: "#d97706",
  implant: "#7c3aed",
  "root-canal": "#db2777",
  missing: "#94a3b8",
});

export function getThemeClassName(theme: ChartTheme | undefined): string {
  if (!theme || theme === "default") return "";
  return `tg--theme-${theme}`;
}
