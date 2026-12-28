import {
  CHART_THEMES,
  type ChartTheme,
  type ChartThemeMeta,
  type FdiTooth,
  type SupernumeraryTooth,
  type ToothStatus,
} from "@blueheartsworkshop/teeth-graph";

export type Locale = "en" | "ko";
export type Scheme = "light" | "dark";
export type ThemeId = Exclude<ChartTheme, "default">;
export type PaintStatus = Exclude<ToothStatus, "healthy">;
export type Brush = "select" | PaintStatus;
export type PaintedStatusMap = Partial<Record<FdiTooth, PaintStatus>>;
export type PresetKey = "adult" | "pediatric" | "clear";

export interface PresetState {
  selected: FdiTooth[];
  missing: FdiTooth[];
  statuses: PaintedStatusMap;
  selectedSupernumerary: string[];
}

export interface Messages {
  eyebrow: string;
  title: string;
  subtitle: string;
  languageLabel: string;
  colorMode: string;
  light: string;
  dark: string;
  themeLabel: string;
  rendererLabel: string;
  notationLabel: string;
  chartHeading: string;
  chartNoteSvg: string;
  chartNoteCanvas: string;
  brushLabel: string;
  select: string;
  status: Record<PaintStatus, string>;
  theme: Record<ThemeId, string>;
  selectedFdi: string;
  selectedUniversal: string;
  missingFdi: string;
  accessibleSummary: string;
  supernumeraryHeading: string;
  supernumeraryHint: string;
  supernumerarySelected: string;
  supernumeraryEmpty: string;
  supernumeraryFeedbackSelected: string;
  supernumeraryFeedbackDeselected: string;
  presetsHeading: string;
  preset: Record<PresetKey, string>;
  paintedHeading: string;
  paintedEmpty: string;
  compareHeading: string;
  compareSvg: string;
  compareCanvas: string;
  compareUniversal: string;
}

export const THEME_IDS: readonly ThemeId[] = ["clinical", "radiology", "pediatric", "high-contrast", "paper"];
export const THEME_META: ReadonlyMap<ChartTheme, ChartThemeMeta> = new Map(
  CHART_THEMES.map((item): [ChartTheme, ChartThemeMeta] => [item.id, item]),
);

export const PAINT_STATUSES: readonly PaintStatus[] = [
  "caries",
  "filled",
  "crown",
  "implant",
  "root-canal",
  "missing",
  "impacted",
  "pontic",
  "retained-root",
];

export const PRESET_ORDER: readonly PresetKey[] = ["adult", "pediatric", "clear"];

export const SAMPLE_SUPERNUMERARY: readonly SupernumeraryTooth[] = [
  { id: "S1", label: "S1 · Mesiodens", arch: "upper", between: [11, 21], side: "palatal", kind: "conical" },
  { id: "S2", label: "S2 · Supplemental molar", arch: "upper", near: 18, side: "distal", kind: "supplemental" },
];

export const PRESETS: Record<PresetKey, PresetState> = {
  adult: {
    selected: [16, 11, 21, 26, 36, 45, 46, 17, 37],
    missing: [18, 48],
    statuses: {
      16: "caries",
      11: "root-canal",
      26: "crown",
      36: "implant",
      45: "pontic",
      46: "filled",
      17: "impacted",
      37: "retained-root",
    },
    selectedSupernumerary: [],
  },
  pediatric: {
    selected: [54, 53, 52, 51, 61, 62, 74, 84],
    missing: [55, 65, 75, 85],
    statuses: { 54: "caries", 52: "crown", 74: "filled", 84: "retained-root" },
    selectedSupernumerary: ["S1"],
  },
  clear: {
    selected: [],
    missing: [],
    statuses: {},
    selectedSupernumerary: [],
  },
};

export function clonePreset(preset: PresetState): PresetState {
  return {
    selected: [...preset.selected],
    missing: [...preset.missing],
    statuses: { ...preset.statuses },
    selectedSupernumerary: [...preset.selectedSupernumerary],
  };
}

export const MESSAGES: Record<Locale, Messages> = {
  en: {
    eyebrow: "Framework demo · Web Component",
    title: "teeth-graph · Web Component demo",
    subtitle:
      "Interactive bilingual dental chart with FDI/Universal notation, themes, ToothStatus painting, and extra teeth.",
    languageLabel: "Language",
    colorMode: "Color mode",
    light: "Light",
    dark: "Dark",
    themeLabel: "Theme preset",
    rendererLabel: "Renderer",
    notationLabel: "Notation",
    chartHeading: "Interactive grid chart",
    chartNoteSvg: "Pick a brush, then click a tooth. SVG supports keyboard activation with Enter or Space.",
    chartNoteCanvas: "Canvas is read-only. Switch the renderer to SVG to select or paint teeth.",
    brushLabel: "Edit brush",
    select: "Select",
    status: {
      caries: "Caries",
      filled: "Filled",
      crown: "Crown",
      implant: "Implant",
      "root-canal": "Root canal",
      missing: "Missing",
      impacted: "Impacted",
      pontic: "Pontic",
      "retained-root": "Retained root",
    },
    theme: {
      clinical: "Clinical EMR",
      radiology: "Radiology Dark",
      pediatric: "Pediatric Pastel",
      "high-contrast": "High Contrast",
      paper: "Paper Print",
    },
    selectedFdi: "Selected (FDI)",
    selectedUniversal: "Selected (Universal)",
    missingFdi: "Missing (FDI)",
    accessibleSummary: "Accessible summary",
    supernumeraryHeading: "Supernumerary teeth",
    supernumeraryHint: "Click the S1 or S2 badge under the chart to toggle its selected state.",
    supernumerarySelected: "Selected supernumerary:",
    supernumeraryEmpty: "None selected",
    supernumeraryFeedbackSelected: "selected",
    supernumeraryFeedbackDeselected: "deselected",
    presetsHeading: "Quick clinical scenarios",
    preset: {
      adult: "Adult restorative / implant",
      pediatric: "Pediatric / supernumerary",
      clear: "Clear all",
    },
    paintedHeading: "Painted ToothStatus",
    paintedEmpty: "No statuses painted yet. Choose a clinical brush and click a tooth.",
    compareHeading: "Renderer & notation comparison",
    compareSvg: "FDI · SVG",
    compareCanvas: "FDI · Canvas (HiDPI, read-only)",
    compareUniversal: "Universal · interactive SVG",
  },
  ko: {
    eyebrow: "프레임워크 데모 · Web Component",
    title: "teeth-graph · Web Component 데모",
    subtitle:
      "FDI/Universal 표기, 테마 프리셋, 임상 ToothStatus 페인팅, 과잉치를 지원하는 한영 인터랙티브 치아 차트 데모입니다.",
    languageLabel: "언어",
    colorMode: "색상 모드",
    light: "라이트",
    dark: "다크",
    themeLabel: "테마 프리셋",
    rendererLabel: "렌더러",
    notationLabel: "표기법",
    chartHeading: "인터랙티브 격자 차트",
    chartNoteSvg: "브러시를 고른 뒤 치아를 클릭하세요. SVG는 Enter 또는 Space로도 활성화할 수 있습니다.",
    chartNoteCanvas: "Canvas는 읽기 전용입니다. 치아 선택·페인트는 렌더러를 SVG로 전환하세요.",
    brushLabel: "편집 브러시",
    select: "선택",
    status: {
      caries: "우식",
      filled: "충전",
      crown: "크라운",
      implant: "임플란트",
      "root-canal": "근관치료",
      missing: "결손",
      impacted: "매복",
      pontic: "교체치",
      "retained-root": "잔존치근",
    },
    theme: {
      clinical: "임상 EMR",
      radiology: "영상 판독 다크",
      pediatric: "소아 파스텔",
      "high-contrast": "고대비",
      paper: "인쇄용 종이",
    },
    selectedFdi: "선택 (FDI)",
    selectedUniversal: "선택 (Universal)",
    missingFdi: "결손 (FDI)",
    accessibleSummary: "접근성 요약",
    supernumeraryHeading: "과잉치",
    supernumeraryHint: "차트 아래 S1 또는 S2 배지를 클릭해 선택 상태를 전환하세요.",
    supernumerarySelected: "선택된 과잉치:",
    supernumeraryEmpty: "선택 없음",
    supernumeraryFeedbackSelected: "선택됨",
    supernumeraryFeedbackDeselected: "선택 해제됨",
    presetsHeading: "빠른 임상 시나리오",
    preset: {
      adult: "성인 보존·임플란트",
      pediatric: "소아·과잉치",
      clear: "모두 지우기",
    },
    paintedHeading: "표시된 ToothStatus",
    paintedEmpty: "아직 표시된 상태가 없습니다. 임상 브러시를 선택하고 치아를 클릭하세요.",
    compareHeading: "렌더러·표기법 비교",
    compareSvg: "FDI · SVG",
    compareCanvas: "FDI · Canvas (HiDPI, 읽기 전용)",
    compareUniversal: "Universal · 인터랙티브 SVG",
  },
};
