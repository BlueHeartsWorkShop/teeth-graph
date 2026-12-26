import { DENTAL_ARCHES } from "./constants.js";
import { fdiToUniversal, getToothQuadrant } from "./numbering.js";
import type { DentalNotation, FdiTooth, ToothGroupOptions } from "./types.js";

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

export function describeTeethGraph({
  notation = "FDI",
  selected = [],
  missing = [],
}: {
  notation?: DentalNotation | undefined;
  selected?: readonly FdiTooth[] | undefined;
  missing?: readonly FdiTooth[] | undefined;
} = {}): string {
  const name = notation === "UNIVERSAL" ? "Universal" : "FDI";
  return `${name} dental chart. Selected: ${formatToothRange(selected, notation) || "none"}. Missing: ${formatToothRange(missing, notation) || "none"}.`;
}
