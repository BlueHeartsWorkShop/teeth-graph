import { describe, expect, it } from "vitest";
import { type AnatomicalChartOptions, buildAnatomicalChart, getToothKind } from "./anatomical.js";
import { DENTAL_ARCHES } from "./constants.js";
import { fdiToUniversal } from "./numbering.js";
import type { AnatomicalLayout, Dentition, FdiTooth, SupernumeraryTooth, ToothKind } from "./types.js";

const round1 = (value: number) => Math.round(value * 10) / 10;
const round2 = (value: number) => Math.round(value * 100) / 100;

const ARCH_PATHS: Record<ToothKind, [string, string]> = {
  incisor: ["M -9,-7 C -9,-12 9,-12 9,-7 L 10,5 C 10,10 5,12 0,12 C -5,12 -10,10 -10,5 Z", "M -6,-5 Q 0,-7 6,-5"],
  canine: [
    "M 0,-13 C 6,-11 10,-6 10,1 C 10,8 6,12 0,12 C -6,12 -10,8 -10,1 C -10,-6 -6,-11 0,-13 Z",
    "M 0,-9 L 0,7 M -5,0 Q 0,-3 5,0",
  ],
  premolar: [
    "M -11,-4 C -11,-11 -5,-13 0,-12 C 5,-13 11,-11 11,-4 C 11,6 7,12 0,12 C -7,12 -11,6 -11,-4 Z",
    "M -7,0 Q 0,3 7,0 M 0,-6 L 0,6",
  ],
  molar: [
    "M -13,-6 C -13,-12 -6,-13 0,-11 C 6,-13 13,-12 13,-6 C 14,0 13,8 9,12 C 5,14 2,12 0,11 C -2,12 -5,14 -9,12 C -13,8 -14,0 -13,-6 Z",
    "M -8,0 L 8,0 M 0,-7 L 0,7 M -4,-4 L 4,4 M 4,-4 L -4,4",
  ],
};

const LINEAR_PATHS: Record<ToothKind, [string, string]> = {
  incisor: ["M -5,-20 Q 0,-23 5,-20 L 8,-2 C 10,3 10,13 8,17 L -8,17 C -10,13 -10,3 -8,-2 Z", "M -8,-1 Q 0,2 8,-1"],
  canine: ["M -4,-22 Q 0,-25 4,-22 L 8,-2 C 10,4 9,11 0,19 C -9,11 -10,4 -8,-2 Z", "M -8,-1 Q 0,2 8,-1 M 0,1 L 0,14"],
  premolar: [
    "M -6,-20 L -3,-22 L 0,-12 L 3,-22 L 6,-20 L 9,-2 C 11,4 10,14 5,17 Q 0,14 -5,17 C -10,14 -11,4 -9,-2 Z",
    "M -9,-1 Q 0,2 9,-1 M 0,2 L 0,13",
  ],
  molar: [
    "M -10,-19 L -6,-21 L -3,-9 L 0,-20 L 3,-9 L 6,-21 L 10,-19 L 12,-2 C 13,5 12,15 7,17 Q 0,13 -7,17 C -12,15 -13,5 -12,-2 Z",
    "M -12,-1 Q 0,2 12,-1 M -4,3 L -4,12 M 4,3 L 4,12",
  ],
};

interface Row {
  teeth: readonly FdiTooth[];
  arch: "upper" | "lower";
  inset: boolean;
}

function rows(dentition: Dentition): Row[] {
  if (dentition === "primary") {
    return [
      { teeth: DENTAL_ARCHES.upperPrimary, arch: "upper", inset: false },
      { teeth: DENTAL_ARCHES.lowerPrimary, arch: "lower", inset: false },
    ];
  }
  const upper: Row[] = [{ teeth: DENTAL_ARCHES.upperPermanent, arch: "upper", inset: false }];
  const lower: Row[] = [{ teeth: DENTAL_ARCHES.lowerPermanent, arch: "lower", inset: false }];
  if (dentition === "mixed") {
    upper.push({ teeth: DENTAL_ARCHES.upperPrimary, arch: "upper", inset: true });
    lower.push({ teeth: DENTAL_ARCHES.lowerPrimary, arch: "lower", inset: true });
  }
  return [...upper, ...lower];
}

function cell(tooth: FdiTooth, arch: "upper" | "lower") {
  return {
    tooth,
    code: String(tooth),
    kind: getToothKind(tooth),
    arch,
    primary: tooth > 50,
    selected: false,
    missing: false,
    status: "healthy",
  };
}

function expectedArch(dentition: Dentition) {
  return rows(dentition).flatMap(({ teeth, arch, inset }) =>
    teeth.map((tooth, idx) => {
      const dir = arch === "upper" ? -1 : 1;
      const half = teeth.length / 2;
      const theta = ((idx + 0.5 - half) / half) * Math.PI * 0.47;
      const x = 320 + (inset ? 165 : dentition === "primary" ? 175 : 225) * Math.sin(theta);
      const y = 230 + dir * 20 + dir * (inset ? 100 : dentition === "primary" ? 132 : 162) * Math.cos(theta);
      const kind = getToothKind(tooth);
      const scale = inset ? 0.78 : dentition === "primary" ? 0.88 : 1;
      const boost = kind === "molar" ? 1.08 : kind === "incisor" ? 0.92 : 1;
      const offset = inset || dentition === "primary" ? 26 : 30;
      return {
        ...cell(tooth, arch),
        x: round1(x),
        y: round1(y),
        rotation: round1(((theta * 180) / Math.PI) * -dir),
        scaleX: round2(scale * boost),
        scaleY: round2(scale * boost * -dir),
        labelX: round1(x - Math.sin(theta) * offset),
        labelY: round1(y - dir * Math.cos(theta) * offset),
        crownPath: ARCH_PATHS[kind][0],
        detailPath: ARCH_PATHS[kind][1],
      };
    }),
  );
}

function expectedLinear(dentition: Dentition) {
  const mixed = dentition === "mixed";
  const height = mixed ? 320 : 240;
  return rows(dentition).flatMap(({ teeth, arch, inset }) =>
    teeth.map((tooth, idx) => {
      const upper = arch === "upper";
      const rowY = inset ? 121 : mixed ? 50 : 64;
      const margin = inset ? 122 : dentition === "primary" ? 110 : 28;
      const x = margin + ((640 - margin * 2) / teeth.length) * (idx + 0.5);
      const labelY = rowY + (inset ? 30 : mixed ? 34 : 42);
      const scale = inset ? 0.78 : dentition === "primary" ? 0.95 : 1;
      const kind = getToothKind(tooth);
      return {
        ...cell(tooth, arch),
        x: round1(x),
        y: upper ? rowY : height - rowY,
        rotation: 0,
        scaleX: scale,
        scaleY: upper ? scale : -scale,
        labelX: round1(x),
        labelY: upper ? labelY : height - labelY,
        crownPath: LINEAR_PATHS[kind][0],
        detailPath: LINEAR_PATHS[kind][1],
      };
    }),
  );
}

describe("anatomical geometry", () => {
  it.each([
    ["permanent", "M 81 212 A 239 178 0 0 1 559 212", "M 81 248 A 239 178 0 0 0 559 248"],
    ["primary", "M 131 212 A 189 148 0 0 1 509 212", "M 131 248 A 189 148 0 0 0 509 248"],
    ["mixed", "M 81 212 A 239 178 0 0 1 559 212", "M 81 248 A 239 178 0 0 0 559 248"],
  ] as const)("lays out the %s arch", (dentition, upperGumPath, lowerGumPath) => {
    const model = buildAnatomicalChart({ dentition });
    expect(model).toMatchObject({ layout: "arch", width: 640, height: 460, viewBox: "0 0 640 460" });
    expect(model.upperGumPath).toBe(upperGumPath);
    expect(model.lowerGumPath).toBe(lowerGumPath);
    expect(model.teeth).toEqual(expectedArch(dentition));
  });

  it.each([
    ["permanent", "M 18 54 H 622", "M 18 186 H 622"],
    ["primary", "M 100 54 H 540", "M 100 186 H 540"],
    ["mixed", "M 18 40 H 622", "M 18 280 H 622"],
  ] as const)("lays out the %s linear rows", (dentition, upperGumPath, lowerGumPath) => {
    const model = buildAnatomicalChart({ layout: "linear", dentition });
    expect(model.upperGumPath).toBe(upperGumPath);
    expect(model.lowerGumPath).toBe(lowerGumPath);
    expect(model.teeth).toEqual(expectedLinear(dentition));
  });

  it("uses permanent FDI arch defaults without options", () => {
    expect(buildAnatomicalChart()).toEqual(
      buildAnatomicalChart({ layout: "arch", dentition: "permanent", notation: "FDI" }),
    );
    expect(buildAnatomicalChart().supernumerary).toEqual([]);
  });

  it.each(["arch", "linear"] as const)("formats Universal codes in %s layout", (layout) => {
    const { teeth } = buildAnatomicalChart({ layout, notation: "UNIVERSAL" });
    expect(teeth.map(({ code }) => code)).toEqual(teeth.map(({ tooth }) => fdiToUniversal(tooth)));
  });

  it("classifies every position of both dentitions", () => {
    const permanent = [11, 12, 13, 14, 15, 16, 17, 18] as const;
    expect(permanent.map(getToothKind)).toEqual([
      "incisor",
      "incisor",
      "canine",
      "premolar",
      "premolar",
      "molar",
      "molar",
      "molar",
    ]);
    const primary = [51, 52, 53, 54, 55] as const;
    expect(primary.map(getToothKind)).toEqual(["incisor", "incisor", "canine", "molar", "molar"]);
  });
});

const place = (options: AnatomicalChartOptions, source: Omit<SupernumeraryTooth, "id">) => {
  const model = buildAnatomicalChart({ ...options, supernumerary: [{ id: "s", ...source }] });
  const result = model.supernumerary[0];
  if (!result) throw new Error("Expected a supernumerary cell");
  return { model, result };
};

const anchor = (layout: AnatomicalLayout, tooth: FdiTooth) => {
  const found = buildAnatomicalChart({ layout }).teeth.find((c) => c.tooth === tooth);
  if (!found) throw new Error("Expected a reference tooth");
  return found;
};

describe("supernumerary placement", () => {
  it.each([
    [
      "conical",
      "M 0,-12 Q 2,-12 4,-7 L 8,4 Q 10,10 0,11 Q -10,10 -8,4 L -4,-7 Q -2,-12 0,-12 Z",
      "M 0,-7 L 0,5 M -5,6 Q 0,8 5,6",
    ],
    [
      "tuberculate",
      "M -9,-4 Q -10,-11 -4,-10 Q 0,-15 4,-10 Q 10,-11 9,-4 Q 14,0 10,6 Q 8,13 2,10 Q -5,14 -8,8 Q -14,3 -9,-4 Z",
      "M -5,-5 Q 0,-1 5,-5 M 0,-7 L 0,6 M -6,4 Q 0,0 6,4",
    ],
    [
      "supplemental",
      "M -9,-7 Q -6,-12 0,-10 Q 6,-12 9,-7 L 10,4 Q 9,11 0,11 Q -9,11 -10,4 Z",
      "M -7,-3 Q 0,-6 7,-3 M -6,3 Q 0,6 6,3",
    ],
    [
      "odontoma",
      "M -11,-4 Q -13,-9 -7,-10 L -2,-12 Q 2,-14 5,-10 Q 12,-11 11,-5 Q 15,0 11,5 Q 12,11 6,10 Q 1,15 -4,11 Q -11,12 -11,6 Q -15,1 -11,-4 Z",
      "M -6,-6 Q -2,-9 0,-5 Q 2,-1 -2,0 Q -6,0 -6,-6 Z M 3,-2 Q 7,-5 8,0 Q 8,4 4,3 Z M -4,4 Q 0,2 2,6 Q 1,9 -3,8 Z",
    ],
  ] as const)("draws the %s outline", (kind, crownPath, detailPath) => {
    expect(place({}, { arch: "upper", kind }).result).toMatchObject({ crownPath, detailPath });
  });

  it("applies defaults", () => {
    expect(place({}, { arch: "upper" }).result).toMatchObject({
      label: "s",
      kind: "conical",
      side: "center",
      selected: false,
      missing: false,
      status: "healthy",
    });
  });

  it.each([
    ["arch", "upper", 115],
    ["arch", "lower", 345],
    ["linear", "upper", 64],
    ["linear", "lower", 176],
  ] as const)("centers an unanchored tooth in the %s %s jaw", (layout, arch, y) => {
    const { result } = place({ layout }, { arch });
    const inward = arch === "upper" ? 1 : -1;
    expect(result).toMatchObject({ x: 320, y, rotation: 0, labelX: 320, labelY: y + inward * 15 });
    expect(result.scaleX).toBe(0.72);
    expect(result.scaleY).toBe(inward * 0.72);
  });

  it("averages position and rotation between two teeth of the same arch", () => {
    const a = anchor("arch", 11);
    const b = anchor("arch", 12);
    const { result } = place({}, { arch: "upper", between: [11, 12], side: "center" });
    expect(result.x).toBeCloseTo((a.x + b.x) / 2);
    expect(result.y).toBeCloseTo((a.y + b.y) / 2);
    expect(result.rotation).toBeCloseTo((a.rotation + b.rotation) / 2);
  });

  it.each([[[11, 31]], [[31, 11]], [[11, 51]], [[51, 11]]] as const)("ignores the unusable pair %j", (between) => {
    const { result } = place({}, { arch: "upper", between, side: "center" });
    expect(result).toMatchObject({ x: 320, y: 115, rotation: 0 });
  });

  it("anchors on a single neighbouring tooth including its rotation", () => {
    const { x, y, rotation } = anchor("arch", 16);
    expect(place({}, { arch: "upper", near: 16, side: "center" }).result).toMatchObject({ x, y, rotation });
  });

  it.each([
    [{ arch: "upper", near: 18 }, "distal"],
    [{ arch: "lower", near: 38 }, "distal"],
    [{ arch: "upper", near: 55 }, "distal"],
    [{ arch: "upper", near: 15 }, "palatal"],
    [{ arch: "lower", near: 36 }, "lingual"],
    [{ arch: "upper", between: [11, 21] }, "palatal"],
    [{ arch: "lower", between: [31, 41] }, "lingual"],
    [{ arch: "upper", between: [17, 18], near: 18 }, "palatal"],
    [{ arch: "lower" }, "center"],
  ] as const)("chooses the default side for %j", (source, side) => {
    expect(place({ dentition: "mixed" }, source).result.side).toBe(side);
  });

  it.each([
    ["mesial", 18, 28],
    ["mesial", 28, -28],
    ["distal", 18, -28],
    ["distal", 28, 28],
  ] as const)("shifts %s of tooth %i horizontally", (side, near, dx) => {
    const { x, y } = anchor("linear", near);
    const { result } = place({ layout: "linear" }, { arch: "upper", near, side });
    expect(result.x).toBeCloseTo(x + dx);
    expect(result.y).toBe(y);
    expect(result.labelX).toBeCloseTo(x + dx + Math.sign(dx) * 15);
    expect(result.labelY).toBe(y);
  });

  it("does not let a mesial offset cross the midline", () => {
    const { result } = place({ layout: "linear" }, { arch: "upper", near: 11, side: "mesial" });
    expect(result.x).toBeCloseTo(320);
  });

  it.each([
    ["upper", 15, "palatal", 1],
    ["upper", 15, "buccal", -1],
    ["lower", 45, "lingual", 1],
    ["lower", 45, "buccal", -1],
  ] as const)("offsets %s tooth %i toward the %s side", (arch, near, side, direction) => {
    const inward = arch === "upper" ? 1 : -1;

    const straight = anchor("linear", near);
    const linear = place({ layout: "linear" }, { arch, near, side }).result;
    expect(linear.x).toBeCloseTo(straight.x);
    expect(linear.y).toBeCloseTo(straight.y + inward * direction * 28);
    expect(linear.labelX).toBeCloseTo(straight.x);
    expect(linear.labelY).toBeCloseTo(straight.y + inward * direction * 43);

    const curved = anchor("arch", near);
    const towardX = 320 - curved.x;
    const towardY = (arch === "upper" ? 210 : 250) - curved.y;
    const length = Math.hypot(towardX, towardY);
    const ux = (towardX / length) * direction;
    const uy = (towardY / length) * direction;
    const result = place({}, { arch, near, side }).result;
    expect(result.x).toBeCloseTo(curved.x + ux * 28);
    expect(result.y).toBeCloseTo(curved.y + uy * 28);
    expect(result.labelX).toBeCloseTo(curved.x + ux * 43);
    expect(result.labelY).toBeCloseTo(curved.y + uy * 43);
  });
});
