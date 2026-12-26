import {
  AXIS_STROKE,
  activateTooth,
  CELL_HEIGHT,
  CELL_WIDTH,
  CHART_AXES,
  CHART_VIEW_BOX,
  type ChartOptions,
  chartCells,
  chartPresentation,
  type FdiTooth,
  getThemeClassName,
  observeFdiCanvas,
  universalChartText,
} from "@blueheartsworkshop/teeth-graph";
import { type CSSProperties, type ReactElement, useEffect, useRef } from "react";

export interface TeethGraphProps extends ChartOptions {
  className?: string | undefined;
  style?: CSSProperties | undefined;
  /** Called with the FDI code. Providing it makes the SVG chart interactive. */
  onToothClick?: ((tooth: FdiTooth) => void) | undefined;
}

export function TeethGraph(props: TeethGraphProps): ReactElement {
  const { className, style, onToothClick, selected, missing, theme } = props;
  const interactive = onToothClick !== undefined;
  const { surface, width, height, label, color, backgroundColor, fontFamily, glyphSize } = chartPresentation(
    props,
    interactive,
  );
  const canvas = useRef<HTMLCanvasElement>(null);
  const themeClass = getThemeClassName(theme);
  const classes = ["tg", themeClass, className].filter(Boolean).join(" ");
  const css: CSSProperties = { color, backgroundColor, fontFamily, ...style };

  // biome-ignore lint/correctness/useExhaustiveDependencies: size and color changes require a repaint.
  useEffect(() => {
    if (surface !== "canvas" || !canvas.current) return;
    return observeFdiCanvas(canvas.current, { selected, missing });
  }, [surface, selected, missing, width, height, color]);

  if (surface === "text") {
    return (
      <span className={classes} style={{ width, height, ...css }} role="img" aria-label={label}>
        {universalChartText(props)}
      </span>
    );
  }

  if (surface === "canvas") {
    return <canvas ref={canvas} className={classes} style={{ width, height, ...css }} role="img" aria-label={label} />;
  }

  const { cells, targets } = chartCells(props, interactive);
  return (
    <svg
      className={classes}
      style={css}
      width={width}
      height={height}
      viewBox={CHART_VIEW_BOX}
      role={interactive ? "group" : "img"}
      aria-label={label}
    >
      {targets.map((target) => (
        // biome-ignore lint/a11y/useSemanticElements: SVG has no native button element.
        <rect
          key={target.key}
          className="tg__target"
          data-tooth={target.tooth}
          x={target.x}
          y={target.y}
          width={CELL_WIDTH}
          height={CELL_HEIGHT}
          fill="transparent"
          role="button"
          tabIndex={0}
          aria-label={target.label}
          aria-pressed={target.pressed}
          onClick={() => onToothClick?.(target.tooth)}
          onKeyDown={(event) => activateTooth(event, () => onToothClick?.(target.tooth))}
        />
      ))}
      <path
        className="tg__axes"
        d={CHART_AXES}
        fill="none"
        stroke="currentColor"
        strokeWidth={AXIS_STROKE}
        pointerEvents="none"
      />
      {cells.map((cell) => (
        <text
          key={cell.key}
          className="tg__glyph"
          data-kind={cell.kind}
          x={cell.x}
          y={cell.y}
          fill="currentColor"
          fontSize={glyphSize}
          fontWeight="bold"
          textAnchor="middle"
          dominantBaseline="central"
          pointerEvents="none"
        >
          {cell.symbol}
        </text>
      ))}
    </svg>
  );
}
