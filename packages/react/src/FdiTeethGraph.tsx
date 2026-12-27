import type { ReactElement } from "react";
import { TeethGraph, type TeethGraphProps } from "./TeethGraph.js";

/** FDI 표기로 고정된 React 격자 차트의 속성. 치아 데이터와 콜백은 FDI 코드를 사용합니다. */
export type FdiTeethGraphProps = Omit<TeethGraphProps, "notation">;

/**
 * FDI 표기로 고정된 React 격자 차트를 렌더링합니다.
 *
 * 기본 렌더러는 SVG입니다. Canvas를 선택하면 읽기 전용으로 표시합니다.
 *
 * @param props - 차트에 전달할 FDI 치아 데이터, 렌더러, 스타일 및 접근성 설정.
 * @returns FDI 표기를 선택한 TeethGraph 요소.
 */
export function FdiTeethGraph(props: FdiTeethGraphProps): ReactElement {
  return <TeethGraph {...props} notation="FDI" />;
}
