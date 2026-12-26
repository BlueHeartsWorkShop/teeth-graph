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

export const chartProps = {
  renderer: String as PropType<ChartRenderer>,
  selected: Array as PropType<readonly FdiTooth[]>,
  missing: Array as PropType<readonly FdiTooth[]>,
  width: Number,
  height: Number,
  foreground: String,
  background: String,
  ariaLabel: String,
};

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
