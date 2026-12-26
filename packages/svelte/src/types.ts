import type { ChartOptions, FdiTooth } from "@blueheartsworkshop/teeth-graph";

export interface TeethGraphProps extends ChartOptions {
  class?: string | undefined;
  style?: string | undefined;
  /** Called with the FDI code. Providing it makes the SVG chart interactive. */
  onToothClick?: ((tooth: FdiTooth) => void) | undefined;
}
