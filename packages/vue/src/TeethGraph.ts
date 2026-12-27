import {
  AXIS_STROKE,
  activateTooth,
  CELL_HEIGHT,
  CELL_WIDTH,
  CHART_AXES,
  CHART_VIEW_BOX,
  type ChartOptions,
  type ChartRenderer,
  chartCells,
  chartPresentation,
  type DentalNotation,
  type FdiTooth,
  observeFdiCanvas,
  universalChartText,
} from "@blueheartsworkshop/teeth-graph";
import { defineComponent, getCurrentInstance, h, type PropType, ref, watchPostEffect } from "vue";

/** Vue 격자 차트와 표기법 고정 래퍼에서 공유하는 런타임 prop 정의. */
export const chartProps = {
  /** 요청할 격자 렌더러. 기본값은 "svg"입니다. */
  renderer: String as PropType<ChartRenderer>,
  /** 선택으로 표시할 FDI 코드 배열. Universal 텍스트의 범위에도 사용합니다. */
  selected: Array as PropType<readonly FdiTooth[]>,
  /** 결손으로 표시할 FDI 코드 배열. 같은 격자 위치의 선택 글리프보다 우선합니다. */
  missing: Array as PropType<readonly FdiTooth[]>,
  /** 표시 너비(px). SVG와 Canvas의 기본값은 160입니다. */
  width: Number,
  /** 표시 높이(px). SVG와 Canvas의 기본값은 40입니다. */
  height: Number,
  /** 기본 CSS 변수 대신 사용할 전경색. */
  foreground: String,
  /** 기본 CSS 변수 대신 사용할 배경색. */
  background: String,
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
  },
  setup(props, { emit }) {
    const instance = getCurrentInstance();
    const canvas = ref<HTMLCanvasElement>();

    watchPostEffect((onCleanup) => {
      const element = canvas.value;
      // Read size and color so that changing them repaints.
      const { selected, missing } = props;
      void [props.width, props.height, props.foreground];
      if (element) onCleanup(observeFdiCanvas(element, { selected, missing }));
    });

    return () => {
      const options = props as ChartOptions;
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
      const common = { class: "tg", "aria-label": label };

      if (surface === "text") return h("span", { ...common, style: box, role: "img" }, universalChartText(options));
      if (surface === "canvas") return h("canvas", { ...common, ref: canvas, style: box, role: "img" });

      const { cells, targets } = chartCells(options, interactive);
      return h(
        "svg",
        { ...common, style, width, height, viewBox: CHART_VIEW_BOX, role: interactive ? "group" : "img" },
        [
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
        ],
      );
    };
  },
});
