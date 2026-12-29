import type {
  ChartRenderer,
  ChartTheme,
  DentalNotation,
  Dentition,
  SupernumeraryTooth,
  ToothStatusMap,
} from "../types.js";

/** YAML 또는 JSON으로 직렬화할 수 있는 선언형 치아 차트 스펙. */
export interface TeethChartSpec {
  version?: 1;
  name?: string;
  dentition?: Dentition;
  notation?: DentalNotation;
  renderer?: ChartRenderer;
  theme?: ChartTheme;
  statuses?: ToothStatusMap;
  supernumeraries?: readonly SupernumeraryTooth[];
  notes?: Record<string, string>;
}

/** 차트 스펙 검증 중 발견한 개별 문제. */
export interface SpecValidationIssue {
  readonly path: string;
  readonly code: string;
  readonly message: string;
}

/** 검증에 실패한 차트 스펙을 나타내는 오류. 모든 문제를 `issues`에 담습니다. */
export class TeethChartSpecError extends Error {
  readonly issues: readonly SpecValidationIssue[];

  constructor(issues: readonly SpecValidationIssue[], message?: string) {
    const detail = issues.map((issue) => `${issue.path}: ${issue.message}`).join("; ");
    super(message ?? (detail ? `Invalid teeth chart spec: ${detail}` : "Invalid teeth chart spec."));
    this.name = "TeethChartSpecError";
    this.issues = issues;
  }
}
