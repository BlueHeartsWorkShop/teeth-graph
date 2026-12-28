import { describe, expect, it } from "vitest";
import { CHART_THEMES, getThemeClassName, TOOTH_STATUS_COLORS } from "./themes.js";

describe("theme data", () => {
  it("publishes the exact metadata of every theme in display order", () => {
    expect(CHART_THEMES.map((t) => [t.id, t.label, t.colorScheme, t.previewBg, t.previewFg, t.previewAccent])).toEqual([
      ["default", "Default", "system", "#ffffff", "#171717", "#2563eb"],
      ["clinical", "Clinical EMR", "light", "#f0f7ff", "#0f2942", "#0284c7"],
      ["radiology", "Radiology Dark", "dark", "#090f18", "#e2f1ff", "#38bdf8"],
      ["pediatric", "Pediatric Pastel", "light", "#fffaf2", "#3b2f2f", "#f97316"],
      ["high-contrast", "High Contrast", "dark", "#000000", "#ffffff", "#fde047"],
      ["paper", "Paper Print", "light", "#faf8f3", "#1c1917", "#57534e"],
    ]);
    expect(Object.isFrozen(CHART_THEMES)).toBe(true);
  });

  it("publishes the exact default color of every tooth status", () => {
    expect(TOOTH_STATUS_COLORS).toEqual({
      healthy: "#f4f1ea",
      caries: "#dc2626",
      filled: "#2563eb",
      crown: "#d97706",
      implant: "#7c3aed",
      "root-canal": "#db2777",
      missing: "#94a3b8",
      impacted: "#0891b2",
      pontic: "#4f46e5",
      "retained-root": "#92400e",
    });
    expect(Object.isFrozen(TOOTH_STATUS_COLORS)).toBe(true);
  });

  it("returns an empty class for an empty or unknown theme value", () => {
    expect(getThemeClassName("" as never)).toBe("");
    expect(getThemeClassName("default")).toBe("");
    expect(getThemeClassName("clinical evil" as never)).toBe("");
    expect(getThemeClassName("toString" as never)).toBe("");
    expect(getThemeClassName("__proto__" as never)).toBe("");
    expect(getThemeClassName("paper")).toBe("tg--theme-paper");
  });
});
