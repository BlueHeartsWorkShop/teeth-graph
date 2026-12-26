import {
  type AnatomicalLayout,
  activateTooth,
  buildAnatomicalChart,
  type ChartTheme,
  type DentalNotation,
  type Dentition,
  describeTeethGraph,
  type FdiTooth,
  getThemeClassName,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import type { CSSProperties, ReactElement } from "react";

export interface AnatomicalTeethGraphProps {
  layout?: AnatomicalLayout | undefined;
  dentition?: Dentition | undefined;
  notation?: DentalNotation | undefined;
  theme?: ChartTheme | undefined;
  selected?: readonly FdiTooth[] | undefined;
  missing?: readonly FdiTooth[] | undefined;
  statuses?: ToothStatusMap | undefined;
  width?: number | string | undefined;
  height?: number | string | undefined;
  ariaLabel?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  onToothClick?: ((tooth: FdiTooth) => void) | undefined;
}

export function AnatomicalTeethGraph(props: AnatomicalTeethGraphProps): ReactElement {
  const {
    layout = "arch",
    dentition = "permanent",
    notation = "FDI",
    theme,
    selected,
    missing,
    statuses,
    width,
    height,
    ariaLabel,
    className,
    style,
    onToothClick,
  } = props;

  const model = buildAnatomicalChart({ layout, dentition, notation, selected, missing, statuses });
  const interactive = onToothClick !== undefined;
  const themeClass = getThemeClassName(theme);
  const classes = ["tg", "tg-anatomical", themeClass, className].filter(Boolean).join(" ");
  const label = ariaLabel ?? describeTeethGraph({ notation, selected, missing });

  return (
    <svg
      className={classes}
      style={style}
      width={width ?? model.width}
      height={height ?? model.height}
      viewBox={model.viewBox}
      role={interactive ? "group" : "img"}
      aria-label={label}
    >
      <path className="tg-anatomical__gum" d={model.upperGumPath} />
      <path className="tg-anatomical__gum" d={model.lowerGumPath} />
      <line
        className="tg-anatomical__midline"
        x1={model.width / 2}
        y1={14}
        x2={model.width / 2}
        y2={model.height - 14}
      />
      <line
        className="tg-anatomical__midline"
        x1={18}
        y1={model.height / 2}
        x2={model.width - 18}
        y2={model.height / 2}
      />
      {model.teeth.map((cell) => {
        const toothLabel = `Tooth ${cell.code}${cell.status !== "healthy" ? `, ${cell.status}` : ""}`;
        const transform = `translate(${cell.x} ${cell.y}) rotate(${cell.rotation}) scale(${cell.scaleX} ${cell.scaleY})`;
        const toothShapes = (
          <>
            <path className="tg-anatomical__crown" d={cell.crownPath} />
            <path className="tg-anatomical__detail" d={cell.detailPath} />
            {cell.missing && <path className="tg-anatomical__missing-x" d="M -6,-6 L 6,6 M 6,-6 L -6,6" />}
          </>
        );
        return (
          <g key={cell.tooth}>
            {interactive ? (
              // biome-ignore lint/a11y/useSemanticElements: SVG has no native button element.
              <g
                className="tg-anatomical__tooth"
                data-tooth={cell.tooth}
                data-kind={cell.kind}
                data-status={cell.status}
                data-selected={cell.selected ? "true" : undefined}
                data-missing={cell.missing ? "true" : undefined}
                transform={transform}
                role="button"
                tabIndex={0}
                aria-label={toothLabel}
                aria-pressed={cell.selected}
                onClick={() => onToothClick?.(cell.tooth)}
                onKeyDown={(event) => activateTooth(event, () => onToothClick?.(cell.tooth))}
              >
                {toothShapes}
              </g>
            ) : (
              <g
                className="tg-anatomical__tooth"
                data-tooth={cell.tooth}
                data-kind={cell.kind}
                data-status={cell.status}
                data-selected={cell.selected ? "true" : undefined}
                data-missing={cell.missing ? "true" : undefined}
                transform={transform}
              >
                {toothShapes}
              </g>
            )}
            <text
              className="tg-anatomical__label"
              data-primary={cell.primary ? "true" : undefined}
              x={cell.labelX}
              y={cell.labelY}
            >
              {cell.code}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
