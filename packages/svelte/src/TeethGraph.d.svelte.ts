import type { Component } from "svelte";
import type { TeethGraphProps } from "./types.js";

/**
 * FDI 또는 Universal 격자 차트를 렌더링하는 Svelte 컴포넌트.
 *
 * Canvas는 읽기 전용입니다. Universal은 상호작용을 활성화한 SVG 외에는 선택 범위
 * 텍스트로 표시합니다. 선택·결손 데이터와 활성화 콜백에는 FDI 코드를 사용합니다.
 * `supernumerary`가 있으면 차트 뒤에 과잉치 목록을 표시하며, `onSupernumeraryClick`을 제공하면
 * 각 항목이 버튼이 됩니다.
 */
declare const TeethGraph: Component<TeethGraphProps>;
export default TeethGraph;
