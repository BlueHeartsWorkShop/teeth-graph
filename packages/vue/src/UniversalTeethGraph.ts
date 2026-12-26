import type { FdiTooth } from "@blueheartsworkshop/teeth-graph";
import { defineComponent, getCurrentInstance, h } from "vue";
import { chartProps, TeethGraph } from "./TeethGraph.js";

export const UniversalTeethGraph = defineComponent({
  name: "UniversalTeethGraph",
  props: chartProps,
  emits: {
    toothClick: (tooth: FdiTooth) => Number.isInteger(tooth),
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
      });
  },
});
