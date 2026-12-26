import {
  buildFdiGridCells,
  CELL_HEIGHT,
  CELL_WIDTH,
  CHART_HEIGHT,
  CHART_WIDTH,
  FONT_SIZE,
  getToothAtPoint,
} from "./grid.js";
import { fdiToUniversal } from "./numbering.js";
import { describeTeethGraph, formatToothRange } from "./ranges.js";
import type { ChartOptions } from "./types.js";

const UNIVERSAL_FONT_SIZE = 14;

export const CHART_VIEW_BOX = `0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`;
export const CHART_AXES = `M 0 ${CHART_HEIGHT / 2} H ${CHART_WIDTH} M ${CHART_WIDTH / 2} 0 V ${CHART_HEIGHT}`;

export function chartPresentation(options: ChartOptions, interactive: boolean) {
  const { notation = "FDI", renderer = "svg", selected, missing, ariaLabel, foreground, background } = options;
  const universal = notation === "UNIVERSAL";
  const surface = universal && !(interactive && renderer === "svg") ? "text" : renderer;
  return {
    surface,
    // Two-digit Universal codes need a smaller size to fit in a cell.
    glyphSize: universal ? UNIVERSAL_FONT_SIZE : FONT_SIZE,
    width: options.width ?? (surface === "text" ? undefined : 160),
    height: options.height ?? (surface === "text" ? undefined : 40),
    label: ariaLabel ?? describeTeethGraph({ notation, selected, missing }),
    color: foreground ?? "var(--tg-fg, #171717)",
    backgroundColor: background ?? "var(--tg-bg, transparent)",
    fontFamily: "var(--tg-font-family, ui-monospace, monospace)",
  };
}

export function chartCells({ selected, missing, notation }: ChartOptions, interactive: boolean) {
  const cells = buildFdiGridCells(selected, missing);
  if (!interactive) return { cells, targets: [] };
  const byPosition = new Map(cells.map((cell) => [cell.key, cell]));
  const targets = [];
  for (let y = 0; y < CHART_HEIGHT; y += CELL_HEIGHT) {
    for (let x = 0; x < CHART_WIDTH; x += CELL_WIDTH) {
      const key = `${y / CELL_HEIGHT}:${x / CELL_WIDTH}`;
      const cell = byPosition.get(key);
      const tooth = cell?.tooth ?? getToothAtPoint(x, y);
      if (tooth === undefined) continue;
      const code = notation === "UNIVERSAL" ? fdiToUniversal(tooth) : tooth;
      targets.push({
        key,
        x,
        y,
        tooth,
        label: `Tooth ${code}${cell?.kind === "missing" ? ", missing" : ""}`,
        pressed: cell !== undefined && cell.kind !== "missing",
      });
    }
  }
  return {
    cells:
      notation === "UNIVERSAL"
        ? cells.map((cell) => ({ ...cell, symbol: cell.kind === "missing" ? cell.symbol : fdiToUniversal(cell.tooth) }))
        : cells,
    targets,
  };
}

export function universalChartText({ selected = [] }: ChartOptions): string {
  return formatToothRange(selected, "UNIVERSAL");
}

export function activateTooth(event: Pick<KeyboardEvent, "key" | "preventDefault">, activate: () => void): void {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    activate();
  }
}
