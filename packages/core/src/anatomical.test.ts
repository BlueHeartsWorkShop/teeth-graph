import { describe, expect, it } from "vitest";
import { buildAnatomicalChart, getToothKind } from "./anatomical.js";
import type { SupernumeraryTooth } from "./index.js";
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

describe("mixed dentition", () => {
  it.each([
    ["arch", 460, Math.hypot(14, 14)],
    ["linear", 320, Math.hypot(13, 25)],
  ] as const)("separates the permanent and primary outlines in %s layout", (layout, height, radius) => {
    const model = buildAnatomicalChart({
      layout,
      dentition: "mixed",
      notation: "UNIVERSAL",
      selected: [11, 51],
      missing: [61],
    });
    expect(model.height).toBe(height);
    expect(model.viewBox).toBe(`0 0 640 ${height}`);
    expect(model.teeth).toHaveLength(52);
    expect(new Set(model.teeth.map(({ tooth }) => tooth)).size).toBe(52);
    expect(new Set(model.teeth.map(({ x, y }) => `${x},${y}`)).size).toBe(52);
    expect(model.supernumerary).toEqual([]);

    for (const arch of ["upper", "lower"]) {
      const cells = model.teeth.filter((cell) => cell.arch === arch);
      const primary = cells.filter((cell) => cell.primary);
      const permanent = cells.filter((cell) => !cell.primary);
      expect(primary).toHaveLength(10);
      expect(permanent).toHaveLength(16);

      for (const inner of primary) {
        expect(Math.abs(inner.y - height / 2)).toBeLessThan(
          Math.max(...permanent.map(({ y }) => Math.abs(y - height / 2))),
        );
        for (const outer of model.teeth.filter((cell) => !cell.primary)) {
          // The Bézier control points for each outline fit inside this local circle.
          const outlineClearance = radius * (inner.scaleX + outer.scaleX);
          expect(Math.hypot(inner.x - outer.x, inner.y - outer.y)).toBeGreaterThan(outlineClearance);
        }
      }
    }

    for (const { x, y, labelX, labelY, rotation, scaleX, scaleY } of model.teeth) {
      expect([x, y, labelX, labelY, rotation, scaleX, scaleY].every(Number.isFinite)).toBe(true);
    }
    expect(model.teeth.find(({ tooth }) => tooth === 11)).toMatchObject({ code: "8", selected: true });
    expect(model.teeth.find(({ tooth }) => tooth === 51)).toMatchObject({ code: "E", selected: true });
    expect(model.teeth.find(({ tooth }) => tooth === 61)).toMatchObject({
      code: "F",
      missing: true,
      status: "missing",
    });
  });

  it.each(["permanent", "primary"] as const)("keeps the %s linear viewBox at its original height", (dentition) => {
    expect(buildAnatomicalChart({ layout: "linear", dentition })).toMatchObject({
      height: 240,
      viewBox: "0 0 640 240",
    });
  });
});

describe("supernumerary teeth", () => {
  it.each(["arch", "linear"] as const)("places and styles all four kinds in %s layout", (layout) => {
    const sources = [
      { id: "mesiodens", label: "Mesiodens", arch: "upper", between: [11, 21], selected: true, status: "impacted" },
      { id: "distomolar", arch: "upper", near: 18, side: "distal", kind: "tuberculate", status: "pontic" },
      { id: "lingual", arch: "lower", near: 36, side: "lingual", kind: "supplemental", status: "retained-root" },
      { id: "odontoma", arch: "lower", near: 41, side: "center", kind: "odontoma", status: "missing" },
    ] as const satisfies readonly SupernumeraryTooth[];
    const { teeth, supernumerary } = buildAnatomicalChart({ layout, supernumerary: sources });
    expect(teeth).toHaveLength(32);
    expect(supernumerary.map(({ id }) => id)).toEqual(sources.map(({ id }) => id));

    const midline = supernumerary.find(({ id }) => id === "mesiodens");
    const distomolar = supernumerary.find(({ id }) => id === "distomolar");
    const lingual = supernumerary.find(({ id }) => id === "lingual");
    const odontoma = supernumerary.find(({ id }) => id === "odontoma");
    const t11 = teeth.find(({ tooth }) => tooth === 11);
    const t21 = teeth.find(({ tooth }) => tooth === 21);
    const t18 = teeth.find(({ tooth }) => tooth === 18);
    const t36 = teeth.find(({ tooth }) => tooth === 36);
    const t41 = teeth.find(({ tooth }) => tooth === 41);
    if (!midline || !distomolar || !lingual || !odontoma || !t11 || !t21 || !t18 || !t36 || !t41) {
      throw new Error("Expected all reference and supernumerary cells");
    }

    expect(midline).toMatchObject({
      label: "Mesiodens",
      kind: "conical",
      side: "palatal",
      selected: true,
      status: "impacted",
    });
    expect(midline.source).toBe(sources[0]);
    expect(midline.x).toBeCloseTo((t11.x + t21.x) / 2);
    expect(midline.y).toBeGreaterThan((t11.y + t21.y) / 2);
    expect(distomolar).toMatchObject({ label: "distomolar", side: "distal", selected: false, status: "pontic" });
    expect(distomolar.x).toBeLessThan(t18.x);
    expect(distomolar.y).toBe(t18.y);
    expect(lingual).toMatchObject({ arch: "lower", missing: false, status: "retained-root" });
    expect(lingual.y).toBeLessThan(t36.y);
    expect(lingual.scaleY).toBeLessThan(0);
    expect(odontoma).toMatchObject({ x: t41.x, y: t41.y, missing: true, status: "missing" });

    expect(new Set(supernumerary.map(({ crownPath }) => crownPath)).size).toBe(4);
    expect(new Set(supernumerary.map(({ detailPath }) => detailPath)).size).toBe(4);
    for (const { x, y, labelX, labelY, rotation, scaleX, scaleY, crownPath, detailPath } of supernumerary) {
      expect([x, y, labelX, labelY, rotation, scaleX, scaleY].every(Number.isFinite)).toBe(true);
      expect(crownPath).toMatch(/^M .+ Z$/);
      expect(detailPath).toMatch(/^M /);
    }
  });

  it("offsets buccal and mesial teeth and defaults to distal at the end of either dentition", () => {
    const { teeth, supernumerary } = buildAnatomicalChart({
      dentition: "mixed",
      layout: "linear",
      supernumerary: [
        { id: "buccal", arch: "upper", near: 15, side: "buccal" },
        { id: "mesial", arch: "upper", near: 15, side: "mesial" },
        { id: "permanent-distal", arch: "upper", near: 18 },
        { id: "primary-distal", arch: "lower", near: 75 },
      ],
    });
    const t15 = teeth.find(({ tooth }) => tooth === 15);
    const t18 = teeth.find(({ tooth }) => tooth === 18);
    const t75 = teeth.find(({ tooth }) => tooth === 75);
    if (!t15 || !t18 || !t75) throw new Error("Expected all reference cells");
    expect(supernumerary.map(({ side }) => side)).toEqual(["buccal", "mesial", "distal", "distal"]);
    expect(supernumerary[0]?.y).toBeLessThan(t15.y);
    expect(supernumerary[1]?.x).toBeGreaterThan(t15.x);
    expect(supernumerary[2]?.x).toBeLessThan(t18.x);
    expect(supernumerary[3]?.x).toBeGreaterThan(t75.x);
  });

  it("falls back to the target arch center for unavailable or wrong-arch reference teeth", () => {
    const { width, supernumerary } = buildAnatomicalChart({
      supernumerary: [
        { id: "unavailable", arch: "upper", between: [11, 51], near: 18, side: "center" },
        { id: "wrong-arch", arch: "upper", near: 36, side: "center" },
        { id: "unanchored", arch: "upper" },
      ],
    });
    expect(supernumerary.map(({ x, y }) => [x, y])).toEqual([
      [width / 2, 115],
      [width / 2, 115],
      [width / 2, 115],
    ]);
    expect(supernumerary[2]).toMatchObject({ label: "unanchored", status: "healthy", missing: false });
  });
});

describe("extended tooth statuses", () => {
  it.each([
    ["impacted", "#0891b2"],
    ["pontic", "#4f46e5"],
    ["retained-root", "#92400e"],
  ] as const)("exposes the %s color and applies the status in both layouts", (status, color) => {
    expect(TOOTH_STATUS_COLORS[status]).toBe(color);
    for (const layout of ["arch", "linear"] as const) {
      const { teeth } = buildAnatomicalChart({ layout, statuses: { 11: status, 21: status }, missing: [21] });
      expect(teeth.find(({ tooth }) => tooth === 11)).toMatchObject({ status, missing: false });
      expect(teeth.find(({ tooth }) => tooth === 21)).toMatchObject({ status: "missing", missing: true });
    }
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

  it("falls back safely for invalid tooth status and supernumerary kind or status", () => {
    const model = buildAnatomicalChart({
      statuses: {
        11: "not-a-status" as never,
        12: "toString" as never,
      },
      supernumerary: [
        {
          id: "invalid-extra",
          arch: "upper",
          kind: "unknown-kind" as never,
          status: "constructor" as never,
        },
      ],
    });
    expect(model.teeth.find((t) => t.tooth === 11)?.status).toBe("healthy");
    expect(model.teeth.find((t) => t.tooth === 12)?.status).toBe("healthy");
    expect(model.supernumerary[0]).toMatchObject({ kind: "conical", status: "healthy", missing: false });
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
