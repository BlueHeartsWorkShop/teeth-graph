import type { FdiTooth, SupernumeraryTooth } from "@blueheartsworkshop/teeth-graph";
import { defineComponent, getCurrentInstance, h } from "vue";
import { chartProps, TeethGraph } from "./TeethGraph.js";

/**
 * FDI 표기로 고정된 Vue 격자 차트.
 *
 * Canvas는 읽기 전용이며, SVG에서는 리스너를 연결해 상호작용을 활성화할 수 있습니다.
 * 선택과 결손 prop은 FDI 코드를 받으며 `toothClick` 이벤트도 FDI 코드를 전달합니다.
 */
export const FdiTeethGraph = defineComponent({
  name: "FdiTeethGraph",
  props: chartProps,
  emits: {
    toothClick: (tooth: FdiTooth) => Number.isInteger(tooth),
    supernumeraryClick: (tooth: SupernumeraryTooth) => typeof tooth.id === "string",
  },
  setup(props, { emit }) {
    const instance = getCurrentInstance();
    return () =>
      h(TeethGraph, {
        ...(props as Record<string, unknown>),
        notation: "FDI",
        // Forward only when the caller listens, so that static charts stay non-interactive.
        ...(instance?.vnode.props?.onToothClick
          ? { onToothClick: (tooth: FdiTooth) => emit("toothClick", tooth) }
          : {}),
        ...(instance?.vnode.props?.onSupernumeraryClick
          ? { onSupernumeraryClick: (tooth: SupernumeraryTooth) => emit("supernumeraryClick", tooth) }
          : {}),
      });
  },
});
