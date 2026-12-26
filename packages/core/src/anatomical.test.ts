import { describe, expect, it } from "vitest";
import { buildAnatomicalChart, getToothKind } from "./anatomical.js";
import { CHART_THEMES, getThemeClassName, TOOTH_STATUS_COLORS } from "./themes.js";

describe("themes", () => {
  it("exposes 6 built-in themes and maps theme class names", () => {
    expect(CHART_THEMES.map((t) => t.id)).toEqual([
      "default",
      "clinical",
      "radiology",
      "pediatric",
      "high-contrast",
      "paper",
    ]);
    expect(getThemeClassName(undefined)).toBe("");
    expect(getThemeClassName("default")).toBe("");
    expect(getThemeClassName("clinical")).toBe("tg--theme-clinical");
    expect(getThemeClassName("radiology")).toBe("tg--theme-radiology");
    expect(TOOTH_STATUS_COLORS.caries).toBe("#dc2626");
  });
});

describe("anatomical chart model", () => {
  it("classifies permanent and primary tooth kinds accurately", () => {
    expect(getToothKind(11)).toBe("incisor");
    expect(getToothKind(13)).toBe("canine");
    expect(getToothKind(14)).toBe("premolar");
    expect(getToothKind(16)).toBe("molar");
    expect(getToothKind(51)).toBe("incisor");
    expect(getToothKind(53)).toBe("canine");
    expect(getToothKind(55)).toBe("molar");
  });

  it("builds a 32-tooth permanent arch layout with statuses, selection, and missing flags", () => {
    const model = buildAnatomicalChart({
      layout: "arch",
      dentition: "permanent",
      selected: [11, 21],
      missing: [48],
      statuses: { 16: "caries", 26: "crown", 48: "filled" },
    });
    expect(model.layout).toBe("arch");
    expect(model.teeth).toHaveLength(32);

    const t11 = model.teeth.find((t) => t.tooth === 11);
    const t16 = model.teeth.find((t) => t.tooth === 16);
    const t48 = model.teeth.find((t) => t.tooth === 48);
    expect(t11?.selected).toBe(true);
    expect(t16?.status).toBe("caries");
    // Missing takes precedence over status map
    expect(t48?.missing).toBe(true);
    expect(t48?.status).toBe("missing");
  });

  it("builds a 20-tooth primary linear layout with Universal codes", () => {
    const model = buildAnatomicalChart({
      layout: "linear",
      dentition: "primary",
      notation: "UNIVERSAL",
    });
    expect(model.layout).toBe("linear");
    expect(model.teeth).toHaveLength(20);
    expect(model.teeth.find((t) => t.tooth === 55)?.code).toBe("A");
    expect(model.teeth.every((t) => t.primary)).toBe(true);
  });
});
