import { describe, expect, it, vi } from "vitest";
import {
  activateTooth,
  chartCells,
  chartPresentation,
  describeTeethGraph,
  formatSupernumerarySummary,
  getToothAtPoint,
  observeFdiCanvas,
  type SupernumeraryTooth,
  universalChartText,
} from "./index.js";

describe("chart description", () => {
  it("preserves the exact legacy summary for omitted and empty supernumerary lists", () => {
    expect(describeTeethGraph()).toBe("FDI dental chart. Selected: none. Missing: none.");
    const options = { notation: "UNIVERSAL", selected: [11], missing: [21] } as const;
    const summary = "Universal dental chart. Selected: #8. Missing: #9.";
    expect(describeTeethGraph(options)).toBe(summary);
    expect(describeTeethGraph({ ...options, supernumerary: undefined })).toBe(summary);
    expect(describeTeethGraph({ ...options, supernumerary: [] })).toBe(summary);
    expect(formatSupernumerarySummary()).toBe("");
    expect(formatSupernumerarySummary([])).toBe("");
  });

  it("appends labels in input order and uses the ID when a label is omitted", () => {
    const supernumerary = [
      { id: "m1", label: "Mesiodens", arch: "upper", between: [11, 21] },
      { id: "d1", arch: "lower", near: 38 },
    ] as const satisfies readonly SupernumeraryTooth[];
    const options = { supernumerary, selected: [11] } as const;
    const summary = "FDI dental chart. Selected: #11. Missing: none. Supernumerary: Mesiodens, d1.";
    expect(formatSupernumerarySummary(supernumerary)).toBe(" Supernumerary: Mesiodens, d1.");
    expect(describeTeethGraph(options)).toBe(summary);
    expect(chartPresentation(options, false).label).toBe(summary);
    expect(chartPresentation({ ...options, ariaLabel: "Custom chart" }, false).label).toBe("Custom chart");
  });
});

describe("chart presentation", () => {
  it("defaults to a sized SVG", () => {
    expect(chartPresentation({}, false)).toMatchObject({ surface: "svg", width: 160, height: 40, glyphSize: 24 });
  });

  it("renders static Universal charts and Universal canvas charts as text", () => {
    expect(chartPresentation({ notation: "UNIVERSAL" }, false)).toMatchObject({ surface: "text", width: undefined });
    expect(chartPresentation({ notation: "UNIVERSAL", renderer: "canvas" }, true).surface).toBe("text");
    expect(chartPresentation({ notation: "UNIVERSAL" }, true)).toMatchObject({ surface: "svg", glyphSize: 14 });
    expect(universalChartText({ selected: [18, 17] })).toBe("#1-2");
    expect(universalChartText({})).toBe("");
  });

  it("adds a target for every position only when interactive", () => {
    expect(chartCells({ selected: [11] }, false).targets).toEqual([]);
    const { cells, targets } = chartCells({ selected: [11, 55], missing: [21], notation: "UNIVERSAL" }, true);
    expect(targets).toHaveLength(32);
    expect(cells.map(({ symbol }) => symbol)).toEqual(["A", "8", "×"]);
    expect(targets.find(({ tooth }) => tooth === 11)).toMatchObject({ label: "Tooth 8", pressed: true });
    expect(targets.find(({ tooth }) => tooth === 21)).toMatchObject({ label: "Tooth 9, missing", pressed: false });
    expect(chartCells({}, true).targets[0]).toMatchObject({ tooth: 18, label: "Tooth 18", pressed: false });
  });

  it("activates on Enter and Space only", () => {
    const activate = vi.fn();
    const preventDefault = vi.fn();
    for (const key of ["Enter", " ", "a"]) activateTooth({ key, preventDefault }, activate);
    expect(activate).toHaveBeenCalledTimes(2);
    expect(preventDefault).toHaveBeenCalledTimes(2);
  });

  it("maps points to teeth in either dentition", () => {
    expect(getToothAtPoint(0, 0)).toBe(18);
    expect(getToothAtPoint(319, 79)).toBe(38);
    expect(getToothAtPoint(70, 0, "primary")).toBe(55);
    expect(getToothAtPoint(0, 79, "primary")).toBeUndefined();
    for (const [x, y] of [
      [-1, 0],
      [320, 0],
      [0, 80],
      [0, -1],
      [Number.NaN, 0],
    ] as const) {
      expect(getToothAtPoint(x, y)).toBeUndefined();
    }
  });
});

describe("canvas observation", () => {
  it("does nothing without a window", () => {
    const canvas = { ownerDocument: { defaultView: null } } as unknown as HTMLCanvasElement;
    expect(() => observeFdiCanvas(canvas, {})()).not.toThrow();
  });

  it("draws at the computed size and stops listening on cleanup", () => {
    const view = {
      getComputedStyle: () => ({ color: "navy", width: "160px", height: "40px" }),
      devicePixelRatio: 2,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => null,
      ownerDocument: { defaultView: view },
    } as unknown as HTMLCanvasElement;

    const stop = observeFdiCanvas(canvas, {});
    stop();

    expect(view.addEventListener).toHaveBeenCalledOnce();
    expect(view.removeEventListener).toHaveBeenCalledOnce();
  });
});
