import type { DENTAL_ARCHES, UNIVERSAL_CODES } from "./constants.js";

type DentalArches = typeof DENTAL_ARCHES;

export type FdiTooth = DentalArches[keyof DentalArches][number];
export type UniversalTooth = (typeof UNIVERSAL_CODES)[number];
export type DentalNotation = "FDI" | "UNIVERSAL";
export type Dentition = "permanent" | "primary";
export type ChartRenderer = "svg" | "canvas";
export type Quadrant = 1 | 2 | 3 | 4;

export type ChartTheme = "default" | "clinical" | "radiology" | "pediatric" | "high-contrast" | "paper";

export type ToothStatus = "healthy" | "caries" | "filled" | "crown" | "implant" | "root-canal" | "missing";

export type ToothStatusMap = Partial<Record<FdiTooth, ToothStatus>>;

export type ToothKind = "incisor" | "canine" | "premolar" | "molar";

export type AnatomicalLayout = "arch" | "linear";

export interface ToothGroupOptions {
  exactLength?: number;
  minLength?: number;
  maxLength?: number;
}

export interface FdiCanvasRenderOptions {
  canvas: HTMLCanvasElement;
  width?: number;
  height?: number;
  devicePixelRatio?: number;
  foreground?: string;
  background?: string;
  selected?: readonly FdiTooth[] | undefined;
  missing?: readonly FdiTooth[] | undefined;
}

/** Tooth inputs use FDI codes in either display notation. */
export interface ChartOptions {
  notation?: DentalNotation | undefined;
  renderer?: ChartRenderer | undefined;
  theme?: ChartTheme | undefined;
  selected?: readonly FdiTooth[] | undefined;
  missing?: readonly FdiTooth[] | undefined;
  width?: number | undefined;
  height?: number | undefined;
  foreground?: string | undefined;
  background?: string | undefined;
  ariaLabel?: string | undefined;
}
