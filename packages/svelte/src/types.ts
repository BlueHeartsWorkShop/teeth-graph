import type { ChartOptions, FdiTooth } from "@blueheartsworkshop/teeth-graph";

/** Svelte 격자 차트의 공통 옵션, 루트 요소 스타일 및 치아 활성화 콜백. */
export interface TeethGraphProps extends ChartOptions {
  /** 차트 루트의 기본 클래스에 덧붙일 CSS 클래스. */
  class?: string | undefined;
  /** 기본 인라인 CSS 뒤에 추가할 CSS 선언 문자열. */
  style?: string | undefined;
  /** SVG 칸을 클릭하거나 Enter 또는 Space로 활성화할 때 FDI 코드로 호출하는 함수. 선택 상태는 호출자가 관리합니다. */
  onToothClick?: ((tooth: FdiTooth) => void) | undefined;
}
