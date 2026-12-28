import type { ChartTheme, ToothStatus } from "./types.js";

/** 테마 선택 UI에서 사용할 테마 이름, 색상 모드 및 미리보기 색상. */
export interface ChartThemeMeta {
  /** 컴포넌트에 전달할 테마 식별자. */
  readonly id: ChartTheme;
  /** 테마 선택 UI에 표시할 이름. */
  readonly label: string;
  /** 테마가 의도하는 색상 모드. system은 시스템 설정에 대응합니다. */
  readonly colorScheme: "system" | "light" | "dark";
  /** 미리보기의 CSS 배경색. */
  readonly previewBg: string;
  /** 미리보기의 CSS 전경색. */
  readonly previewFg: string;
  /** 미리보기의 CSS 강조색. */
  readonly previewAccent: string;
}

/** 표시 순서에 따라 정렬한 테마 메타데이터 배열. 배열 자체는 런타임에 동결됩니다. */
export const CHART_THEMES: readonly ChartThemeMeta[] = Object.freeze([
  {
    id: "default",
    label: "Default",
    colorScheme: "system",
    previewBg: "#ffffff",
    previewFg: "#171717",
    previewAccent: "#2563eb",
  },
  {
    id: "clinical",
    label: "Clinical EMR",
    colorScheme: "light",
    previewBg: "#f0f7ff",
    previewFg: "#0f2942",
    previewAccent: "#0284c7",
  },
  {
    id: "radiology",
    label: "Radiology Dark",
    colorScheme: "dark",
    previewBg: "#090f18",
    previewFg: "#e2f1ff",
    previewAccent: "#38bdf8",
  },
  {
    id: "pediatric",
    label: "Pediatric Pastel",
    colorScheme: "light",
    previewBg: "#fffaf2",
    previewFg: "#3b2f2f",
    previewAccent: "#f97316",
  },
  {
    id: "high-contrast",
    label: "High Contrast",
    colorScheme: "dark",
    previewBg: "#000000",
    previewFg: "#ffffff",
    previewAccent: "#fde047",
  },
  {
    id: "paper",
    label: "Paper Print",
    colorScheme: "light",
    previewBg: "#faf8f3",
    previewFg: "#1c1917",
    previewAccent: "#57534e",
  },
]);

/** 각 치아 상태에 대응하는 기본 색상을 담은 동결된 조회 테이블. */
export const TOOTH_STATUS_COLORS: Readonly<Record<ToothStatus, string>> = Object.freeze({
  healthy: "#f4f1ea",
  caries: "#dc2626",
  filled: "#2563eb",
  crown: "#d97706",
  implant: "#7c3aed",
  "root-canal": "#db2777",
  missing: "#94a3b8",
  impacted: "#0891b2",
  pontic: "#4f46e5",
  "retained-root": "#92400e",
});

const VALID_THEME_IDS = new Set<string>(CHART_THEMES.map((theme) => theme.id));

/**
 * 테마 식별자를 차트 스타일시트의 CSS 클래스로 변환합니다.
 *
 * @param theme - 적용할 테마 식별자 또는 undefined.
 * @returns 테마 수정 클래스. 기본 테마이거나 유효하지 않거나 값이 없으면 빈 문자열.
 */
export function getThemeClassName(theme: ChartTheme | undefined): string {
  if (!theme || theme === "default" || !VALID_THEME_IDS.has(theme)) return "";
  return `tg--theme-${theme}`;
}
