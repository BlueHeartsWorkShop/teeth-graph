import { DENTAL_ARCHES } from "./constants.js";
import { getToothQuadrant, isFdiTooth, isPrimaryTooth } from "./numbering.js";
import type { Dentition, FdiTooth } from "./types.js";

export const CELL_WIDTH = 20;
export const CELL_HEIGHT = 40;
const COLUMNS = 16;
const ROWS = 2;
export const CHART_WIDTH = COLUMNS * CELL_WIDTH;
export const CHART_HEIGHT = ROWS * CELL_HEIGHT;
export const FONT_SIZE = 24;
export const AXIS_STROKE = 1.5;

const HALF_COLUMNS = COLUMNS / 2;
const MID_CELL = 0.5;
const PRIMARY_GLYPHS = ["A", "B", "C", "D", "E"] as const;
const MISSING_GLYPH = "×";

export interface FdiGridCell {
  key: string;
  tooth: FdiTooth;
  col: number;
  row: number;
  x: number;
  y: number;
  symbol: string;
  kind: "permanent" | "primary" | "missing";
}

export function buildFdiGridCells(
  selected: readonly FdiTooth[] = [],
  missing: readonly FdiTooth[] = [],
): FdiGridCell[] {
  const cells = new Map<string, FdiGridCell>();

  function place(tooth: FdiTooth, absent: boolean) {
    const quadrant = getToothQuadrant(tooth);
    const toothDigit = tooth % 10;
    const position = toothDigit - 1;
    const right = quadrant === 1 || quadrant === 4;
    const col = right ? HALF_COLUMNS - 1 - position : HALF_COLUMNS + position;
    const row = quadrant <= 2 ? 0 : 1;
    const key = `${row}:${col}`;
    const primary = isPrimaryTooth(tooth);

    if (!absent && !primary && cells.has(key)) return;

    cells.set(key, {
      key,
      tooth,
      col,
      row,
      x: (col + MID_CELL) * CELL_WIDTH,
      y: (row + MID_CELL) * CELL_HEIGHT,
      symbol: absent ? MISSING_GLYPH : primary ? (PRIMARY_GLYPHS[position] ?? "") : String(toothDigit),
      kind: absent ? "missing" : primary ? "primary" : "permanent",
    });
  }

  for (const tooth of selected.filter(isFdiTooth)) place(tooth, false);
  for (const tooth of missing.filter(isFdiTooth)) place(tooth, true);

  return [...cells.values()].sort((a, b) => a.row - b.row || a.col - b.col);
}

/** Coordinates are in the chart's 320 × 80 view box, with the origin at its top left. */
export function getToothAtPoint(x: number, y: number, dentition: Dentition = "permanent"): FdiTooth | undefined {
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x >= CHART_WIDTH || y < 0 || y >= CHART_HEIGHT) {
    return undefined;
  }
  const col = Math.floor(x / CELL_WIDTH);
  const upper = y < CELL_HEIGHT;
  if (dentition === "primary") {
    const arch = upper ? DENTAL_ARCHES.upperPrimary : DENTAL_ARCHES.lowerPrimary;
    return arch[col - (COLUMNS - arch.length) / 2];
  }
  const arch = upper ? DENTAL_ARCHES.upperPermanent : DENTAL_ARCHES.lowerPermanent;
  return arch[col];
}
