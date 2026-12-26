import { type DENTAL_ARCHES, FDI_TO_UNIVERSAL, UNIVERSAL_TO_FDI } from "./constants.js";
import type { FdiTooth, Quadrant, UniversalTooth } from "./types.js";

const FDI_DIGIT_BASE = 10;
const FIRST_PRIMARY_QUADRANT = 5;
const QUADRANTS_PER_DENTITION = 4;
type PrimaryTooth = (typeof DENTAL_ARCHES)["upperPrimary" | "lowerPrimary"][number];

export function isFdiTooth(value: unknown): value is FdiTooth {
  return typeof value === "number" && Object.hasOwn(FDI_TO_UNIVERSAL, value);
}

export function isUniversalTooth(value: unknown): value is UniversalTooth {
  return typeof value === "string" && Object.hasOwn(UNIVERSAL_TO_FDI, value);
}

export function isPrimaryTooth(value: unknown): value is PrimaryTooth {
  return isFdiTooth(value) && Math.trunc(value / FDI_DIGIT_BASE) >= FIRST_PRIMARY_QUADRANT;
}

export function getToothQuadrant(tooth: FdiTooth): Quadrant {
  const fdiQuadrant = Math.trunc(tooth / FDI_DIGIT_BASE);
  return (fdiQuadrant > QUADRANTS_PER_DENTITION ? fdiQuadrant - QUADRANTS_PER_DENTITION : fdiQuadrant) as Quadrant;
}

export function fdiToUniversal(tooth: FdiTooth): UniversalTooth;
export function fdiToUniversal(teeth: readonly FdiTooth[]): UniversalTooth[];
export function fdiToUniversal(input: FdiTooth | readonly FdiTooth[]): UniversalTooth | UniversalTooth[] {
  return typeof input === "number" ? FDI_TO_UNIVERSAL[input] : input.map((tooth) => FDI_TO_UNIVERSAL[tooth]);
}

export function universalToFdi(code: string): FdiTooth | undefined;
export function universalToFdi(codes: readonly string[]): FdiTooth[];
export function universalToFdi(input: string | readonly string[]): FdiTooth | FdiTooth[] | undefined {
  if (typeof input !== "string") return input.map((code) => universalToFdi(code)).filter(isFdiTooth);

  const code = input.toUpperCase();
  return isUniversalTooth(code) ? UNIVERSAL_TO_FDI[code] : undefined;
}
