import { DENTAL_ARCHES } from "./constants.js";
import { fdiToUniversal, getToothQuadrant } from "./numbering.js";
import type { ChartOptions, DentalNotation, FdiTooth, SupernumeraryTooth, ToothGroupOptions } from "./types.js";

/**
 * 같은 치열궁에서 서로 인접한 선택 치아를 최대 연속 구간으로 묶습니다.
 *
 * 같은 치열궁에서는 정중선을 가로지를 수 있습니다. 악궁과 치열이 달라지면 별도 구간을
 * 만들며, 중복 입력은 한 번만 셉니다. 길이 필터에서 벗어난 구간은 통째로 제외합니다.
 *
 * @param teeth - 선택할 FDI 코드 목록. 입력 순서는 결과 순서에 영향을 주지 않습니다.
 * @param options - 완성된 구간에 적용할 길이 필터.
 * @returns 영구치 상악, 영구치 하악, 유치 상악, 유치 하악 순의 구간. 각 구간은 환자의 오른쪽에서 왼쪽으로 진행합니다.
 *
 * @example
 * ```ts
 * groupContiguousTeeth([21, 11, 11, 48]); // [[11, 21], [48]]
 * ```
 */
export function groupContiguousTeeth(
  teeth: readonly FdiTooth[],
  { exactLength, minLength = 1, maxLength = Infinity }: ToothGroupOptions = {},
): FdiTooth[][] {
  const selected = new Set(teeth);
  const groups: FdiTooth[][] = [];

  for (const arch of Object.values(DENTAL_ARCHES)) {
    let run: FdiTooth[] | undefined;
    for (const tooth of arch) {
      if (!selected.has(tooth)) {
        run = undefined;
        continue;
      }
      if (!run) {
        run = [];
        groups.push(run);
      }
      run.push(tooth);
    }
  }

  return groups.filter(
    ({ length }) => length >= minLength && length <= maxLength && (exactLength === undefined || length === exactLength),
  );
}

const compareCodes = new Intl.Collator("en", { numeric: true }).compare;

/**
 * FDI 치아 목록을 하나의 # 접두사를 가진 쉼표 구분 범위로 표시합니다.
 *
 * 각 연속 구간을 사분면 경계에서 나눈 다음 표시 코드의 숫자 순서를 반영해
 * 정렬합니다. 각 구간은 단일 코드 또는 하이픈으로 연결한 양 끝 코드로 표시합니다.
 *
 * @param teeth - 표시할 FDI 코드 목록. Universal 표기를 선택해도 FDI 코드를 제공해야 합니다.
 * @param notation - 출력 표기법. 기본값은 FDI입니다.
 * @returns 범위 문자열. 표시할 치아가 없으면 빈 문자열.
 *
 * @example
 * ```ts
 * formatToothRange([12, 11, 21, 22]); // "#11-12,21-22"
 * ```
 */
export function formatToothRange(teeth: readonly FdiTooth[], notation: DentalNotation = "FDI"): string {
  const ranges = groupContiguousTeeth(teeth).flatMap(([first, ...rest]) => {
    if (first === undefined) return [];
    const quadrant = getToothQuadrant(first);
    const midline = rest.findIndex((tooth) => getToothQuadrant(tooth) !== quadrant);
    return midline === -1 ? [[first, ...rest]] : [[first, ...rest.slice(0, midline)], rest.slice(midline)];
  });

  const codes = ranges
    .map((run) => (notation === "UNIVERSAL" ? fdiToUniversal(run) : run.map(String)).sort(compareCodes))
    .sort(([first = ""], [second = ""]) => compareCodes(first, second));

  return codes.length
    ? `#${codes.map((run) => (run.length === 1 ? run[0] : `${run[0]}-${run[run.length - 1]}`)).join(",")}`
    : "";
}

/**
 * 격자 또는 해부학 차트의 기본 접근성 이름으로 쓸 영어 요약을 만듭니다.
 *
 * @param options - 표시 표기법, 선택·결손 FDI 코드 및 과잉치 목록.
 * @returns 표기법과 선택·결손 범위, 그리고 과잉치가 있을 때 그 레이블을 담은 요약. 빈 범위는 "none"으로 표시합니다.
 */
export function describeTeethGraph({
  notation = "FDI",
  selected = [],
  missing = [],
  supernumerary,
}: Pick<ChartOptions, "notation" | "selected" | "missing" | "supernumerary"> = {}): string {
  const name = notation === "UNIVERSAL" ? "Universal" : "FDI";
  const summary = `${name} dental chart. Selected: ${formatToothRange(selected, notation) || "none"}. Missing: ${formatToothRange(missing, notation) || "none"}.`;
  return summary + formatSupernumerarySummary(supernumerary);
}

/**
 * 차트 접근성 요약에 덧붙일 과잉치 목록을 영어로 표시합니다.
 *
 * @param supernumerary - 입력 순서대로 표시할 과잉치 목록. 레이블을 생략하면 식별자를 사용합니다.
 * @returns 공백으로 시작하는 요약 문장. 과잉치가 없으면 빈 문자열.
 */
export function formatSupernumerarySummary(supernumerary?: readonly SupernumeraryTooth[]): string {
  if (!supernumerary?.length) return "";
  const labels = supernumerary.map(({ id, label }) => label ?? id);
  return ` Supernumerary: ${labels.join(", ")}.`;
}
