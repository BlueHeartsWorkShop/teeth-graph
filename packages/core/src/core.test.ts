import { describe, expect, it, vi } from "vitest";
import {
  AXIS_STROKE,
  buildFdiGridCells,
  CELL_HEIGHT,
  CELL_WIDTH,
  CHART_HEIGHT,
  CHART_WIDTH,
  DENTAL_ARCHES,
  describeTeethGraph,
  FDI_TO_UNIVERSAL,
  type FdiTooth,
  FONT_SIZE,
  fdiToUniversal,
  formatToothRange,
  getToothQuadrant,
  groupContiguousTeeth,
  isFdiTooth,
  isPrimaryTooth,
  isUniversalTooth,
  renderFdiCanvas,
  UNIVERSAL_TO_FDI,
  type UniversalTooth,
  universalToFdi,
} from "./index.js";

const standardPairs = {
  "1": 18,
  "2": 17,
  "3": 16,
  "4": 15,
  "5": 14,
  "6": 13,
  "7": 12,
  "8": 11,
  "9": 21,
  "10": 22,
  "11": 23,
  "12": 24,
  "13": 25,
  "14": 26,
  "15": 27,
  "16": 28,
  "17": 38,
  "18": 37,
  "19": 36,
  "20": 35,
  "21": 34,
  "22": 33,
  "23": 32,
  "24": 31,
  "25": 41,
  "26": 42,
  "27": 43,
  "28": 44,
  "29": 45,
  "30": 46,
  "31": 47,
  "32": 48,
  A: 55,
  B: 54,
  C: 53,
  D: 52,
  E: 51,
  F: 61,
  G: 62,
  H: 63,
  I: 64,
  J: 65,
  K: 75,
  L: 74,
  M: 73,
  N: 72,
  O: 71,
  P: 81,
  Q: 82,
  R: 83,
  S: 84,
  T: 85,
} as const satisfies Record<UniversalTooth, FdiTooth>;

describe("tooth numbering", () => {
  it.each(Object.entries(standardPairs))("maps Universal %s and FDI %i in both directions", (code, fdi) => {
    if (!isUniversalTooth(code)) throw new Error(`Invalid fixture code ${code}`);
    expect(UNIVERSAL_TO_FDI[code]).toBe(fdi);
    expect(FDI_TO_UNIVERSAL[fdi]).toBe(code);
    expect(fdiToUniversal(fdi)).toBe(code);
    expect(universalToFdi(code)).toBe(fdi);
    expect(universalToFdi(code.toLowerCase())).toBe(fdi);
    expect(isFdiTooth(fdi)).toBe(true);
  });

  it("maps arrays in input order, preserves duplicates and omits unrecognized Universal codes", () => {
    expect(Object.keys(FDI_TO_UNIVERSAL)).toHaveLength(52);
    expect(Object.keys(UNIVERSAL_TO_FDI)).toHaveLength(52);
    expect(fdiToUniversal([18, 85, 18, 31] as const)).toEqual(["1", "T", "1", "24"]);
    expect(universalToFdi(["1", "t", "0", "a", "AA", "1"] as const)).toEqual([18, 85, 55, 18]);
    expect(fdiToUniversal([])).toEqual([]);
    expect(universalToFdi([])).toEqual([]);
    expect(universalToFdi("33")).toBeUndefined();
    expect(universalToFdi("constructor")).toBeUndefined();
  });

  it("guards valid codes and folds primary codes into the anatomical quadrants", () => {
    for (const invalid of [0, 19, 56, 86, "11", null]) expect(isFdiTooth(invalid)).toBe(false);
    for (const invalid of [1, "01", "u", "a", "toString"]) expect(isUniversalTooth(invalid)).toBe(false);
    expect(
      [11, 21, 31, 41, 51, 61, 71, 81].map((tooth) => {
        if (!isFdiTooth(tooth)) throw new Error(`Invalid fixture tooth ${tooth}`);
        return getToothQuadrant(tooth);
      }),
    ).toEqual([1, 2, 3, 4, 1, 2, 3, 4]);
    expect(isPrimaryTooth(85)).toBe(true);
    expect(isPrimaryTooth(48)).toBe(false);
    expect(isPrimaryTooth(86)).toBe(false);
  });
});

describe("anatomical runs and range formatting", () => {
  const selection = [31, 21, 14, 11, 51, 61, 21, 41, 12, 24, 28, 48] as const;

  it("walks the four arches in their documented order without crossing between arches", () => {
    expect(groupContiguousTeeth(Object.values(DENTAL_ARCHES).flat())).toEqual(Object.values(DENTAL_ARCHES));
    expect(groupContiguousTeeth(selection)).toEqual([[14], [12, 11, 21], [24], [28], [48], [41, 31], [51, 61]]);
    expect(groupContiguousTeeth([])).toEqual([]);
  });

  it("applies all supplied length bounds to complete runs", () => {
    expect(groupContiguousTeeth(selection, { exactLength: 2 })).toEqual([
      [41, 31],
      [51, 61],
    ]);
    expect(groupContiguousTeeth(selection, { minLength: 2 })).toEqual([
      [12, 11, 21],
      [41, 31],
      [51, 61],
    ]);
    expect(groupContiguousTeeth(selection, { maxLength: 1 })).toEqual([[14], [24], [28], [48]]);
    expect(groupContiguousTeeth(selection, { minLength: 2, maxLength: 2 })).toEqual([
      [41, 31],
      [51, 61],
    ]);
    expect(groupContiguousTeeth(selection, { exactLength: 3, maxLength: 2 })).toEqual([]);
    expect(groupContiguousTeeth(selection, { exactLength: 0 })).toEqual([]);
  });

  it("formats ascending FDI ranges within a quadrant", () => {
    expect(formatToothRange([13, 21, 11, 12, 13])).toBe("#11-13,21");
    expect(formatToothRange([85, 71, 83, 84, 31, 41])).toBe("#31,41,71,83-85");
    expect(formatToothRange([])).toBe("");
  });

  it("formats Universal ranges in numeric and alphabetic order", () => {
    expect(formatToothRange([13, 21, 11, 12], "UNIVERSAL")).toBe("#6-8,9");
    expect(formatToothRange([75, 74, 85, 55, 54, 48, 22, 11, 21], "UNIVERSAL")).toBe("#8,9-10,32,A-B,K-L,T");
    expect(formatToothRange([], "UNIVERSAL")).toBe("");
  });

  it("describes selected and missing teeth using the requested notation", () => {
    expect(describeTeethGraph()).toBe("FDI dental chart. Selected: none. Missing: none.");
    expect(describeTeethGraph({ notation: "UNIVERSAL", selected: [11, 12], missing: [55] })).toBe(
      "Universal dental chart. Selected: #7-8. Missing: #A.",
    );
  });
});

describe("FDI grid", () => {
  it("places quadrant endpoints and midline cells at exact coordinates", () => {
    expect([CELL_WIDTH, CELL_HEIGHT, CHART_WIDTH, CHART_HEIGHT, FONT_SIZE, AXIS_STROKE]).toEqual([
      20, 40, 320, 80, 24, 1.5,
    ]);
    expect(buildFdiGridCells([18, 11, 21, 28, 48, 41, 31, 38])).toEqual([
      { key: "0:0", col: 0, row: 0, x: 10, y: 20, symbol: "8", kind: "permanent", tooth: 18 },
      { key: "0:7", col: 7, row: 0, x: 150, y: 20, symbol: "1", kind: "permanent", tooth: 11 },
      { key: "0:8", col: 8, row: 0, x: 170, y: 20, symbol: "1", kind: "permanent", tooth: 21 },
      { key: "0:15", col: 15, row: 0, x: 310, y: 20, symbol: "8", kind: "permanent", tooth: 28 },
      { key: "1:0", col: 0, row: 1, x: 10, y: 60, symbol: "8", kind: "permanent", tooth: 48 },
      { key: "1:7", col: 7, row: 1, x: 150, y: 60, symbol: "1", kind: "permanent", tooth: 41 },
      { key: "1:8", col: 8, row: 1, x: 170, y: 60, symbol: "1", kind: "permanent", tooth: 31 },
      { key: "1:15", col: 15, row: 1, x: 310, y: 60, symbol: "8", kind: "permanent", tooth: 38 },
    ]);
  });

  it("centers the primary dentition and resolves shared cells consistently", () => {
    expect(buildFdiGridCells([55, 15, 61, 61], [21, 75])).toEqual([
      { key: "0:3", col: 3, row: 0, x: 70, y: 20, symbol: "E", kind: "primary", tooth: 55 },
      { key: "0:8", col: 8, row: 0, x: 170, y: 20, symbol: "×", kind: "missing", tooth: 21 },
      { key: "1:12", col: 12, row: 1, x: 250, y: 60, symbol: "×", kind: "missing", tooth: 75 },
    ]);
    expect(buildFdiGridCells([15, 55])).toEqual(buildFdiGridCells([55, 15]));
    expect(buildFdiGridCells()).toEqual([]);
  });
});

describe("canvas rendering", () => {
  it("sizes and transforms the HiDPI backing store, then paints the same cell centers as SVG", () => {
    const getContext = vi.fn();
    const canvas = { width: 0, height: 0, getContext } as unknown as HTMLCanvasElement;
    const context = {
      save: vi.fn(),
      restore: vi.fn(),
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fillText: vi.fn(),
    };
    getContext.mockReturnValue(context);

    renderFdiCanvas({
      canvas,
      width: 200,
      height: 45,
      devicePixelRatio: 2.5,
      foreground: "navy",
      background: "white",
      selected: [18, 51],
      missing: [38],
    });

    expect([canvas.width, canvas.height]).toEqual([500, 113]);
    expect(context.setTransform.mock.calls).toEqual([
      [1, 0, 0, 1, 0, 0],
      [500 / 320, 0, 0, 113 / 80, 0, 0],
    ]);
    expect(context.clearRect).toHaveBeenCalledWith(0, 0, 500, 113);
    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 320, 80);
    expect(context.moveTo.mock.calls).toEqual([
      [0, 40],
      [160, 0],
    ]);
    expect(context.lineTo.mock.calls).toEqual([
      [320, 40],
      [160, 80],
    ]);
    expect(context.stroke).toHaveBeenCalledOnce();
    expect(context).toMatchObject({
      lineWidth: 1.5,
      strokeStyle: "navy",
      fillStyle: "navy",
      font: "bold 24px ui-monospace, monospace",
      textAlign: "center",
      textBaseline: "middle",
    });
    expect(context.fillText.mock.calls).toEqual([
      ["8", 10, 20],
      ["A", 150, 20],
      ["×", 310, 60],
    ]);
    expect(context.save).toHaveBeenCalledOnce();
    expect(context.restore).toHaveBeenCalledOnce();
  });

  it("supports zero dimensions, an invalid pixel ratio and an unavailable context", () => {
    const getContext = vi.fn().mockReturnValue(null);
    const canvas = { width: 0, height: 0, getContext, ownerDocument: {} } as unknown as HTMLCanvasElement;
    expect(() => renderFdiCanvas({ canvas })).not.toThrow();
    const save = vi.fn();
    getContext.mockReturnValue({ save });
    renderFdiCanvas({ canvas, width: 0, height: 40, devicePixelRatio: NaN });
    expect([canvas.width, canvas.height]).toEqual([0, 40]);
    expect(save).not.toHaveBeenCalled();
  });
});
