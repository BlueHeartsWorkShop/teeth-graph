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

/** 해부학 SVG에서 한 치아를 그리는 데 필요한 식별자, 좌표, 경로 및 상태. */
export interface AnatomicalToothCell {
  /** 표시 표기법과 무관하게 유지되는 숫자 FDI 식별자. */
  readonly tooth: FdiTooth;
  /** 선택한 표기법에 맞춰 표시할 치아 코드 문자열. */
  readonly code: string;
  /** SVG 경로 선택에 사용하는 치아 형태 분류. */
  readonly kind: ToothKind;
  /** 치아가 속한 상악 또는 하악. */
  readonly arch: "upper" | "lower";
  /** 유치이면 true. */
  readonly primary: boolean;
  /** 차트 좌표계에서 치아 경로 원점의 가로 좌표. */
  readonly x: number;
  /** 차트 좌표계에서 치아 경로 원점의 세로 좌표. */
  readonly y: number;
  /** SVG 변환에 적용할 회전 각도(도). 직선 배치는 0입니다. */
  readonly rotation: number;
  /** 치아 경로에 적용할 수평 배율. */
  readonly scaleX: number;
  /** 치아 경로에 적용할 수직 배율. 하악은 음수로 뒤집습니다. */
  readonly scaleY: number;
  /** 차트 좌표계에서 치아 번호 레이블의 가로 좌표. */
  readonly labelX: number;
  /** 차트 좌표계에서 치아 번호 레이블의 세로 좌표. */
  readonly labelY: number;
  /** 치아의 로컬 좌표로 표현한 SVG 외곽 경로. 직선 배치에서는 뿌리 윤곽도 포함합니다. */
  readonly crownPath: string;
  /** 치아의 로컬 좌표로 표현한 SVG 내부 디테일 경로. */
  readonly detailPath: string;
  /** 치아가 선택 목록에 포함되었는지 여부. */
  readonly selected: boolean;
  /** 최종 상태가 "missing"인지 여부. */
  readonly missing: boolean;
  /** 결손 목록과 상태 맵으로 정한 표시 상태. 둘 다 지정하지 않으면 healthy입니다. */
  readonly status: ToothStatus;
}

/** 해부학 모델의 배치, 치열, 표기법 및 FDI 치아 상태를 구성하는 옵션. */
export interface AnatomicalChartOptions {
  /** 치열궁 또는 직선 행 배치. 기본값은 "arch"입니다. */
  layout?: AnatomicalLayout | undefined;
  /** 두 악궁에 포함할 치열. 기본값은 "permanent"입니다. */
  dentition?: Dentition | undefined;
  /** 레이블 표기법. 기본값은 "FDI"이며 모든 치아 데이터는 FDI 코드를 사용합니다. */
  notation?: DentalNotation | undefined;
  /** 선택으로 표시할 FDI 코드. */
  selected?: readonly FdiTooth[] | undefined;
  /** 결손으로 표시할 FDI 코드. 해당 치아의 상태 맵 값을 "missing"으로 덮어씁니다. */
  missing?: readonly FdiTooth[] | undefined;
  /** 치아별 FDI 상태 맵. 결손 목록이나 상태 맵에 없는 치아는 healthy로 표시합니다. */
  statuses?: ToothStatusMap | undefined;
}

/** 해부학 차트를 그리는 데 필요한 SVG 좌표계, 잇몸 경로 및 치아 목록. */
export interface AnatomicalChartModel {
  /** 모델을 계산하는 데 사용한 배치. */
  readonly layout: AnatomicalLayout;
  /** SVG 좌표계 너비(640). */
  readonly width: number;
  /** SVG 좌표계 높이. 치열궁 배치는 460, 직선 배치는 240입니다. */
  readonly height: number;
  /** SVG viewBox 속성값. 원점은 왼쪽 위입니다. */
  readonly viewBox: string;
  /** 상악 잇몸 윤곽을 그릴 SVG 경로 데이터. */
  readonly upperGumPath: string;
  /** 하악 잇몸 윤곽을 그릴 SVG 경로 데이터. */
  readonly lowerGumPath: string;
  /** 상악 다음 하악 순의 전체 치아 목록. 각 악궁은 환자의 오른쪽에서 왼쪽으로 진행합니다. */
  readonly teeth: readonly AnatomicalToothCell[];
}

/**
 * FDI 치아를 치열과 정중선에서의 위치에 따라 분류합니다.
 *
 * @param tooth - 유효한 FDI 치아 코드.
 * @returns 앞니, 송곳니, 소구치 또는 대구치에 해당하는 분류. 유치의 4·5번 위치는 대구치입니다.
 */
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

/**
 * 브라우저나 DOM 없이 해부학 SVG의 치아 좌표와 경로를 계산합니다.
 *
 * 기본 모델은 FDI 표기의 영구치 치열궁입니다. 해당 치열의 모든 치아에 대해 상악부터
 * 항목을 만들고, 결손 치아도 모델에 남깁니다. 결손 목록이 상태 맵보다 우선하며,
 * 선택 여부는 결손 여부와 독립적으로 계산합니다.
 *
 * @param options - 배치, 치열, 표시 표기법 및 FDI 기준 선택·결손·상태 데이터.
 * @returns SVG 기본 치수, view box, 잇몸 경로와 치아 목록.
 *
 * @example
 * ```ts
 * const chart = buildAnatomicalChart({ layout: "linear", dentition: "primary", missing: [51] });
 * ```
 */
export function buildAnatomicalChart(options: AnatomicalChartOptions = {}): AnatomicalChartModel {
  const { layout = "arch", dentition = "permanent", notation = "FDI", selected = [], missing = [], statuses } = options;
  const selectedSet = new Set(selected);
  const missingSet = new Set(missing);

  if (layout === "linear") {
    return buildLinearLayout(dentition, notation, selectedSet, missingSet, statuses);
  }
  return buildArchLayout(dentition, notation, selectedSet, missingSet, statuses);
}
