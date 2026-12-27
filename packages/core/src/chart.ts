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

/** 공통 격자 SVG의 viewBox 속성값. 왼쪽 위 원점과 320 × 80 논리 크기를 사용합니다. */
export const CHART_VIEW_BOX = `0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`;
/** 공통 격자의 수평·수직 중앙선을 그리는 SVG 경로 데이터. */
export const CHART_AXES = `M 0 ${CHART_HEIGHT / 2} H ${CHART_WIDTH} M ${CHART_WIDTH / 2} 0 V ${CHART_HEIGHT}`;

/**
 * 격자 차트의 표시 모드, 치수, 접근성 이름과 CSS 값을 결정합니다.
 *
 * FDI는 요청한 렌더러를 사용합니다. Universal은 상호작용을 활성화한 SVG일 때만
 * 격자로 표시하고, 그 외에는 선택 범위 텍스트로 표시합니다.
 *
 * @param options - 표기법, 렌더러 및 화면 표시 설정.
 * @param interactive - 호출자가 치아 활성화 처리를 요청했는지 여부.
 * @returns 실제 표시 모드, 글리프 크기, 표시 치수, 접근성 이름 및 시각 스타일 값.
 */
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

/**
 * 격자에 그릴 글리프와 키보드·포인터로 활성화할 대상의 데이터를 만듭니다.
 *
 * 상호작용 모드에서는 표시 치아가 있는 칸은 그 FDI 코드를 사용하고 빈 칸은
 * 해당 위치의 영구치 코드를 사용합니다. 결손 칸도 활성화할 수 있으며 눌림 상태는 false입니다.
 *
 * @param options - 표시 표기법과 선택 및 결손 FDI 코드.
 * @param interactive - 활성화 대상을 생성할지 여부. 이 모드에서 Universal 글리프와 대상 이름을 적용합니다.
 * @returns 글리프 배열과 활성화 대상 배열. 상호작용을 끄면 FDI 글리프와 빈 대상 배열을 반환합니다.
 */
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

/**
 * 선택한 치아의 Universal 범위 문자열을 생성합니다.
 *
 * @param options - 선택한 FDI 코드 목록을 담은 차트 옵션. 선택 목록만 사용합니다.
 * @returns Universal 범위 문자열. 선택한 치아가 없으면 빈 문자열.
 */
export function universalChartText({ selected = [] }: ChartOptions): string {
  return formatToothRange(selected, "UNIVERSAL");
}

/**
 * Enter 키 또는 공백 키로 차트의 치아 활성화를 처리합니다.
 *
 * @param event - 키 이름과 preventDefault를 제공하는 키보드 이벤트.
 * @param activate - 지원 키에서 브라우저 기본 동작을 막은 후 호출할 함수.
 * @returns 반환값은 없습니다. 나머지 키는 그대로 통과시킵니다.
 */
export function activateTooth(event: Pick<KeyboardEvent, "key" | "preventDefault">, activate: () => void): void {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    activate();
  }
}
