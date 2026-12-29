import type { ChartOptions, FdiTooth, SupernumeraryTooth, TeethChartSpec } from "@blueheartsworkshop/teeth-graph";

/** Svelte 격자 차트의 공통 옵션, 루트 요소 스타일 및 치아 활성화 콜백. */
export interface TeethGraphProps extends ChartOptions {
  /** 선언형 YAML 문자열 또는 TeethChartSpec 객체. 명시적 prop이 있으면 spec 값보다 우선합니다. */
  spec?: string | TeethChartSpec | undefined;
  /** 차트 루트의 기본 클래스에 덧붙일 CSS 클래스. */
  class?: string | undefined;
  /** 기본 인라인 CSS 뒤에 추가할 CSS 선언 문자열. */
  style?: string | undefined;
  /** SVG 칸을 클릭하거나 Enter 또는 Space로 활성화할 때 FDI 코드로 호출하는 함수. 선택 상태는 호출자가 관리합니다. */
  onToothClick?: ((tooth: FdiTooth) => void) | undefined;
  /** 차트 뒤의 목록과 접근성 요약에 표시할 과잉치. 비어 있으면 목록을 렌더링하지 않습니다. */
  supernumerary?: readonly SupernumeraryTooth[] | undefined;
  /** 과잉치 버튼을 클릭하거나 Enter 또는 Space로 활성화할 때 호출하는 함수. 생략하면 목록은 읽기 전용입니다. */
  onSupernumeraryClick?: ((tooth: SupernumeraryTooth) => void) | undefined;
}
