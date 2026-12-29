import {
  AXIS_STROKE,
  activateTooth,
  CELL_HEIGHT,
  CELL_WIDTH,
  CHART_AXES,
  CHART_VIEW_BOX,
  type ChartOptions,
  type ChartRenderer,
  type ChartTheme,
  chartCells,
  chartPresentation,
  createTeethChartFromSpec,
  type DentalNotation,
  type FdiTooth,
  getThemeClassName,
  observeFdiCanvas,
  type SupernumeraryTooth,
  type TeethChartSpec,
  universalChartText,
} from "@blueheartsworkshop/teeth-graph";
import {
  computed,
  defineComponent,
  getCurrentInstance,
  h,
  mergeProps,
  type PropType,
  ref,
  type VNode,
  watchPostEffect,
} from "vue";

const BADGE_STYLE =
  "margin: 0 0.15em; padding: 0 0.35em; border: 1px solid currentcolor; border-radius: 0.35em; font: inherit; color: inherit; background: transparent";

/** Vue 격자 차트와 표기법 고정 래퍼에서 공유하는 런타임 prop 정의. */
export const chartProps = {
  /** 선언형 YAML 문자열 또는 TeethChartSpec 객체. 명시적 prop이 있으면 spec 값보다 우선합니다. */
  spec: [String, Object] as PropType<string | TeethChartSpec>,
  /** 요청할 격자 렌더러. 기본값은 "svg"입니다. */
  renderer: String as PropType<ChartRenderer>,
  /** 선택으로 표시할 FDI 코드 배열. Universal 텍스트의 범위에도 사용합니다. */
  selected: Array as PropType<readonly FdiTooth[]>,
  /** 결손으로 표시할 FDI 코드 배열. 같은 격자 위치의 선택 글리프보다 우선합니다. */
  missing: Array as PropType<readonly FdiTooth[]>,
  /** 차트 뒤의 목록과 접근성 요약에 표시할 과잉치. 비어 있으면 목록을 렌더링하지 않습니다. */
  supernumerary: Array as PropType<readonly SupernumeraryTooth[]>,
  /** 표시 너비(px). SVG와 Canvas의 기본값은 160입니다. */
  width: Number,
  /** 표시 높이(px). SVG와 Canvas의 기본값은 40입니다. */
  height: Number,
  /** 기본 CSS 변수 대신 사용할 전경색. */
  foreground: String,
  /** 기본 CSS 변수 대신 사용할 배경색. */
  background: String,
  /** 적용할 프리셋 테마 식별자. */
  theme: String as PropType<ChartTheme>,
  /** 기본 표기법·선택·결손 요약을 대체할 접근성 이름. */
  ariaLabel: String,
};

/**
 * FDI 또는 Universal을 표시하는 Vue 격자 차트.
 *
 * `toothClick` 리스너가 있는 SVG에서 클릭, Enter 또는 Space로 각 칸을 활성화하면
 * FDI 코드가 전달됩니다. 선택 상태는 호출자가 관리합니다. Canvas는 읽기 전용이며
 * Universal 표기는 상호작용을 활성화한 SVG 외에는 선택 범위 텍스트로 표시됩니다.
 *
 * `supernumerary`가 있으면 차트 뒤에 과잉치 목록을 표시하며, `supernumeraryClick` 리스너가 있으면
 * 각 항목이 버튼이 됩니다. class와 style 등의 속성은 차트 요소에 적용됩니다.
 *
 * @example
 * ```vue
 * <TeethGraph notation="UNIVERSAL" :selected="[11]" @tooth-click="handleTooth" />
 * ```
 */
export const TeethGraph = defineComponent({
  name: "TeethGraph",
  props: { notation: String as PropType<DentalNotation>, ...chartProps },
  emits: {
    toothClick: (tooth: FdiTooth) => Number.isInteger(tooth),
    supernumeraryClick: (tooth: SupernumeraryTooth) => typeof tooth.id === "string",
  },
  // The root becomes a fragment when the strip is shown, so attributes are applied to the chart by hand.
  inheritAttrs: false,
  setup(props, { attrs, emit }) {
    const instance = getCurrentInstance();
    const canvas = ref<HTMLCanvasElement>();
    const resolved = computed(() => (props.spec !== undefined ? createTeethChartFromSpec(props.spec) : undefined));

    watchPostEffect((onCleanup) => {
      const element = canvas.value;
      // Read size and color so that changing them repaints.
      const { selected, missing } = props;
      void [props.width, props.height, props.foreground];
      if (element) onCleanup(observeFdiCanvas(element, { selected, missing }));
    });

    return () => {
      const specState = resolved.value;
      const supernumerary = props.supernumerary ?? specState?.supernumeraries;
      const theme = props.theme ?? specState?.theme;
      const options: ChartOptions = {
        ...props,
        notation: props.notation ?? specState?.notation,
        renderer: props.renderer ?? specState?.renderer,
        theme,
        supernumerary,
      };
      const interactive = instance?.vnode.props?.onToothClick !== undefined;
      const { surface, width, height, label, color, backgroundColor, fontFamily, glyphSize } = chartPresentation(
        options,
        interactive,
      );
      const style = { color, backgroundColor, fontFamily };
      const box = {
        ...style,
        ...(width === undefined ? {} : { width: `${width}px` }),
        ...(height === undefined ? {} : { height: `${height}px` }),
      };
      const themeClass = getThemeClassName(theme);
      const common = { class: ["tg", themeClass].filter(Boolean).join(" "), "aria-label": label };

      const withStrip = (chart: VNode) => {
        if (!supernumerary?.length) return chart;
        const clickable = instance?.vnode.props?.onSupernumeraryClick !== undefined;
        const badges = supernumerary.map((tooth) =>
          h(
            clickable ? "button" : "span",
            {
              key: tooth.id,
              "data-supernumerary-id": tooth.id,
              style: `${BADGE_STYLE}${tooth.selected ? "; text-decoration: underline" : ""}`,
              ...(clickable
                ? {
                    type: "button",
                    "aria-pressed": String(tooth.selected ?? false),
                    onClick: () => emit("supernumeraryClick", tooth),
                  }
                : {}),
            },
            tooth.label ?? tooth.id,
          ),
        );
        const strip = {
          class: ["tg", "tg__supernumerary", themeClass].filter(Boolean).join(" "),
          role: "group",
          "aria-label": "Supernumerary teeth",
          style,
        };
        return [chart, h("span", strip, badges)];
      };

      if (surface === "text") {
        const text = universalChartText(options);
        return withStrip(h("span", mergeProps({ ...common, style: box, role: "img" }, attrs), text));
      }
      if (surface === "canvas") {
        return withStrip(h("canvas", mergeProps({ ...common, ref: canvas, style: box, role: "img" }, attrs)));
      }

      const { cells, targets } = chartCells(options, interactive);
      const root = { ...common, style, width, height, viewBox: CHART_VIEW_BOX, role: interactive ? "group" : "img" };
      const chart = h("svg", mergeProps(root, attrs), [
        ...targets.map((target) =>
          h("rect", {
            key: target.key,
            class: "tg__target",
            "data-tooth": target.tooth,
            x: target.x,
            y: target.y,
            width: CELL_WIDTH,
            height: CELL_HEIGHT,
            fill: "transparent",
            role: "button",
            tabindex: 0,
            "aria-label": target.label,
            "aria-pressed": String(target.pressed),
            onClick: () => emit("toothClick", target.tooth),
            onKeydown: (event: KeyboardEvent) => activateTooth(event, () => emit("toothClick", target.tooth)),
          }),
        ),
        h("path", {
          class: "tg__axes",
          d: CHART_AXES,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": AXIS_STROKE,
          "pointer-events": "none",
        }),
        ...cells.map((cell) =>
          h(
            "text",
            {
              key: cell.key,
              class: "tg__glyph",
              "data-kind": cell.kind,
              x: cell.x,
              y: cell.y,
              fill: "currentColor",
              "font-size": glyphSize,
              "font-weight": "bold",
              "text-anchor": "middle",
              "dominant-baseline": "central",
              "pointer-events": "none",
              "aria-hidden": "true",
            },
            cell.symbol,
          ),
        ),
      ]);
      return withStrip(chart);
    };
  },
});
