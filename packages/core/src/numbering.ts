import { type DENTAL_ARCHES, FDI_TO_UNIVERSAL, UNIVERSAL_TO_FDI } from "./constants.js";
import type { FdiTooth, Quadrant, UniversalTooth } from "./types.js";

const FDI_DIGIT_BASE = 10;
const FIRST_PRIMARY_QUADRANT = 5;
const QUADRANTS_PER_DENTITION = 4;
type PrimaryTooth = (typeof DENTAL_ARCHES)["upperPrimary" | "lowerPrimary"][number];

/**
 * 값이 지원하는 숫자 FDI 코드인지 확인합니다.
 *
 * @param value - 검사할 값.
 * @returns 유효한 숫자 FDI 코드이면 true. 숫자 문자열은 허용하지 않습니다.
 */
export function isFdiTooth(value: unknown): value is FdiTooth {
  return typeof value === "number" && Object.hasOwn(FDI_TO_UNIVERSAL, value);
}

/**
 * 값이 정규 Universal 코드인지 확인합니다.
 *
 * @param value - 검사할 값.
 * @returns 값이 "1"–"32" 또는 대문자 "A"–"T" 문자열이면 true.
 */
export function isUniversalTooth(value: unknown): value is UniversalTooth {
  return typeof value === "string" && Object.hasOwn(UNIVERSAL_TO_FDI, value);
}

/**
 * 값이 유치의 숫자 FDI 코드인지 확인합니다.
 *
 * @param value - 검사할 값.
 * @returns 유효한 FDI 코드이며 유치 사분면 5–8에 속하면 true.
 */
export function isPrimaryTooth(value: unknown): value is PrimaryTooth {
  return isFdiTooth(value) && Math.trunc(value / FDI_DIGIT_BASE) >= FIRST_PRIMARY_QUADRANT;
}

/**
 * FDI 치아를 두 치열에서 공통으로 쓰는 사분면 번호에 대응시킵니다.
 *
 * @param tooth - 유효한 FDI 치아 코드.
 * @returns 영구치는 첫 자리 1–4, 유치는 첫 자리 5–8에서 4를 뺀 값.
 *
 * @example
 * ```ts
 * getToothQuadrant(65); // 2
 * ```
 */
export function getToothQuadrant(tooth: FdiTooth): Quadrant {
  const fdiQuadrant = Math.trunc(tooth / FDI_DIGIT_BASE);
  return (fdiQuadrant > QUADRANTS_PER_DENTITION ? fdiQuadrant - QUADRANTS_PER_DENTITION : fdiQuadrant) as Quadrant;
}

/**
 * 단일 FDI 치아를 Universal 표기의 문자열로 변환합니다.
 *
 * @param tooth - 유효한 숫자 FDI 코드.
 * @returns 해당 치아의 Universal 코드.
 *
 * @example
 * ```ts
 * fdiToUniversal(18); // "1"
 * ```
 */
export function fdiToUniversal(tooth: FdiTooth): UniversalTooth;
/**
 * FDI 치아 목록을 Universal 표기로 변환합니다.
 *
 * @param teeth - 유효한 숫자 FDI 코드 목록.
 * @returns 입력 순서와 중복을 보존한 새 Universal 코드 배열.
 */
export function fdiToUniversal(teeth: readonly FdiTooth[]): UniversalTooth[];
/**
 * 단일 숫자 FDI 코드 또는 코드 목록을 Universal 표기로 변환합니다.
 *
 * @param input - 유효한 FDI 치아 코드 또는 코드 목록.
 * @returns 단일 Universal 코드 또는 입력 순서를 보존한 새 코드 배열.
 */
export function fdiToUniversal(input: FdiTooth | readonly FdiTooth[]): UniversalTooth | UniversalTooth[] {
  return typeof input === "number" ? FDI_TO_UNIVERSAL[input] : input.map((tooth) => FDI_TO_UNIVERSAL[tooth]);
}

/**
 * 단일 Universal 코드를 숫자 FDI 코드로 변환합니다.
 *
 * @param code - 대소문자를 구분하지 않는 Universal 코드 문자열. 공백은 제거하지 않습니다.
 * @returns 일치하는 FDI 코드 또는 지원하지 않는 입력이면 undefined.
 *
 * @example
 * ```ts
 * universalToFdi("a"); // 55
 * ```
 */
export function universalToFdi(code: string): FdiTooth | undefined;
/**
 * Universal 코드 목록을 숫자 FDI 코드로 변환합니다.
 *
 * @param codes - Universal 코드 문자열 목록. 각 항목에는 단일 코드의 변환 규칙을 적용합니다.
 * @returns 유효한 항목의 순서와 중복을 보존한 새 배열. 변환할 수 없는 항목은 건너뜁니다.
 */
export function universalToFdi(codes: readonly string[]): FdiTooth[];
/**
 * 단일 Universal 코드 또는 코드 목록을 숫자 FDI 코드로 변환합니다.
 *
 * @param input - 대소문자를 구분하지 않는 코드 문자열 또는 문자열 목록.
 * @returns 단일 입력은 대응하는 FDI 코드 또는 undefined. 목록 입력은 유효한 코드만 담은 새 배열.
 */
export function universalToFdi(input: string | readonly string[]): FdiTooth | FdiTooth[] | undefined {
  if (typeof input !== "string") return input.map((code) => universalToFdi(code)).filter(isFdiTooth);

  const code = input.toUpperCase();
  return isUniversalTooth(code) ? UNIVERSAL_TO_FDI[code] : undefined;
}
