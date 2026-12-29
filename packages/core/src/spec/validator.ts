import { FDI_TO_UNIVERSAL } from "../constants.js";
import { CHART_THEMES, TOOTH_STATUS_COLORS } from "../themes.js";
import type {
  FdiTooth,
  SupernumeraryKind,
  SupernumerarySide,
  SupernumeraryTooth,
  ToothStatus,
  ToothStatusMap,
} from "../types.js";
import { type SpecValidationIssue, type TeethChartSpec, TeethChartSpecError } from "./types.js";
import { parseTeethChartYamlValue } from "./yaml.js";

type Lookup<Key extends string> = Readonly<Record<Key, true>>;

function createLookup<Key extends string>(keys: readonly Key[]): Lookup<Key> {
  const lookup = Object.create(null) as Record<Key, true>;
  for (const key of keys) lookup[key] = true;
  return Object.freeze(lookup);
}

const DENTITIONS = createLookup(["permanent", "primary", "mixed"] as const);
const NOTATIONS = createLookup(["FDI", "UNIVERSAL"] as const);
const RENDERERS = createLookup(["svg", "canvas"] as const);
const THEMES = createLookup(CHART_THEMES.map((theme) => theme.id));
const SIDES = createLookup(["center", "buccal", "palatal", "lingual", "mesial", "distal"] as const);
const KINDS = createLookup(["conical", "tuberculate", "supplemental", "odontoma"] as const);
const STATUSES = createLookup(Object.keys(TOOTH_STATUS_COLORS) as ToothStatus[]);
const FORBIDDEN_KEYS = createLookup(["__proto__", "constructor", "prototype"] as const);
const TOP_LEVEL_KEYS = createLookup([
  "version",
  "name",
  "dentition",
  "notation",
  "renderer",
  "theme",
  "statuses",
  "supernumeraries",
  "notes",
] as const);
const SUPERNUMERARY_KEYS = createLookup([
  "id",
  "label",
  "arch",
  "between",
  "near",
  "side",
  "kind",
  "status",
  "selected",
] as const);

function isKeyOf<Key extends string>(lookup: Lookup<Key>, value: unknown): value is Key {
  return typeof value === "string" && Object.hasOwn(lookup, value);
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function ownKeys(record: object): string[] {
  return Object.getOwnPropertyNames(record);
}

function checkKeys(
  record: Record<string, unknown>,
  allowed: object,
  path: string,
  issues: SpecValidationIssue[],
): void {
  for (const key of ownKeys(record)) {
    if (Object.hasOwn(FORBIDDEN_KEYS, key)) {
      issues.push({
        path: `${path}.${key}`,
        code: "prototype-pollution",
        message: `Key "${key}" is not allowed.`,
      });
    } else if (!Object.hasOwn(allowed, key)) {
      issues.push({ path: `${path}.${key}`, code: "unknown-key", message: `Unknown key "${key}".` });
    }
  }
}

function isValidFdiKey(key: string): boolean {
  const numeric = Number(key);
  return Number.isInteger(numeric) && String(numeric) === key && Object.hasOwn(FDI_TO_UNIVERSAL, numeric);
}

function normalizeFdi(value: unknown, path: string, issues: SpecValidationIssue[]): FdiTooth | undefined {
  if (typeof value === "number" && !Number.isFinite(value)) {
    issues.push({ path, code: "non-finite-number", message: "FDI tooth code must be a finite number." });
    return undefined;
  }
  if (typeof value !== "number" || !Number.isInteger(value) || !Object.hasOwn(FDI_TO_UNIVERSAL, value)) {
    issues.push({ path, code: "invalid-tooth-code", message: "Expected a valid FDI tooth code." });
    return undefined;
  }
  return value as FdiTooth;
}

function normalizeStatus(value: unknown, path: string, issues: SpecValidationIssue[]): ToothStatus | undefined {
  if (!isKeyOf(STATUSES, value)) {
    issues.push({ path, code: "invalid-status", message: "Expected a valid tooth status." });
    return undefined;
  }
  return value;
}

function normalizeStatuses(value: unknown, path: string, issues: SpecValidationIssue[]): ToothStatusMap | undefined {
  if (!isPlainRecord(value)) {
    issues.push({
      path,
      code: "invalid-statuses",
      message: "statuses must be a plain object mapping FDI tooth codes to tooth statuses.",
    });
    return undefined;
  }
  const normalized: Record<string, ToothStatus> = {};
  for (const key of ownKeys(value)) {
    const entryPath = `${path}.${key}`;
    if (Object.hasOwn(FORBIDDEN_KEYS, key)) {
      issues.push({ path: entryPath, code: "prototype-pollution", message: `Key "${key}" is not allowed.` });
      continue;
    }
    if (!isValidFdiKey(key)) {
      issues.push({
        path: entryPath,
        code: "invalid-tooth-code",
        message: `"${key}" is not a valid FDI tooth code.`,
      });
      continue;
    }
    const status = normalizeStatus(value[key], entryPath, issues);
    if (status !== undefined) normalized[key] = status;
  }
  return normalized as ToothStatusMap;
}

function normalizeNotes(
  value: unknown,
  path: string,
  issues: SpecValidationIssue[],
): Record<string, string> | undefined {
  if (!isPlainRecord(value)) {
    issues.push({
      path,
      code: "invalid-notes",
      message: "notes must be a plain object mapping FDI tooth codes to strings.",
    });
    return undefined;
  }
  const normalized: Record<string, string> = {};
  for (const key of ownKeys(value)) {
    const entryPath = `${path}.${key}`;
    if (Object.hasOwn(FORBIDDEN_KEYS, key)) {
      issues.push({ path: entryPath, code: "prototype-pollution", message: `Key "${key}" is not allowed.` });
      continue;
    }
    if (!isValidFdiKey(key)) {
      issues.push({
        path: entryPath,
        code: "invalid-tooth-code",
        message: `"${key}" is not a valid FDI tooth code.`,
      });
      continue;
    }
    const note = value[key];
    if (typeof note !== "string") {
      issues.push({ path: entryPath, code: "invalid-note", message: "Tooth note must be a string." });
      continue;
    }
    normalized[key] = note;
  }
  return normalized;
}

function normalizeSupernumerary(
  value: unknown,
  path: string,
  seenIds: Record<string, true>,
  issues: SpecValidationIssue[],
): SupernumeraryTooth | undefined {
  if (!isPlainRecord(value)) {
    issues.push({ path, code: "invalid-supernumerary", message: "Supernumerary tooth must be a plain object." });
    return undefined;
  }
  checkKeys(value, SUPERNUMERARY_KEYS, path, issues);

  let valid = true;
  let id: string | undefined;
  if (!Object.hasOwn(value, "id")) {
    issues.push({ path: `${path}.id`, code: "missing-required-field", message: "Supernumerary id is required." });
    valid = false;
  } else if (typeof value.id !== "string" || value.id.length === 0) {
    issues.push({
      path: `${path}.id`,
      code: "invalid-id",
      message: "Supernumerary id must be a non-empty string.",
    });
    valid = false;
  } else {
    id = value.id;
    if (Object.hasOwn(seenIds, id)) {
      issues.push({
        path: `${path}.id`,
        code: "duplicate-supernumerary-id",
        message: `Duplicate supernumerary id "${id}".`,
      });
      valid = false;
    } else {
      seenIds[id] = true;
    }
  }

  let arch: "upper" | "lower" | undefined;
  if (!Object.hasOwn(value, "arch")) {
    issues.push({
      path: `${path}.arch`,
      code: "missing-required-field",
      message: "Supernumerary arch is required.",
    });
    valid = false;
  } else if (value.arch !== "upper" && value.arch !== "lower") {
    issues.push({
      path: `${path}.arch`,
      code: "invalid-arch",
      message: 'Supernumerary arch must be "upper" or "lower".',
    });
    valid = false;
  } else {
    arch = value.arch;
  }

  let label: string | undefined;
  if (Object.hasOwn(value, "label")) {
    if (typeof value.label !== "string") {
      issues.push({ path: `${path}.label`, code: "invalid-label", message: "Supernumerary label must be a string." });
      valid = false;
    } else {
      label = value.label;
    }
  }

  let between: readonly [FdiTooth, FdiTooth] | undefined;
  if (Object.hasOwn(value, "between")) {
    const rawBetween = value.between;
    if (!Array.isArray(rawBetween) || rawBetween.length !== 2) {
      issues.push({
        path: `${path}.between`,
        code: "invalid-between",
        message: "Supernumerary between must be a tuple of two FDI tooth codes.",
      });
      valid = false;
    } else {
      const first = normalizeFdi(rawBetween[0], `${path}.between[0]`, issues);
      const second = normalizeFdi(rawBetween[1], `${path}.between[1]`, issues);
      if (first === undefined || second === undefined) {
        valid = false;
      } else {
        between = [first, second];
      }
    }
  }

  let near: FdiTooth | undefined;
  if (Object.hasOwn(value, "near")) {
    const normalizedNear = normalizeFdi(value.near, `${path}.near`, issues);
    if (normalizedNear === undefined) {
      valid = false;
    } else {
      near = normalizedNear;
    }
  }

  let side: SupernumerarySide | undefined;
  if (Object.hasOwn(value, "side")) {
    if (!isKeyOf(SIDES, value.side)) {
      issues.push({ path: `${path}.side`, code: "invalid-side", message: "Expected a valid supernumerary side." });
      valid = false;
    } else {
      side = value.side;
    }
  }

  let kind: SupernumeraryKind | undefined;
  if (Object.hasOwn(value, "kind")) {
    if (!isKeyOf(KINDS, value.kind)) {
      issues.push({ path: `${path}.kind`, code: "invalid-kind", message: "Expected a valid supernumerary kind." });
      valid = false;
    } else {
      kind = value.kind;
    }
  }

  let status: ToothStatus | undefined;
  if (Object.hasOwn(value, "status")) {
    const normalizedStatus = normalizeStatus(value.status, `${path}.status`, issues);
    if (normalizedStatus === undefined) {
      valid = false;
    } else {
      status = normalizedStatus;
    }
  }

  let selected: boolean | undefined;
  if (Object.hasOwn(value, "selected")) {
    if (typeof value.selected !== "boolean") {
      issues.push({
        path: `${path}.selected`,
        code: "invalid-selected",
        message: "Supernumerary selected must be a boolean.",
      });
      valid = false;
    } else {
      selected = value.selected;
    }
  }

  if (!valid || id === undefined || arch === undefined) return undefined;

  const normalized: {
    id: string;
    label?: string;
    arch: "upper" | "lower";
    between?: readonly [FdiTooth, FdiTooth];
    near?: FdiTooth;
    side?: SupernumerarySide;
    kind?: SupernumeraryKind;
    status?: ToothStatus;
    selected?: boolean;
  } = { id, arch };
  if (label !== undefined) normalized.label = label;
  if (between !== undefined) normalized.between = between;
  if (near !== undefined) normalized.near = near;
  if (side !== undefined) normalized.side = side;
  if (kind !== undefined) normalized.kind = kind;
  if (status !== undefined) normalized.status = status;
  if (selected !== undefined) normalized.selected = selected;
  return normalized;
}

function normalizeSupernumeraries(
  value: unknown,
  path: string,
  issues: SpecValidationIssue[],
): SupernumeraryTooth[] | undefined {
  if (!Array.isArray(value)) {
    issues.push({ path, code: "invalid-supernumeraries", message: "supernumeraries must be an array." });
    return undefined;
  }
  const normalized: SupernumeraryTooth[] = [];
  const seenIds = Object.create(null) as Record<string, true>;
  for (let index = 0; index < value.length; index += 1) {
    const item = normalizeSupernumerary(value[index], `${path}[${index}]`, seenIds, issues);
    if (item !== undefined) normalized.push(item);
  }
  return normalized;
}

function normalizeEnumField<Key extends string>(
  record: Record<string, unknown>,
  field: string,
  lookup: Lookup<Key>,
  code: string,
  issues: SpecValidationIssue[],
): Key | undefined {
  if (!Object.hasOwn(record, field)) return undefined;
  const value = record[field];
  if (!isKeyOf(lookup, value)) {
    issues.push({ path: `$.${field}`, code, message: `Invalid ${field} value.` });
    return undefined;
  }
  return value;
}

/**
 * 알 수 없는 입력 또는 YAML 문자열을 검증하고 정규화된 선언형 차트 스펙을 반환합니다.
 *
 * 문자열 입력은 내장 무의존성 YAML 파서로 자동 파싱한 뒤 검증합니다.
 * 프로토타입 오염 키, 알 수 없는 키, 유효하지 않은 열거형 값과 FDI 치아 코드,
 * 치아 상태, 중복 과잉치 ID 및 비유한 숫자를 거부합니다.
 *
 * @param input - YAML 문자열 또는 YAML/JSON에서 역직렬화한 차트 스펙.
 * @returns 검증을 통과한 차트 스펙의 안전한 복사본.
 * @throws {TeethChartSpecError} 스펙이 유효하지 않은 경우 모든 문제를 담아 발생합니다.
 */
export function validateTeethChartSpec(input: unknown): TeethChartSpec {
  const resolved = typeof input === "string" ? parseTeethChartYamlValue(input) : input;
  const issues: SpecValidationIssue[] = [];
  if (!isPlainRecord(resolved)) {
    issues.push({ path: "$", code: "invalid-type", message: "Teeth chart spec must be a plain object." });
    throw new TeethChartSpecError(issues);
  }

  checkKeys(resolved, TOP_LEVEL_KEYS, "$", issues);
  const spec: TeethChartSpec = {};

  if (Object.hasOwn(resolved, "version")) {
    if (resolved.version === 1) {
      spec.version = 1;
    } else {
      issues.push({ path: "$.version", code: "invalid-version", message: "version must be 1." });
    }
  }

  if (Object.hasOwn(resolved, "name")) {
    if (typeof resolved.name !== "string") {
      issues.push({ path: "$.name", code: "invalid-name", message: "name must be a string." });
    } else {
      spec.name = resolved.name;
    }
  }

  const dentition = normalizeEnumField(resolved, "dentition", DENTITIONS, "invalid-dentition", issues);
  if (dentition !== undefined) spec.dentition = dentition;

  const notation = normalizeEnumField(resolved, "notation", NOTATIONS, "invalid-notation", issues);
  if (notation !== undefined) spec.notation = notation;

  const renderer = normalizeEnumField(resolved, "renderer", RENDERERS, "invalid-renderer", issues);
  if (renderer !== undefined) spec.renderer = renderer;

  const theme = normalizeEnumField(resolved, "theme", THEMES, "invalid-theme", issues);
  if (theme !== undefined) spec.theme = theme;

  if (Object.hasOwn(resolved, "statuses")) {
    const statuses = normalizeStatuses(resolved.statuses, "$.statuses", issues);
    if (statuses !== undefined) spec.statuses = statuses;
  }

  if (Object.hasOwn(resolved, "supernumeraries")) {
    const supernumeraries = normalizeSupernumeraries(resolved.supernumeraries, "$.supernumeraries", issues);
    if (supernumeraries !== undefined) spec.supernumeraries = supernumeraries;
  }

  if (Object.hasOwn(resolved, "notes")) {
    const notes = normalizeNotes(resolved.notes, "$.notes", issues);
    if (notes !== undefined) spec.notes = notes;
  }

  if (issues.length > 0) throw new TeethChartSpecError(issues);
  return spec;
}
