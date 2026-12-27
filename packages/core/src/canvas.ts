import { AXIS_STROKE, buildFdiGridCells, CHART_HEIGHT, CHART_WIDTH, FONT_SIZE } from "./grid.js";
import type { FdiCanvasRenderOptions } from "./types.js";

/**
 * FDI 구분선과 치아 글리프를 Canvas 2D 백킹 스토어에 한 번 그립니다.
 *
 * 논리적 크기에 픽셀 비율을 곱해 반올림하고, 320 × 80 좌표계를 백킹 스토어에 맞춥니다.
 * 2D 컨텍스트를 얻을 수 없거나 계산한 크기의 한 축이 0이면 그리기를 건너뜁니다.
 * CSS 크기는 호출자가 관리하며, 이 렌더러는 클릭 대상을 만들지 않습니다.
 *
 * @param options - 대상 Canvas, 논리 크기, 픽셀 비율, 색상 및 FDI 데이터.
 * @returns 반환값은 없습니다. 대상 Canvas의 픽셀과 필요 시 백킹 스토어 치수를 갱신합니다.
 */
export function renderFdiCanvas({
  canvas,
  width = CHART_WIDTH,
  height = CHART_HEIGHT,
  devicePixelRatio = canvas.ownerDocument.defaultView?.devicePixelRatio ?? 1,
  foreground = "#000000",
  background = "transparent",
  selected,
  missing,
}: FdiCanvasRenderOptions): void {
  const context = canvas.getContext("2d");
  if (!context) return;

  const ratio = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const pixelWidth = Number.isFinite(width) ? Math.max(0, Math.round(width * ratio)) : 0;
  const pixelHeight = Number.isFinite(height) ? Math.max(0, Math.round(height * ratio)) : 0;
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  if (pixelWidth === 0 || pixelHeight === 0) return;

  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, pixelWidth, pixelHeight);
  context.setTransform(pixelWidth / CHART_WIDTH, 0, 0, pixelHeight / CHART_HEIGHT, 0, 0);

  context.fillStyle = background;
  context.fillRect(0, 0, CHART_WIDTH, CHART_HEIGHT);

  const midX = CHART_WIDTH / 2;
  const midY = CHART_HEIGHT / 2;
  context.beginPath();
  context.moveTo(0, midY);
  context.lineTo(CHART_WIDTH, midY);
  context.moveTo(midX, 0);
  context.lineTo(midX, CHART_HEIGHT);
  context.lineWidth = AXIS_STROKE;
  context.strokeStyle = foreground;
  context.stroke();

  context.font = `bold ${FONT_SIZE}px ui-monospace, monospace`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = foreground;
  for (const { symbol, x, y } of buildFdiGridCells(selected, missing)) {
    context.fillText(symbol, x, y);
  }
  context.restore();
}

/**
 * 계산된 CSS 크기와 전경색으로 FDI Canvas를 그리고 크기 변경에 맞춰 다시 그립니다.
 *
 * 초기 그리기 후 요소 크기와 소유 창의 resize 이벤트를 관찰합니다. ResizeObserver가
 * 없으면 창 이벤트만 사용하며, 소유 창이 없으면 그리거나 구독하지 않습니다.
 *
 * @param canvas - CSS 크기와 전경색이 적용된 대상 Canvas.
 * @param options - 다시 그릴 때 사용할 선택 및 결손 FDI 코드 목록.
 * @returns 크기 관찰과 창 이벤트를 해제하는 함수. 소유 창이 없으면 아무 동작도 하지 않는 함수.
 */
export function observeFdiCanvas(
  canvas: HTMLCanvasElement,
  { selected, missing }: Pick<import("./types.js").ChartOptions, "selected" | "missing">,
): () => void {
  const view = canvas.ownerDocument.defaultView;
  if (!view) return () => {};

  const draw = () => {
    const { color, width, height } = view.getComputedStyle(canvas);
    renderFdiCanvas({
      canvas,
      width: Number.parseFloat(width),
      height: Number.parseFloat(height),
      foreground: color,
      selected,
      missing,
    });
  };

  draw();
  const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(draw);
  observer?.observe(canvas);
  view.addEventListener("resize", draw);
  return () => {
    observer?.disconnect();
    view.removeEventListener("resize", draw);
  };
}
