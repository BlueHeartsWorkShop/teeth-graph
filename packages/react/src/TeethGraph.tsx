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
  createTeethChartFromSpec,
  type FdiTooth,
  getThemeClassName,
  observeFdiCanvas,
  type SupernumeraryTooth,
  type TeethChartSpec,
  universalChartText,
} from "@blueheartsworkshop/teeth-graph";
import { type CSSProperties, type ReactElement, useEffect, useMemo, useRef } from "react";

/** React 격자 차트의 공통 옵션, 루트 요소 스타일 및 치아 활성화 콜백. */
export interface TeethGraphProps extends ChartOptions {
  /** 선언형 YAML 문자열 또는 TeethChartSpec 객체. 명시적 prop이 있으면 spec 값보다 우선합니다. */
  spec?: string | TeethChartSpec | undefined;
  /** 차트 루트의 기본 클래스에 덧붙일 CSS 클래스. */
  className?: string | undefined;
  /** 차트 루트의 기본 인라인 스타일을 덮어쓸 React 스타일 객체. */
  style?: CSSProperties | undefined;
  /** SVG 칸을 클릭하거나 Enter 또는 Space로 활성화할 때 FDI 코드로 호출하는 함수. 선택 상태는 호출자가 관리합니다. */
  onToothClick?: ((tooth: FdiTooth) => void) | undefined;
  /** 과잉치 버튼을 활성화할 때 원본 과잉치 데이터로 호출하는 함수. 선택 상태는 호출자가 관리합니다. */
  onSupernumeraryClick?: ((tooth: SupernumeraryTooth) => void) | undefined;
}

/**
 * FDI 또는 Universal 표기로 컴팩트한 React 치아 차트를 렌더링합니다.
 *
 * SVG에서 콜백을 제공하면 각 칸을 클릭, Enter 또는 Space로 활성화할 수 있습니다.
 * Canvas는 읽기 전용입니다. Universal 표기는 상호작용을 활성화한 SVG에서 개별 코드를
 * 표시하며, 그 외에는 선택 치아의 범위 텍스트를 표시합니다.
 *
 * @param props - 렌더링, 접근성, 스타일 및 FDI 치아 데이터.
 * @returns 표시 모드에 해당하는 차트와 과잉치가 있을 때 그 목록.
 *
 * @example
 * ```tsx
 * <TeethGraph notation="UNIVERSAL" selected={[11]} onToothClick={(tooth) => console.log(tooth)} />
 * ```
 */
export function TeethGraph(props: TeethGraphProps): ReactElement {
  const { spec, onSupernumeraryClick } = props;
  const resolved = useMemo(() => (spec !== undefined ? createTeethChartFromSpec(spec) : undefined), [spec]);
  const notation = props.notation ?? resolved?.notation;
  const renderer = props.renderer ?? resolved?.renderer;
  const theme = props.theme ?? resolved?.theme;
  const supernumerary = props.supernumerary ?? resolved?.supernumeraries;
  const merged: TeethGraphProps = {
    ...props,
    notation,
    renderer,
    theme,
    supernumerary,
  };

  return (
    <>
      <TeethGraphSurface {...merged} />
      {supernumerary && supernumerary.length > 0 && (
        <section
          className={["tg", "tg__supernumerary", getThemeClassName(theme)].filter(Boolean).join(" ")}
          aria-label="Supernumerary teeth"
        >
          {supernumerary.map((tooth) => {
            const { id, label = id, status = "healthy", selected = false } = tooth;
            return onSupernumeraryClick ? (
              <button
                key={id}
                type="button"
                data-supernumerary-id={id}
                aria-label={`Supernumerary tooth ${label}${status !== "healthy" ? `, ${status}` : ""}`}
                aria-pressed={selected}
                onClick={() => onSupernumeraryClick(tooth)}
              >
                {label}
              </button>
            ) : (
              <span key={id} data-supernumerary-id={id}>
                {label}
              </span>
            );
          })}
        </section>
      )}
    </>
  );
}

function TeethGraphSurface(props: TeethGraphProps): ReactElement {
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
        // biome-ignore lint/a11y/noAriaHiddenOnFocusable: SVG text glyph is decorative and non-focusable.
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
          aria-hidden="true"
        >
          {cell.symbol}
        </text>
      ))}
    </svg>
  );
}
