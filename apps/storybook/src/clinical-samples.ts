import type {
  ChartTheme,
  FdiTooth,
  SupernumeraryTooth,
  ToothStatus,
  ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";

export const CLINICAL_PALETTE = [
  { status: "caries", tooth: 16, en: "Caries", ko: "우식" },
  { status: "filled", tooth: 15, en: "Filling", ko: "충전" },
  { status: "crown", tooth: 14, en: "Crown", ko: "크라운" },
  { status: "implant", tooth: 13, en: "Implant", ko: "임플란트" },
  { status: "root-canal", tooth: 12, en: "Root canal", ko: "근관치료" },
  { status: "impacted", tooth: 28, en: "Impacted", ko: "매복" },
  { status: "pontic", tooth: 25, en: "Pontic", ko: "가공치" },
  { status: "retained-root", tooth: 46, en: "Retained root", ko: "잔존 치근" },
  { status: "missing", tooth: 48, en: "Missing", ko: "결손" },
] as const satisfies readonly { status: Exclude<ToothStatus, "healthy">; tooth: FdiTooth; en: string; ko: string }[];

export const PALETTE_STATUSES: ToothStatusMap = Object.fromEntries(
  CLINICAL_PALETTE.filter(({ status }) => status !== "missing").map(({ status, tooth }) => [tooth, status]),
);

export const PALETTE_MISSING: readonly FdiTooth[] = [48];

export const THEME_LABELS: Record<ChartTheme, readonly [string, string]> = {
  default: ["Default", "기본"],
  clinical: ["Clinical", "임상"],
  radiology: ["Radiology", "영상 판독"],
  pediatric: ["Pediatric", "소아"],
  "high-contrast": ["High contrast", "고대비"],
  paper: ["Paper", "인쇄용"],
};

export const EXTRA_TEETH = [
  { id: "S1", label: "S1", arch: "upper", kind: "conical", between: [11, 21], side: "palatal", status: "impacted" },
  { id: "S2", label: "S2", arch: "upper", kind: "tuberculate", near: 26, side: "buccal" },
  { id: "S3", label: "S3", arch: "lower", kind: "supplemental", between: [32, 33], side: "lingual" },
  { id: "S4", label: "S4", arch: "lower", kind: "odontoma", near: 85, side: "distal" },
] as const satisfies readonly SupernumeraryTooth[];
