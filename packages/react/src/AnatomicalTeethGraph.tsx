import {
  type AnatomicalLayout,
  activateTooth,
  buildAnatomicalChart,
  type ChartTheme,
  createTeethChartFromSpec,
  type DentalNotation,
  type Dentition,
  describeTeethGraph,
  type FdiTooth,
  getThemeClassName,
  type SupernumeraryTooth,
  type TeethChartSpec,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import { type CSSProperties, type KeyboardEvent, type ReactElement, useMemo } from "react";

/** React 해부학 차트의 배치, 치열, 표시 상태, SVG 크기 및 상호작용 설정. */
export interface AnatomicalTeethGraphProps {
  /** 선언형 YAML 문자열 또는 TeethChartSpec 객체. 명시적 prop이 있으면 spec 값보다 우선합니다. */
  spec?: string | TeethChartSpec | undefined;
  /** 치열궁 또는 직선 행 배치. 기본값은 "arch"입니다. */
  layout?: AnatomicalLayout | undefined;
  /** 표시할 치열. 기본값은 "permanent"입니다. */
  dentition?: Dentition | undefined;
  /** 표시 레이블의 표기법. 기본값은 "FDI"입니다. 치아 데이터와 콜백은 FDI 코드를 사용합니다. */
  notation?: DentalNotation | undefined;
  /** SVG에 적용할 차트 CSS 테마. */
  theme?: ChartTheme | undefined;
  /** 선택으로 표시할 FDI 코드. 결손 치아도 선택 상태를 가질 수 있습니다. */
  selected?: readonly FdiTooth[] | undefined;
  /** 결손으로 표시할 FDI 코드. 상태 맵에서 지정한 해당 치아 상태보다 우선합니다. */
  missing?: readonly FdiTooth[] | undefined;
  /** FDI 코드별 표시 상태. 별도 상태가 없으면 healthy입니다. */
  statuses?: ToothStatusMap | undefined;
  /** 지정한 악궁에 배치할 과잉치 목록. */
  supernumerary?: readonly SupernumeraryTooth[] | undefined;
  /** SVG width 속성값. 생략하면 모델의 너비를 사용합니다. */
  width?: number | string | undefined;
  /** SVG height 속성값. 생략하면 모델의 높이를 사용합니다. */
  height?: number | string | undefined;
  /** 선택, 결손 및 과잉치 목록으로 생성한 기본 접근성 이름을 대체할 문자열. */
  ariaLabel?: string | undefined;
  /** SVG의 기본 클래스에 덧붙일 CSS 클래스. */
  className?: string | undefined;
  /** SVG 루트에 적용할 React 인라인 스타일. */
  style?: CSSProperties | undefined;
  /** SVG 치아를 클릭하거나 Enter 또는 Space로 활성화할 때 FDI 코드로 호출하는 함수. */
  onToothClick?: ((tooth: FdiTooth) => void) | undefined;
  /** 과잉치를 클릭하거나 Enter 또는 Space로 활성화할 때 원본 과잉치 데이터로 호출하는 함수. */
  onSupernumeraryClick?: ((tooth: SupernumeraryTooth) => void) | undefined;
}

/**
 * 지정한 치열과 과잉치를 치열궁 또는 직선 행의 해부학 SVG로 렌더링합니다.
 *
 * 결손 치아는 위치에 남아 ×로 표시됩니다. 콜백을 제공하면 결손 치아를 포함한 모든
 * 치아를 클릭, Enter 또는 Space로 활성화할 수 있습니다. 선택 상태는 호출자가 관리합니다.
 *
 * @param props - 배치, 치열, 레이블, FDI 상태 데이터, 스타일 및 활성화 콜백.
 * @returns 정적 이미지 또는 상호작용 가능한 치아 그룹 역할을 갖는 SVG 요소.
 *
 * @example
 * ```tsx
 * <AnatomicalTeethGraph layout="linear" missing={[11]} statuses={{ 21: "filled" }} />
 * ```
 */
export function AnatomicalTeethGraph(props: AnatomicalTeethGraphProps): ReactElement {
  const {
    spec,
    layout = "arch",
    selected,
    missing,
    width,
    height,
    ariaLabel,
    className,
    style,
    onToothClick,
    onSupernumeraryClick,
  } = props;

  const resolved = useMemo(() => (spec !== undefined ? createTeethChartFromSpec(spec) : undefined), [spec]);
  const dentition = props.dentition ?? resolved?.dentition ?? "permanent";
  const notation = props.notation ?? resolved?.notation ?? "FDI";
  const theme = props.theme ?? resolved?.theme;
  const statuses = props.statuses ?? resolved?.statuses;
  const supernumerary = props.supernumerary ?? resolved?.supernumeraries;

  const model = buildAnatomicalChart({ layout, dentition, notation, selected, missing, statuses, supernumerary });
  const interactive = onToothClick !== undefined;
  const themeClass = getThemeClassName(theme);
  const classes = ["tg", "tg-anatomical", themeClass, className].filter(Boolean).join(" ");
  const label = ariaLabel ?? describeTeethGraph({ notation, selected, missing, supernumerary });

  return (
    <svg
      className={classes}
      style={style}
      width={width ?? model.width}
      height={height ?? model.height}
      viewBox={model.viewBox}
      role={interactive || onSupernumeraryClick !== undefined ? "group" : "img"}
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
      {model.supernumerary.map((cell) => {
        const transform = `translate(${cell.x} ${cell.y}) rotate(${cell.rotation}) scale(${cell.scaleX} ${cell.scaleY})`;
        const interaction = onSupernumeraryClick && {
          role: "button",
          tabIndex: 0,
          "aria-label": `Supernumerary tooth ${cell.label}${cell.status !== "healthy" ? `, ${cell.status}` : ""}`,
          "aria-pressed": cell.selected,
          onClick: () => onSupernumeraryClick(cell.source),
          onKeyDown: (event: KeyboardEvent<SVGGElement>) =>
            activateTooth(event, () => onSupernumeraryClick(cell.source)),
        };
        return (
          <g key={cell.id}>
            <g
              className="tg-anatomical__tooth tg-anatomical__supernumerary"
              data-supernumerary-id={cell.id}
              data-supernumerary-kind={cell.kind}
              data-status={cell.status}
              data-selected={cell.selected ? "true" : undefined}
              data-missing={cell.missing ? "true" : undefined}
              transform={transform}
              {...interaction}
            >
              <path className="tg-anatomical__crown" d={cell.crownPath} />
              <path className="tg-anatomical__detail" d={cell.detailPath} />
              {cell.missing && <path className="tg-anatomical__missing-x" d="M -6,-6 L 6,6 M 6,-6 L -6,6" />}
            </g>
            <text className="tg-anatomical__label" x={cell.labelX} y={cell.labelY}>
              {cell.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
