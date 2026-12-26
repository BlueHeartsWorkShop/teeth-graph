import { AXIS_STROKE, buildFdiGridCells, CHART_HEIGHT, CHART_WIDTH, FONT_SIZE } from "./grid.js";
import type { FdiCanvasRenderOptions } from "./types.js";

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

/** Paint the CSS-sized canvas and keep its backing store in sync with layout and pixel ratio. */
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
