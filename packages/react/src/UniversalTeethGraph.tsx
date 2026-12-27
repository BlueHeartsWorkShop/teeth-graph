import type { ReactElement } from "react";
import { TeethGraph, type TeethGraphProps } from "./TeethGraph.js";

/** Universal 표기로 고정된 React 격자 차트의 속성. 치아 데이터와 콜백은 FDI 코드를 사용합니다. */
export type UniversalTeethGraphProps = Omit<TeethGraphProps, "notation">;

/**
 * Universal 표기로 고정된 React 격자 차트를 렌더링합니다.
 *
 * 기본 표시는 선택 치아의 범위 텍스트입니다. SVG와 치아 콜백을 함께 사용하면 각 칸에 Universal 코드를 표시합니다.
 *
 * @param props - 차트에 전달할 FDI 치아 데이터, 렌더러, 스타일 및 접근성 설정.
 * @returns Universal 표기를 선택한 TeethGraph 요소.
 */
export function UniversalTeethGraph(props: UniversalTeethGraphProps): ReactElement {
  return <TeethGraph {...props} notation="UNIVERSAL" />;
}
