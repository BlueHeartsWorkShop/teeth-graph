import type { FdiTooth, SupernumeraryTooth } from "@blueheartsworkshop/teeth-graph";
import { defineComponent, getCurrentInstance, h } from "vue";
import { chartProps, TeethGraph } from "./TeethGraph.js";

/**
 * Universal 표기로 고정된 Vue 격자 차트.
 *
 * 선택 범위 텍스트가 기본이며, SVG 렌더러에서 리스너를 연결하면 각 칸의 Universal 코드를 표시합니다.
 * 선택과 결손 prop은 FDI 코드를 받으며 `toothClick` 이벤트도 FDI 코드를 전달합니다.
 */
export const UniversalTeethGraph = defineComponent({
  name: "UniversalTeethGraph",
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
        notation: "UNIVERSAL",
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
