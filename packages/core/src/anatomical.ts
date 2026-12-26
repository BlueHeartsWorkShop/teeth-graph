import { DENTAL_ARCHES } from "./constants.js";
import { fdiToUniversal, isPrimaryTooth } from "./numbering.js";
import type {
  AnatomicalLayout,
  DentalNotation,
  Dentition,
  FdiTooth,
  ToothKind,
  ToothStatus,
  ToothStatusMap,
} from "./types.js";

export interface AnatomicalToothCell {
  readonly tooth: FdiTooth;
  readonly code: string;
  readonly kind: ToothKind;
  readonly arch: "upper" | "lower";
  readonly primary: boolean;
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
  readonly scaleX: number;
  readonly scaleY: number;
  readonly labelX: number;
  readonly labelY: number;
  readonly crownPath: string;
  readonly detailPath: string;
  readonly selected: boolean;
  readonly missing: boolean;
  readonly status: ToothStatus;
}

export interface AnatomicalChartOptions {
  layout?: AnatomicalLayout | undefined;
  dentition?: Dentition | undefined;
  notation?: DentalNotation | undefined;
  selected?: readonly FdiTooth[] | undefined;
  missing?: readonly FdiTooth[] | undefined;
  statuses?: ToothStatusMap | undefined;
}

export interface AnatomicalChartModel {
  readonly layout: AnatomicalLayout;
  readonly width: number;
  readonly height: number;
  readonly viewBox: string;
  readonly upperGumPath: string;
  readonly lowerGumPath: string;
  readonly teeth: readonly AnatomicalToothCell[];
}

export function getToothKind(tooth: FdiTooth): ToothKind {
  const pos = tooth % 10;
  if (isPrimaryTooth(tooth)) {
    if (pos <= 2) return "incisor";
    if (pos === 3) return "canine";
    return "molar";
  }
  if (pos <= 2) return "incisor";
  if (pos === 3) return "canine";
  if (pos <= 5) return "premolar";
  return "molar";
}

/** Centered SVG crown paths in local [-14..14, -14..14] coordinates. */
const ARCH_CROWN_PATHS: Readonly<Record<ToothKind, { crown: string; detail: string }>> = {
  incisor: {
    crown: "M -9,-7 C -9,-12 9,-12 9,-7 L 10,5 C 10,10 5,12 0,12 C -5,12 -10,10 -10,5 Z",
    detail: "M -6,-5 Q 0,-7 6,-5",
  },
  canine: {
    crown: "M 0,-13 C 6,-11 10,-6 10,1 C 10,8 6,12 0,12 C -6,12 -10,8 -10,1 C -10,-6 -6,-11 0,-13 Z",
    detail: "M 0,-9 L 0,7 M -5,0 Q 0,-3 5,0",
  },
  premolar: {
    crown: "M -11,-4 C -11,-11 -5,-13 0,-12 C 5,-13 11,-11 11,-4 C 11,6 7,12 0,12 C -7,12 -11,6 -11,-4 Z",
    detail: "M -7,0 Q 0,3 7,0 M 0,-6 L 0,6",
  },
  molar: {
    crown:
      "M -13,-6 C -13,-12 -6,-13 0,-11 C 6,-13 13,-12 13,-6 C 14,0 13,8 9,12 C 5,14 2,12 0,11 C -2,12 -5,14 -9,12 C -13,8 -14,0 -13,-6 Z",
    detail: "M -8,0 L 8,0 M 0,-7 L 0,7 M -4,-4 L 4,4 M 4,-4 L -4,4",
  },
};

/** Front-facing odontogram crown+root silhouette in local [-14..14, -22..22] space (crown faces +Y for upper). */
const LINEAR_CROWN_PATHS: Readonly<Record<ToothKind, { crown: string; detail: string }>> = {
  incisor: {
    crown: "M -5,-20 Q 0,-23 5,-20 L 8,-2 C 10,3 10,13 8,17 L -8,17 C -10,13 -10,3 -8,-2 Z",
    detail: "M -8,-1 Q 0,2 8,-1",
  },
  canine: {
    crown: "M -4,-22 Q 0,-25 4,-22 L 8,-2 C 10,4 9,11 0,19 C -9,11 -10,4 -8,-2 Z",
    detail: "M -8,-1 Q 0,2 8,-1 M 0,1 L 0,14",
  },
  premolar: {
    crown: "M -6,-20 L -3,-22 L 0,-12 L 3,-22 L 6,-20 L 9,-2 C 11,4 10,14 5,17 Q 0,14 -5,17 C -10,14 -11,4 -9,-2 Z",
    detail: "M -9,-1 Q 0,2 9,-1 M 0,2 L 0,13",
  },
  molar: {
    crown:
      "M -10,-19 L -6,-21 L -3,-9 L 0,-20 L 3,-9 L 6,-21 L 10,-19 L 12,-2 C 13,5 12,15 7,17 Q 0,13 -7,17 C -12,15 -13,5 -12,-2 Z",
    detail: "M -12,-1 Q 0,2 12,-1 M -4,3 L -4,12 M 4,3 L 4,12",
  },
};

function resolveStatus(
  tooth: FdiTooth,
  missingSet: ReadonlySet<FdiTooth>,
  statuses: ToothStatusMap | undefined,
): ToothStatus {
  if (missingSet.has(tooth)) return "missing";
  return statuses?.[tooth] ?? "healthy";
}

function buildArchLayout(
  dentition: Dentition,
  notation: DentalNotation,
  selectedSet: ReadonlySet<FdiTooth>,
  missingSet: ReadonlySet<FdiTooth>,
  statuses: ToothStatusMap | undefined,
): AnatomicalChartModel {
  const width = 640;
  const height = 460;
  const cx = width / 2;
  const upperTeeth = dentition === "primary" ? DENTAL_ARCHES.upperPrimary : DENTAL_ARCHES.upperPermanent;
  const lowerTeeth = dentition === "primary" ? DENTAL_ARCHES.lowerPrimary : DENTAL_ARCHES.lowerPermanent;

  const teeth: AnatomicalToothCell[] = [];
  const count = upperTeeth.length;
  const half = count / 2;
  const rx = dentition === "primary" ? 175 : 225;
  const ry = dentition === "primary" ? 132 : 162;

  const addArch = (archTeeth: readonly FdiTooth[], arch: "upper" | "lower") => {
    const isUpper = arch === "upper";
    const cy = isUpper ? 210 : 250;
    const dir = isUpper ? -1 : 1;

    archTeeth.forEach((tooth, idx) => {
      // idx goes from patient right posterior (0) to patient left posterior (count - 1)
      const norm = (idx + 0.5 - half) / half; // -1 .. +1
      const theta = norm * Math.PI * 0.47;
      const x = cx + rx * Math.sin(theta);
      const y = cy + dir * ry * Math.cos(theta);

      const kind = getToothKind(tooth);
      const scaleBase = dentition === "primary" ? 0.88 : 1.0;
      const sizeBoost = kind === "molar" ? 1.08 : kind === "incisor" ? 0.92 : 1.0;
      const rotationDeg = ((theta * 180) / Math.PI) * (isUpper ? 1 : -1);

      // Place tooth code label slightly inward toward the center of the arch
      const labelOffset = dentition === "primary" ? 26 : 30;
      const labelX = x - Math.sin(theta) * labelOffset;
      const labelY = y - dir * Math.cos(theta) * labelOffset;
      const status = resolveStatus(tooth, missingSet, statuses);
      const paths = ARCH_CROWN_PATHS[kind];

      teeth.push({
        tooth,
        code: notation === "UNIVERSAL" ? fdiToUniversal(tooth) : String(tooth),
        kind,
        arch,
        primary: isPrimaryTooth(tooth),
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
        rotation: Math.round(rotationDeg * 10) / 10,
        scaleX: Math.round(scaleBase * sizeBoost * 100) / 100,
        scaleY: Math.round(scaleBase * sizeBoost * (isUpper ? 1 : -1) * 100) / 100,
        labelX: Math.round(labelX * 10) / 10,
        labelY: Math.round(labelY * 10) / 10,
        crownPath: paths.crown,
        detailPath: paths.detail,
        selected: selectedSet.has(tooth),
        missing: status === "missing",
        status,
      });
    });
  };

  addArch(upperTeeth, "upper");
  addArch(lowerTeeth, "lower");

  const upperGumPath = `M ${cx - rx - 14} 212 A ${rx + 14} ${ry + 16} 0 0 1 ${cx + rx + 14} 212`;
  const lowerGumPath = `M ${cx - rx - 14} 248 A ${rx + 14} ${ry + 16} 0 0 0 ${cx + rx + 14} 248`;

  return {
    layout: "arch",
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    upperGumPath,
    lowerGumPath,
    teeth,
  };
}

function buildLinearLayout(
  dentition: Dentition,
  notation: DentalNotation,
  selectedSet: ReadonlySet<FdiTooth>,
  missingSet: ReadonlySet<FdiTooth>,
  statuses: ToothStatusMap | undefined,
): AnatomicalChartModel {
  const width = 640;
  const height = 240;
  const upperTeeth = dentition === "primary" ? DENTAL_ARCHES.upperPrimary : DENTAL_ARCHES.upperPermanent;
  const lowerTeeth = dentition === "primary" ? DENTAL_ARCHES.lowerPrimary : DENTAL_ARCHES.lowerPermanent;

  const teeth: AnatomicalToothCell[] = [];
  const count = upperTeeth.length;
  const marginX = dentition === "primary" ? 110 : 28;
  const usableW = width - marginX * 2;
  const stepX = usableW / count;

  const addRow = (archTeeth: readonly FdiTooth[], arch: "upper" | "lower") => {
    const isUpper = arch === "upper";
    const y = isUpper ? 64 : 176;
    const labelY = isUpper ? 106 : 134;

    archTeeth.forEach((tooth, idx) => {
      const x = marginX + stepX * (idx + 0.5);
      const kind = getToothKind(tooth);
      const scale = dentition === "primary" ? 0.95 : 1.0;
      const status = resolveStatus(tooth, missingSet, statuses);
      const paths = LINEAR_CROWN_PATHS[kind];

      teeth.push({
        tooth,
        code: notation === "UNIVERSAL" ? fdiToUniversal(tooth) : String(tooth),
        kind,
        arch,
        primary: isPrimaryTooth(tooth),
        x: Math.round(x * 10) / 10,
        y,
        rotation: 0,
        scaleX: scale,
        scaleY: isUpper ? scale : -scale,
        labelX: Math.round(x * 10) / 10,
        labelY,
        crownPath: paths.crown,
        detailPath: paths.detail,
        selected: selectedSet.has(tooth),
        missing: status === "missing",
        status,
      });
    });
  };

  addRow(upperTeeth, "upper");
  addRow(lowerTeeth, "lower");

  return {
    layout: "linear",
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    upperGumPath: `M ${marginX - 10} 54 H ${width - marginX + 10}`,
    lowerGumPath: `M ${marginX - 10} 186 H ${width - marginX + 10}`,
    teeth,
  };
}

export function buildAnatomicalChart(options: AnatomicalChartOptions = {}): AnatomicalChartModel {
  const { layout = "arch", dentition = "permanent", notation = "FDI", selected = [], missing = [], statuses } = options;
  const selectedSet = new Set(selected);
  const missingSet = new Set(missing);

  if (layout === "linear") {
    return buildLinearLayout(dentition, notation, selectedSet, missingSet, statuses);
  }
  return buildArchLayout(dentition, notation, selectedSet, missingSet, statuses);
}
