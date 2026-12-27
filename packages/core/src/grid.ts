import { DENTAL_ARCHES } from "./constants.js";
import { getToothQuadrant, isFdiTooth, isPrimaryTooth } from "./numbering.js";
import type { Dentition, FdiTooth } from "./types.js";

/** 격자 열 한 칸의 너비. 좌표 단위는 차트 view box 기준입니다. */
export const CELL_WIDTH = 20;
/** 격자 행 한 칸의 높이. 좌표 단위는 차트 view box 기준입니다. */
export const CELL_HEIGHT = 40;
const COLUMNS = 16;
const ROWS = 2;
/** 16개 열로 구성된 격자의 논리 너비(320). */
export const CHART_WIDTH = COLUMNS * CELL_WIDTH;
/** 상악과 하악 두 행으로 구성된 격자의 논리 높이(80). */
export const CHART_HEIGHT = ROWS * CELL_HEIGHT;
/** FDI 격자 글리프의 글꼴 크기. 단위는 차트 view box 기준입니다. */
export const FONT_SIZE = 24;
/** 격자 중앙 구분선의 획 두께. 단위는 차트 view box 기준입니다. */
export const AXIS_STROKE = 1.5;

const HALF_COLUMNS = COLUMNS / 2;
const MID_CELL = 0.5;
const PRIMARY_GLYPHS = ["A", "B", "C", "D", "E"] as const;
const MISSING_GLYPH = "×";

/** 선택 또는 결손 치아를 그릴 격자 한 칸. 같은 행과 열에는 최대 한 칸이 반환됩니다. */
export interface FdiGridCell {
  /** 행과 열로 구성된 위치 키. 형식은 "row:col"입니다. */
  key: string;
  /** 해당 위치에 표시할 숫자 FDI 코드. */
  tooth: FdiTooth;
  /** 왼쪽에서 시작하는 0 기반 열 번호(0–15). */
  col: number;
  /** 0 기반 행 번호. 상악은 0, 하악은 1입니다. */
  row: number;
  /** 차트 view box에서 글리프 중심의 가로 좌표. */
  x: number;
  /** 차트 view box에서 글리프 중심의 세로 좌표. */
  y: number;
  /** FDI 격자 글리프. 영구치는 위치 숫자, 유치는 A–E, 결손은 ×입니다. */
  symbol: string;
  /** 선택한 치아의 치열 또는 결손 여부를 나타내는 글리프 분류. */
  kind: "permanent" | "primary" | "missing";
}

/**
 * 선택과 결손 FDI 코드에서 표시할 격자 칸을 만듭니다.
 *
 * 잘못된 코드는 건너뜁니다. 위치가 겹치면 결손이 선택보다 우선하고, 선택끼리 겹치면
 * 유치가 영구치보다 우선합니다. 결손 목록에서 같은 위치가 반복되면 마지막 항목이 사용됩니다.
 *
 * @param selected - 선택 글리프로 표시할 FDI 코드.
 * @param missing - 결손 기호로 표시할 FDI 코드.
 * @returns 상악에서 하악 순, 각 행에서는 왼쪽 열부터 정렬한 새 배열.
 */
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

/**
 * 격자 좌표를 지정한 치열의 FDI 치아에 대응시킵니다.
 *
 * @param x - 왼쪽 가장자리 기준 가로 좌표. 유효 범위는 0 이상 320 미만입니다.
 * @param y - 위쪽 가장자리 기준 세로 좌표. 유효 범위는 0 이상 80 미만입니다.
 * @param dentition - 조회할 치열. 기본값은 영구치이며 유치 격자는 각 행 가운데에 정렬됩니다.
 * @returns 해당 위치의 FDI 코드. 범위 밖, 비유한 좌표 또는 유치 행의 빈 가장자리 열이면 undefined.
 *
 * @example
 * ```ts
 * getToothAtPoint(0, 0); // 18
 * getToothAtPoint(0, 0, "primary"); // undefined
 * ```
 */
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
