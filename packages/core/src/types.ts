import type { DENTAL_ARCHES, UNIVERSAL_CODES } from "./constants.js";

type DentalArches = typeof DENTAL_ARCHES;

/** 영구치 32개와 유치 20개에 해당하는 유효한 두 자리 숫자 FDI 코드. */
export type FdiTooth = DentalArches[keyof DentalArches][number];
/** Universal 표기의 문자열 코드. 영구치는 "1"–"32", 유치는 대문자 "A"–"T"를 사용합니다. */
export type UniversalTooth = (typeof UNIVERSAL_CODES)[number];
/** 치아의 표시 표기법. 차트 데이터와 상호작용 결과의 치아 식별에는 FDI 코드를 사용합니다. */
export type DentalNotation = "FDI" | "UNIVERSAL";
/** 차트에서 사용할 영구치 또는 유치 집합. */
export type Dentition = "permanent" | "primary";
/** 격자 차트에서 요청하는 렌더러. Canvas는 읽기 전용이며 Universal 표기는 렌더링 조건에 따라 텍스트로 표시됩니다. */
export type ChartRenderer = "svg" | "canvas";
/** 치열에 관계없이 정규화된 사분면 번호. 환자 기준으로 1은 우상, 2는 좌상, 3은 좌하, 4는 우하입니다. */
export type Quadrant = 1 | 2 | 3 | 4;

/** 차트에 제공되는 CSS 및 3D 테마의 식별자. */
export type ChartTheme = "default" | "clinical" | "radiology" | "pediatric" | "high-contrast" | "paper";

/** 해부학 차트와 3D 뷰에서 사용할 수 있는 치아 상태 값. 표시 규칙은 렌더러에 따라 다릅니다. */
export type ToothStatus = "healthy" | "caries" | "filled" | "crown" | "implant" | "root-canal" | "missing";

/** FDI 코드로 색인한 부분 상태 맵. 상태를 지정할 치아의 키만 제공할 수 있습니다. */
export type ToothStatusMap = Partial<Record<FdiTooth, ToothStatus>>;

/** 치아 위치와 치열로 결정하는 형태 분류. 유치에는 소구치가 없습니다. */
export type ToothKind = "incisor" | "canine" | "premolar" | "molar";

/** 해부학 차트의 배치. 곡선형 치열궁 또는 정면을 보는 두 개의 직선 행을 선택합니다. */
export type AnatomicalLayout = "arch" | "linear";

/** 연속 구간에 적용하는 길이 필터. 전체 구간을 구성한 후 지정한 조건을 모두 적용합니다. */
export interface ToothGroupOptions {
  /** 구간의 정확한 길이. 생략하면 최솟값과 최댓값 조건만 적용합니다. */
  exactLength?: number;
  /** 포함할 최소 치아 수. 기본값은 1이며 경계값을 포함합니다. */
  minLength?: number;
  /** 포함할 최대 치아 수. 기본값은 Infinity이며 경계값을 포함합니다. */
  maxLength?: number;
}

/** FDI 격자를 Canvas 2D에 한 번 그리는 데 필요한 대상, 크기, 색상 및 치아 데이터. */
export interface FdiCanvasRenderOptions {
  /** 백킹 스토어에 직접 그릴 HTML Canvas 요소. */
  canvas: HTMLCanvasElement;
  /** 백킹 스토어의 크기를 계산할 때 사용할 논리적 너비. 기본값은 320입니다. */
  width?: number;
  /** 백킹 스토어의 크기를 계산할 때 사용할 논리적 높이. 기본값은 80입니다. */
  height?: number;
  /** 논리적 크기에 곱할 픽셀 비율. 기본값은 소유 창의 픽셀 비율 또는 1이며, 잘못된 비율은 1로 처리합니다. */
  devicePixelRatio?: number;
  /** 축과 치아 글리프를 그릴 Canvas 색상. 기본값은 검정입니다. */
  foreground?: string;
  /** 백킹 스토어를 비운 후 채울 Canvas 색상. 기본값은 투명입니다. */
  background?: string;
  /** 격자에 글리프로 표시할 FDI 코드. */
  selected?: readonly FdiTooth[] | undefined;
  /** 격자에 ×로 표시할 FDI 코드. 같은 위치의 선택 글리프보다 우선합니다. */
  missing?: readonly FdiTooth[] | undefined;
}

/**
 * 공통 격자 차트 옵션. selected와 missing은 표시 표기법과 관계없이 숫자 FDI 코드를 받습니다.
 *
 * @remarks
 * Canvas는 읽기 전용입니다. Universal 표기로 치아를 개별 표시하려면 SVG와 상호작용을 함께 활성화하세요.
 * 그 외의 Universal 차트에서는 선택된 치아를 범위 문자열로 표시합니다.
 */
export interface ChartOptions {
  /** 표시 표기법. 기본값은 "FDI"입니다. */
  notation?: DentalNotation | undefined;
  /** 요청할 격자 렌더러. 기본값은 "svg"입니다. */
  renderer?: ChartRenderer | undefined;
  /** 지원하는 컴포넌트에서 사용할 CSS 테마 식별자. */
  theme?: ChartTheme | undefined;
  /** 선택한 치아의 FDI 코드. Universal 텍스트의 범위를 구성하는 데도 사용합니다. */
  selected?: readonly FdiTooth[] | undefined;
  /** 결손 치아의 FDI 코드. 격자에서 같은 위치의 선택 치아보다 우선합니다. */
  missing?: readonly FdiTooth[] | undefined;
  /** 표시 너비(px). 생략하면 SVG와 Canvas는 160px이고 텍스트는 너비를 지정하지 않습니다. */
  width?: number | undefined;
  /** 표시 높이(px). 생략하면 SVG와 Canvas는 40px이고 텍스트는 높이를 지정하지 않습니다. */
  height?: number | undefined;
  /** 축, 글리프 또는 텍스트의 CSS 전경색. 생략하면 차트 CSS 변수의 색상을 사용합니다. */
  foreground?: string | undefined;
  /** 차트의 CSS 배경색. 생략하면 차트 CSS 변수의 색상을 사용합니다. */
  background?: string | undefined;
  /** 생성된 표기법·선택·결손 요약 대신 사용할 접근성 이름. */
  ariaLabel?: string | undefined;
}
