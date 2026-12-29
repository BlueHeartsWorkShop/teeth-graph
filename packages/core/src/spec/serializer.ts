import type {
  ChartRenderer,
  ChartTheme,
  DentalNotation,
  Dentition,
  SupernumeraryTooth,
  ToothStatusMap,
} from "../types.js";
import type { TeethChartSpec } from "./types.js";
import { validateTeethChartSpec } from "./validator.js";

const SPEC_FIELDS = Object.freeze(
  Object.assign(Object.create(null) as Record<string, true>, {
    version: true,
    name: true,
    dentition: true,
    notation: true,
    renderer: true,
    theme: true,
    statuses: true,
    supernumeraries: true,
    notes: true,
  }),
);

const DEFAULTS = Object.freeze({
  dentition: "permanent" as Dentition,
  notation: "FDI" as DentalNotation,
  renderer: "svg" as ChartRenderer,
  theme: "default" as ChartTheme,
});

/** 프레임워크 어댑터가 바로 사용할 수 있도록 기본값이 채워진 차트 상태. */
export interface TeethChartState {
  dentition: Dentition;
  notation: DentalNotation;
  renderer: ChartRenderer;
  theme: ChartTheme;
  statuses: ToothStatusMap;
  supernumeraries: readonly SupernumeraryTooth[];
  notes: Record<string, string>;
}

/**
 * 선언형 차트 스펙(또는 원시 YAML 문자열)을 검증하고 기본값을 적용한 차트 상태로 변환합니다.
 *
 * @param spec - 검증할 차트 스펙, 원시 YAML 문자열 또는 알 수 없는 입력.
 * @returns 모든 프레임워크 어댑터에서 사용할 수 있는 정규화된 차트 상태.
 * @throws {import("./types.js").TeethChartSpecError} 스펙이 유효하지 않은 경우.
 */
export function createTeethChartFromSpec(spec: TeethChartSpec | string | unknown): TeethChartState {
  const validated = validateTeethChartSpec(spec);
  return {
    dentition: validated.dentition ?? DEFAULTS.dentition,
    notation: validated.notation ?? DEFAULTS.notation,
    renderer: validated.renderer ?? DEFAULTS.renderer,
    theme: validated.theme ?? DEFAULTS.theme,
    statuses: validated.statuses ?? {},
    supernumeraries: validated.supernumeraries ?? [],
    notes: validated.notes ?? {},
  };
}

/**
 * 차트 상태 또는 스펙을 검증하고 `version: 1`을 포함한 깨끗한 직렬화 가능 스펙으로 반환합니다.
 *
 * `undefined`인 선택 필드는 제거되며, 결과는 JSON/YAML로 안전하게 직렬화할 수 있습니다.
 *
 * @param state - 직렬화할 차트 스펙 또는 상태.
 * @returns 검증되고 정리된 차트 스펙.
 * @throws {import("./types.js").TeethChartSpecError} 입력이 유효하지 않은 경우.
 */
export function serializeTeethChartSpec(state: Omit<TeethChartSpec, "version"> & { version?: 1 }): TeethChartSpec {
  const prototype = typeof state === "object" && state !== null ? Object.getPrototypeOf(state) : undefined;
  const isPlain = prototype === Object.prototype || prototype === null;
  if (!isPlain) {
    return validateTeethChartSpec(state);
  }

  const candidate: Record<string, unknown> = {};
  const record = state as unknown as Record<string, unknown>;
  for (const key of Object.getOwnPropertyNames(record)) {
    const value = record[key];
    if (value === undefined && Object.hasOwn(SPEC_FIELDS, key)) continue;
    candidate[key] = value;
  }

  const validated = validateTeethChartSpec(candidate);
  return { ...validated, version: 1 };
}
