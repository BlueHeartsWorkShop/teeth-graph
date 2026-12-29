[English](./api.md)

# API 레퍼런스

이 문서는 배포 패키지 6개(Core, React, Vue, Svelte, Web Component, 3D) 전체 API를 다룹니다. 모든 패키지는 ESM 전용입니다. UI 패키지는 Core API 전체를 재수출하므로, 프레임워크 패키지에서 헬퍼나 타입을 import하는 것과 `@blueheartsworkshop/teeth-graph`에서 import하는 것은 동일합니다.

> **`theme` prop 제공 범위.** `theme`은 React 컴포넌트(`TeethGraph`, `AnatomicalTeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph`)와 3D(`createTeethGraph3D`, `TeethGraph3D`)에서만 적용됩니다. Vue·Svelte·Web Component에는 `theme` prop이 없으며, `getThemeClassName(theme)`이 반환하는 클래스를 차트 요소에 추가하거나 CSS 토큰을 직접 적용해야 합니다. Core `ChartOptions`는 공통 타입을 위해 `theme`을 포함하지만 실제로 소비하는 곳은 React와 3D뿐입니다.

## 1. Core — `@blueheartsworkshop/teeth-graph`

```sh
pnpm add @blueheartsworkshop/teeth-graph
```

서브패스: `.`(아래 모든 export), `./styles.css`(토큰, 테마 클래스, 격자·해부학 스타일). 런타임 의존성 없음.

### 1.1 번호 변환 함수

```ts
import {
  fdiToUniversal,
  getToothQuadrant,
  isFdiTooth,
  isPrimaryTooth,
  isUniversalTooth,
  universalToFdi,
} from "@blueheartsworkshop/teeth-graph";
```

| 함수               | 시그니처                                                                                      | 동작                                                                                                                                                                                                     |
| ------------------ | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `isFdiTooth`       | `(value: unknown) => value is FdiTooth`                                                       | 52개 FDI 테이블에 있는 숫자만 `true`입니다. `"11"` 같은 숫자 문자열은 거부합니다. 잘못된 예: `19`, `50`, `86`.                                                                                           |
| `isUniversalTooth` | `(value: unknown) => value is UniversalTooth`                                                 | 정규 문자열 `"1"`–`"32"`, 대문자 `"A"`–`"T"`만 `true`입니다. `"a"`는 `false`입니다.                                                                                                                      |
| `isPrimaryTooth`   | `(value: unknown) => value is PrimaryTooth`                                                   | FDI 코드를 먼저 검증한 뒤 사분면 5–8을 확인합니다.                                                                                                                                                       |
| `getToothQuadrant` | `(tooth: FdiTooth) => Quadrant`                                                               | 유치 사분면 5–8에서 4를 빼고 `1 \| 2 \| 3 \| 4`를 반환합니다. 예: `getToothQuadrant(65) === 2`.                                                                                                          |
| `fdiToUniversal`   | `(tooth: FdiTooth) => UniversalTooth` 또는 `(teeth: readonly FdiTooth[]) => UniversalTooth[]` | 무손실 변환. 배열 입력은 순서와 중복을 보존한 새 배열을 반환합니다.                                                                                                                                      |
| `universalToFdi`   | `(code: string) => FdiTooth \| undefined` 또는 `(codes: readonly string[]) => FdiTooth[]`     | 대문자로 정규화하며 공백은 **제거하지 않습니다**. 잘못된 단일 코드는 `undefined`, 배열의 잘못된 항목은 결과에서 제외합니다. 예: `universalToFdi("a") === 55`, `universalToFdi(["8", "a"])` → `[11, 55]`. |

### 1.2 범위·접근성 헬퍼

| 함수                         | 시그니처                                                                                             | 동작                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `groupContiguousTeeth`       | `(teeth: readonly FdiTooth[], options?: ToothGroupOptions) => FdiTooth[][]`                          | `Set`으로 중복을 제거하고 `upperPermanent`, `lowerPermanent`, `upperPrimary`, `lowerPrimary` 순으로 네 악궁을 순회합니다. 한 악궁 안에서는 정중선을 넘을 수 있지만 악궁·치열 경계를 넘지 않습니다. 완성된 구간에 `minLength`(기본 `1`), `maxLength`(기본 `Infinity`), `exactLength`를 경계 포함으로 적용합니다. `groupContiguousTeeth([21, 11, 11, 48])` → `[[11, 21], [48]]`. |
| `formatToothRange`           | `(teeth: readonly FdiTooth[], notation?: DentalNotation) => string`                                  | 그룹화 후 사분면 경계에서 구간을 나누고 `Intl.Collator("en", { numeric: true })`로 정렬합니다. 하나의 `#` 접두사와 쉼표로 구분한 단일 코드 또는 하이픈 끝 코드를 반환합니다. 빈 배열은 `""`. 예: `formatToothRange([12, 11, 21, 22]) === "#11-12,21-22"`, `"UNIVERSAL"`이면 `"#7-8,9-10"`.                                                                                     |
| `describeTeethGraph`         | `(options?: Pick<ChartOptions, "notation" \| "selected" \| "missing" \| "supernumerary">) => string` | 기본 영어 `aria-label`을 만듭니다. 이 네 필드만 읽으며 `statuses`, `dentition`, `layout`, `renderer`, `theme`, 크기, 색상은 포함하지 않습니다. 예: `FDI dental chart. Selected: #11. Missing: none.`. `supernumerary`가 비어 있지 않으면 ` Supernumerary: <레이블>.`을 덧붙입니다.                                                                                             |
| `formatSupernumerarySummary` | `(supernumerary?: readonly SupernumeraryTooth[]) => string`                                          | 입력 순서대로 `" Supernumerary: label1, label2."`를 반환합니다(`label`이 없으면 `id`). 비어 있거나 없으면 `""`.                                                                                                                                                                                                                                                                |

### 1.3 격자 배치와 상수

```ts
import {
  AXIS_STROKE,
  CELL_HEIGHT,
  CELL_WIDTH,
  CHART_AXES,
  CHART_HEIGHT,
  CHART_VIEW_BOX,
  CHART_WIDTH,
  FONT_SIZE,
  buildFdiGridCells,
  getToothAtPoint,
} from "@blueheartsworkshop/teeth-graph";
```

| 상수             | 값                            | 의미                                |
| ---------------- | ----------------------------- | ----------------------------------- |
| `CELL_WIDTH`     | `20`                          | 격자 한 열의 논리 너비              |
| `CELL_HEIGHT`    | `40`                          | 격자 한 행의 논리 높이              |
| `CHART_WIDTH`    | `320`                         | 16열 × 20                           |
| `CHART_HEIGHT`   | `80`                          | 2행 × 40(상악 0행, 하악 1행)        |
| `FONT_SIZE`      | `24`                          | FDI 글리프 글꼴 크기(view-box 단위) |
| `AXIS_STROKE`    | `1.5`                         | 중앙 구분선 획 두께                 |
| `CHART_VIEW_BOX` | `"0 0 320 80"`                | 공통 SVG `viewBox`                  |
| `CHART_AXES`     | `"M 0 40 H 320 M 160 0 V 80"` | 가로·세로 중앙선 경로               |

| 함수                | 시그니처                                                                           | 동작                                                                                                                                                                                                                                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `buildFdiGridCells` | `(selected?: readonly FdiTooth[], missing?: readonly FdiTooth[]) => FdiGridCell[]` | 잘못된 코드는 건너뜁니다. 유효한 선택을 먼저, 결손을 나중에 적용합니다. 같은 위치에서는 결손이 선택보다 우선하고, 선택끼리 겹치면 유치가 영구치보다 우선합니다. 같은 위치의 반복 결손은 마지막 항목을 사용합니다. 행·열 순으로 정렬해 반환합니다. 영구치 글리프는 위치 숫자, 유치는 `A`–`E`, 결손은 `×`(`kind`는 `"missing"`)입니다. |
| `getToothAtPoint`   | `(x: number, y: number, dentition?: Dentition) => FdiTooth \| undefined`           | 유한한 `0 ≤ x < 320`, `0 ≤ y < 80`만 취급합니다. 열은 `floor(x / 20)`, `y < 40`은 상악입니다. 기본은 `"permanent"`. `"primary"`에서는 3–12열이 중앙 정렬된 유치 아치에 대응하고 가장자리 열은 `undefined`를 반환합니다. 예: `getToothAtPoint(0, 0) === 18`, `getToothAtPoint(0, 0, "primary") === undefined`.                        |

`FdiGridCell` 필드: `key`(`"row:col"`), `tooth`, `col`(0–15), `row`(0–1), `x`, `y`(글리프 중심), `symbol`, `kind`(`"permanent" | "primary" | "missing"`).

### 1.4 차트·Canvas 헬퍼

| 함수                 | 시그니처                                                                                                                            | 동작                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chartPresentation`  | `(options: ChartOptions, interactive: boolean) => { surface, glyphSize, width, height, label, color, backgroundColor, fontFamily }` | 실제 표시 표면을 결정합니다. FDI는 요청 렌더러(기본 `"svg"`)를 사용합니다. Universal은 `renderer === "svg"` **이면서** interactive일 때만 SVG 격자이며 그 외에는 `"text"`입니다. `glyphSize`는 FDI `24`, Universal `14`. `width`/`height`는 SVG·Canvas에서 기본 `160`/`40`, 텍스트에서는 `undefined`. `label`은 `options.ariaLabel ?? describeTeethGraph(options)`. 색상 기본값은 `var(--tg-fg, #171717)` / `var(--tg-bg, transparent)`, 글꼴은 `var(--tg-font-family, ui-monospace, monospace)`. |
| `chartCells`         | `(options: ChartOptions, interactive: boolean) => { cells: FdiGridCell[]; targets: ChartTarget[] }`                                 | 비대화형이면 `targets: []`와 FDI 글리프를 반환합니다. 대화형이면 32개 격자 위치마다 투명 대상 하나를 만듭니다(표시 셀이 있으면 그 치아, 빈 칸은 해당 위치의 영구치). 대상 필드는 `key`, `x`, `y`, `tooth`, `label`(`Tooth <코드>[, missing]`), `pressed`(선택되어 있고 결손이 아닌 셀만 `true`). Universal 모드에서는 셀 기호가 Universal 코드(결손 `×` 제외)가 되고 레이블도 Universal 코드를 사용합니다.                                                                                        |
| `universalChartText` | `(options: ChartOptions) => string`                                                                                                 | `formatToothRange(selected ?? [], "UNIVERSAL")`.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `activateTooth`      | `(event: Pick<KeyboardEvent, "key" \| "preventDefault">, activate: () => void) => void`                                             | `Enter` 또는 Space(`" "`)에서 `preventDefault()` 후 `activate()`를 호출합니다. 다른 키는 무시합니다.                                                                                                                                                                                                                                                                                                                                                                                              |
| `renderFdiCanvas`    | `(options: FdiCanvasRenderOptions) => void`                                                                                         | 축과 글리프를 한 번 그립니다. 백킹 스토어를 `round(width * dpr) × round(height * dpr)`로 정합니다(잘못된 dpr은 `1`, 기본값 `width=320`, `height=80`, `foreground="#000000"`, `background="transparent"`). 2D 컨텍스트가 `null`이거나 픽셀 크기 한 축이 `0`이면 건너뜁니다. 클릭 대상은 만들지 않습니다.                                                                                                                                                                                           |
| `observeFdiCanvas`   | `(canvas: HTMLCanvasElement, options: Pick<ChartOptions, "selected" \| "missing">) => () => void`                                   | computed style의 `width`, `height`, `color`로 즉시 그리고, `ResizeObserver`(지원 시)와 창 `resize`에 맞춰 다시 그립니다. 정리 함수를 반환합니다. 소유 `window`가 없으면 아무 동작도 하지 않는 함수를 반환합니다.                                                                                                                                                                                                                                                                                  |

```ts
import { observeFdiCanvas, renderFdiCanvas } from "@blueheartsworkshop/teeth-graph";
import "@blueheartsworkshop/teeth-graph/styles.css";

const canvas = document.querySelector<HTMLCanvasElement>("#chart")!;
// 명시적 1회 HiDPI 그리기(CSS 320×80, DPR 2에서 백킹 스토어 640×160)
renderFdiCanvas({ canvas, width: 320, height: 80, devicePixelRatio: 2, selected: [11], missing: [48] });

// 또는 CSS 크기·색상과 동기화
const stop = observeFdiCanvas(canvas, { selected: [11], missing: [48] });
// 나중에: stop();
```

### 1.5 해부학 모델

```ts
import { buildAnatomicalChart, getToothKind } from "@blueheartsworkshop/teeth-graph";
```

| 함수                   | 시그니처                                                     | 동작                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getToothKind`         | `(tooth: FdiTooth) => ToothKind`                             | 위치 1–2 → `"incisor"`, 3 → `"canine"`, 영구치 4–5 → `"premolar"`, 유치 4–5 → `"molar"`, 6–8 → `"molar"`.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `buildAnatomicalChart` | `(options?: AnatomicalChartOptions) => AnatomicalChartModel` | DOM 없이 2D SVG 오돈토그램 모델을 계산합니다. 기본값: `layout="arch"`, `dentition="permanent"`, `notation="FDI"`, `selected=[]`, `missing=[]`, `statuses=undefined`, `supernumerary=[]`. 상악 다음 하악 순이며 혼합치열은 52개 셀(상악 영구치, 상악 유치, 하악 영구치, 하악 유치)입니다. viewBox는 `arch` `0 0 640 460`, `linear` `0 0 640 240`, `linear`+`mixed` `0 0 640 320`입니다. `missing`은 해당 치아의 `statuses` 값을 `"missing"`으로 덮습니다. 결손 치아도 모델에 남고 `selected`는 결손 여부와 독립적으로 계산합니다. |

`AnatomicalToothCell` 필드: `tooth`, `code`(표기 형식), `kind`, `arch`(`"upper" | "lower"`), `primary`, `x`, `y`, `rotation`(도), `scaleX`, `scaleY`(하악은 음수), `labelX`, `labelY`, `crownPath`, `detailPath`, `selected`, `missing`, `status`.

`AnatomicalSupernumeraryCell` 필드: `id`, `label`, `arch`, `kind`, `side`, `x`, `y`, `rotation`, `scaleX`, `scaleY`, `labelX`, `labelY`, `crownPath`, `detailPath`, `selected`, `missing`, `status`, `source`(원본 `SupernumeraryTooth`).

`AnatomicalChartModel` 필드: `layout`, `width`, `height`, `viewBox`, `upperGumPath`, `lowerGumPath`, `teeth`, `supernumerary`.

```ts
const model = buildAnatomicalChart({ layout: "linear", dentition: "mixed", missing: [51], statuses: { 16: "caries" } });
model.viewBox; // "0 0 640 320"
model.teeth.length; // 52
model.teeth[0]?.tooth; // 18
```

### 1.6 테마 메타데이터와 헬퍼

| Export                | 타입 / 시그니처                               | 비고                                                                                                                                                                                                                                              |
| --------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CHART_THEMES`        | `readonly ChartThemeMeta[]`(동결)             | 순서: `default`, `clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`. 각 항목은 `id`, `label`, `colorScheme`(`"system" \| "light" \| "dark"`), `previewBg`, `previewFg`, `previewAccent`.                                              |
| `TOOTH_STATUS_COLORS` | `Readonly<Record<ToothStatus, string>>`(동결) | `healthy #f4f1ea`, `caries #dc2626`, `filled #2563eb`, `crown #d97706`, `implant #7c3aed`, `root-canal #db2777`, `missing #94a3b8`, `impacted #0891b2`, `pontic #4f46e5`, `retained-root #92400e`. 3D가 직접 사용하고 2D는 CSS 토큰을 사용합니다. |
| `getThemeClassName`   | `(theme: ChartTheme \| undefined) => string`  | `undefined` 또는 `"default"`면 `""`, 그 외에는 `tg--theme-<id>`.                                                                                                                                                                                  |

```ts
import { CHART_THEMES, TOOTH_STATUS_COLORS, getThemeClassName } from "@blueheartsworkshop/teeth-graph";

CHART_THEMES.map((t) => t.id); // ["default", "clinical", "radiology", "pediatric", "high-contrast", "paper"]
getThemeClassName("clinical"); // "tg--theme-clinical"
TOOTH_STATUS_COLORS.caries; // "#dc2626"
```

### 1.7 조회 상수

| 상수               | 타입                                                                             | 비고                                                                                                                                          |
| ------------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `DENTAL_ARCHES`    | `{ upperPermanent, lowerPermanent, upperPrimary, lowerPrimary }`(읽기 전용 튜플) | 각 배열은 환자 오른쪽 → 왼쪽 순서입니다. 예: `upperPermanent`는 `18, 17, …, 11, 21, …, 28`, `lowerPrimary`는 `85, 84, 83, 82, 81, 71, …, 75`. |
| `UNIVERSAL_CODES`  | 읽기 전용 튜플                                                                   | `"1"`–`"32"` 뒤에 `"A"`–`"T"`.                                                                                                                |
| `FDI_TO_UNIVERSAL` | `Readonly<Record<FdiTooth, UniversalTooth>>`(동결)                               | 코드 직접 조회.                                                                                                                               |
| `UNIVERSAL_TO_FDI` | `Readonly<Record<UniversalTooth, FdiTooth>>`(동결)                               | 역방향 코드 조회.                                                                                                                             |

전체 FDI/Universal 대응과 혼합치열 배치는 [임상 차팅](./clinical-charting.ko.md)을 참조합니다.

### 1.8 Core 타입과 옵션 형태

| 타입                     | 정의 요약                                                                                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `FdiTooth`               | 유효한 두 자리 숫자 FDI 코드 52개(영구치+유치)의 유니언                                                                                                                                                            |
| `UniversalTooth`         | `"1"`–`"32"` 및 `"A"`–`"T"` 문자열 유니언                                                                                                                                                                          |
| `DentalNotation`         | `"FDI" \| "UNIVERSAL"`(표시 전용, 데이터는 항상 FDI)                                                                                                                                                               |
| `Dentition`              | `"permanent" \| "primary" \| "mixed"`                                                                                                                                                                              |
| `ChartRenderer`          | `"svg" \| "canvas"`                                                                                                                                                                                                |
| `Quadrant`               | `1 \| 2 \| 3 \| 4`                                                                                                                                                                                                 |
| `ChartTheme`             | `"default" \| "clinical" \| "radiology" \| "pediatric" \| "high-contrast" \| "paper"`                                                                                                                              |
| `ToothStatus`            | `"healthy" \| "caries" \| "filled" \| "crown" \| "implant" \| "root-canal" \| "missing" \| "impacted" \| "pontic" \| "retained-root"`                                                                              |
| `ToothStatusMap`         | `Partial<Record<FdiTooth, ToothStatus>>`                                                                                                                                                                           |
| `ToothKind`              | `"incisor" \| "canine" \| "premolar" \| "molar"`                                                                                                                                                                   |
| `SupernumeraryKind`      | `"conical" \| "tuberculate" \| "supplemental" \| "odontoma"`                                                                                                                                                       |
| `SupernumerarySide`      | `"center" \| "buccal" \| "palatal" \| "lingual" \| "mesial" \| "distal"`                                                                                                                                           |
| `AnatomicalLayout`       | `"arch" \| "linear"`                                                                                                                                                                                               |
| `SupernumeraryTooth`     | `{ id: string; label?: string; arch: "upper" \| "lower"; between?: readonly [FdiTooth, FdiTooth]; near?: FdiTooth; side?: SupernumerarySide; kind?: SupernumeraryKind; status?: ToothStatus; selected?: boolean }` |
| `ToothGroupOptions`      | `{ exactLength?: number; minLength?: number; maxLength?: number }`                                                                                                                                                 |
| `ChartOptions`           | `{ notation?; renderer?; theme?; selected?; missing?; supernumerary?; width?; height?; foreground?; background?; ariaLabel? }`                                                                                     |
| `FdiCanvasRenderOptions` | `{ canvas: HTMLCanvasElement; width?; height?; devicePixelRatio?; foreground?; background?; selected?; missing? }`                                                                                                 |
| `AnatomicalChartOptions` | `{ layout?; dentition?; notation?; selected?; missing?; statuses?; supernumerary? }`                                                                                                                               |
| `ChartThemeMeta`         | `{ id: ChartTheme; label: string; colorScheme: "system" \| "light" \| "dark"; previewBg: string; previewFg: string; previewAccent: string }`                                                                       |

`ChartOptions` 기본값: `notation="FDI"`, `renderer="svg"`, SVG/Canvas `width=160`, `height=40`(텍스트는 미지정), `foreground`/`background`는 CSS 토큰, `ariaLabel`은 `describeTeethGraph` 생성값.

## 1.9 YAML/JSON 치과 차트 사양 및 라운드-트립 직렬화

이 섹션은 `0.2.0`에 도입된 선언적 YAML/JSON 차트 사양과 라운드-트립 직렬화/역직렬화 헬퍼를 다룹니다.

### 사양 파일 구조

선언적 차트 사양은 `packages/core/src/spec/`에 정의되어 있으며 JSON Schema Draft 2020-12를 conforming하는 YAML 또는 JSON 객체로 구성됩니다. 최소 사양은 다음과 같습니다.

```yaml
notation: "FDI"
dentition: "permanent"
selected: [11, 21]
missing: [48]
statuses:
  16: "caries"
  26: "crown"
supernumerary:
  - id: "mesiodens"
    arch: "upper"
    between: [11, 21]
    kind: "conical"
```

### 핵심 검증 및 생성

- **`validateTeethChartSpec(spec: unknown):` 스펙이 JSON 스키마를 준수하는지 검증하고, typed spec 객체를 반환하거나 예외를 던집니다.**
- **`createTeethChartFromSpec(spec: ChartSpec):` 검증된 스펙으로부터 `AnatomicalChartModel`을 빌드하며, `notation`, `dentition`, `selected`, `missing`, `statuses`, `supernumerary`를 적용합니다.**
- **`serializeTeethChartSpec(model: AnatomicalChartModel):` 차트 모델을 평문 JS 객체로 변환하여 저장 또는 전송에 적합하게 합니다.**
- **`TeethChartSpecError`: 스펙 검증에 실패할 때 던져집니다. `path`, `message`, `validation` 프로퍼티를 통해 어떤 스키마 키워드가 실패했는지 상세히 설명합니다.**

### JSON Schema Draft 2020-12

`packages/core/schema/teeth-chart-spec.schema.json`에 정의된 스키마는 다음과 같은 유효 필드를 정의합니다:

- `notation`: `"FDI"` 또는 `"UNIVERSAL"`
- `dentition`: `"permanent"`, `"primary"`, 또는 `"mixed"`
- `selected`: 유효한 FDI 치아 코드 배열
- `missing`: 유효한 FDI 치아 코드 배열
- `statuses`: FDI 코드를 `ToothStatus`로 매핑하는 부분 맵
- `supernumerary`: `id`, `label`, `arch`, `kind`, `between`, `near`, `side`, `status`를 포함한 `SupernumeraryTooth` 객체 배열
- 추가 제약 조건: `selected` 또는 `missing` 중 최소 하나는 필수; `supernumerary` 항목은 `id`와 `arch`가 필요; `kind`는 `conical`, `tuberculate`, `supplemental`, `odontoma` 중 하나여야 함

### `./spec` 내보내기 및 루트 재내보내기

`./spec` 서브패스는 spec 관련 타입과 함수를 내보냅니다:

```ts
import {
  validateTeethChartSpec,
  createTeethChartFromSpec,
  serializeTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph/spec";
import type { ChartSpec, TeethChartSpecError } from "@blueheartsworkshop/teeth-graph/spec";
```

루트 `@blueheartsworkshop/teeth-graph`는 편의성을 위해 이들을 재내보냅니다:

```ts
import {
  validateTeethChartSpec,
  createTeethChartFromSpec,
  serializeTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph";
```

[Core API 참조](#1-core-)에서 `ChartSpec` 전체 타입 정의를 확인합니다.

## 2. React — `@blueheartsworkshop/teeth-graph-react`

```sh
pnpm add @blueheartsworkshop/teeth-graph-react
```

Peer: `react >=18`, `react-dom >=18`. 서브패스: `.`, `./styles.css`(앱 진입점에서 한 번 import). Export: Core 전체 + `TeethGraph`, `TeethGraphProps`, `AnatomicalTeethGraph`, `AnatomicalTeethGraphProps`, `FdiTeethGraph`, `FdiTeethGraphProps`, `UniversalTeethGraph`, `UniversalTeethGraphProps`. `AnatomicalTeethGraph`는 React 패키지에만 있습니다. Vue·Svelte·WC는 격자 차트만 제공하므로 해부학 뷰가 필요하면 Core `buildAnatomicalChart`로 직접 렌더링합니다.

### `TeethGraph`

`TeethGraphProps extends ChartOptions` + 다음 prop:

| Prop                   | 타입                                  | 비고                                                                                                                                                           |
| ---------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `className`            | `string`                              | `tg`와 테마 클래스 뒤에 추가                                                                                                                                   |
| `style`                | `CSSProperties`                       | 기본 색·배경·글꼴 스타일 뒤에 병합                                                                                                                             |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | 제공하면 SVG 격자가 대화형이 됩니다(`role="group"`, 포커스 가능한 대상 32개). Canvas/텍스트에서는 무시. 완전 제어 방식이므로 `selected`를 직접 갱신해야 합니다 |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | 배지 목록을 버튼으로 바꾸고 원본 객체를 전달                                                                                                                   |

`theme`은 여기서 `getThemeClassName(theme)`으로 적용됩니다. `FdiTeethGraph`/`UniversalTeethGraph`는 `notation`을 고정하고 prop 타입을 `Omit<TeethGraphProps, "notation">`으로 한 래퍼입니다.

```tsx
import { TeethGraph, type FdiTooth } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";
import { useState } from "react";

export function Chart() {
  const [selected, setSelected] = useState<FdiTooth[]>([11, 21]);
  const toggle = (tooth: FdiTooth) =>
    setSelected((list) => (list.includes(tooth) ? list.filter((t) => t !== tooth) : [...list, tooth]));

  return (
    <TeethGraph
      notation="UNIVERSAL"
      renderer="svg"
      theme="clinical"
      selected={selected}
      missing={[48]}
      supernumerary={[{ id: "mesiodens", label: "Mesiodens", arch: "upper", between: [11, 21] }]}
      onToothClick={toggle}
      onSupernumeraryClick={(tooth) => console.log(tooth.id)}
    />
  );
}
```

### `AnatomicalTeethGraph`

독립 prop 집합(`ChartOptions`를 확장하지 않음):

| Prop                   | 타입                                  | 기본값                     | 비고                                                                    |
| ---------------------- | ------------------------------------- | -------------------------- | ----------------------------------------------------------------------- |
| `layout`               | `"arch" \| "linear"`                  | `"arch"`                   | 말굽형 `arch` 또는 치관+치근 `linear`                                   |
| `dentition`            | `"permanent" \| "primary" \| "mixed"` | `"permanent"`              | `mixed`는 52개 치아 표시                                                |
| `notation`             | `"FDI" \| "UNIVERSAL"`                | `"FDI"`                    | 레이블 형식만 변경. `selected`/`missing`/`statuses`/콜백은 FDI          |
| `theme`                | `ChartTheme`                          | `"default"`                | SVG에 `tg--theme-<id>` 추가                                             |
| `selected`             | `readonly FdiTooth[]`                 | —                          | `aria-pressed`와 선택 스타일                                            |
| `missing`              | `readonly FdiTooth[]`                 | —                          | 해당 치아의 `statuses`를 덮어쓰고 점선 치관+× 표시                      |
| `statuses`             | `ToothStatusMap`                      | —                          | `healthy` 포함 9종 임상 상태                                            |
| `supernumerary`        | `readonly SupernumeraryTooth[]`       | —                          | 입력 순서대로 SVG에 배치                                                |
| `width`                | `number \| string`                    | 모델 `640`                 | SVG `width`                                                             |
| `height`               | `number \| string`                    | 모델 `460` / `240` / `320` | SVG `height`                                                            |
| `ariaLabel`            | `string`                              | `describeTeethGraph(...)`  | 덮어쓰지 않으면 `statuses`·`dentition`은 포함되지 않음                  |
| `className`            | `string`                              | —                          | `tg tg-anatomical [theme]` 뒤에 추가                                    |
| `style`                | `CSSProperties`                       | —                          | SVG 인라인 스타일                                                       |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | —                          | 치아 그룹을 포커스 가능한 버튼으로 만듦                                 |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | —                          | 과잉치 그룹을 버튼으로 만듦. 이것만 지정해도 루트 role이 `"group"`이 됨 |

```tsx
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";

<AnatomicalTeethGraph
  layout="linear"
  dentition="mixed"
  theme="pediatric"
  selected={[11]}
  missing={[55]}
  statuses={{ 16: "caries", 26: "crown", 36: "implant", 46: "filled" }}
  onToothClick={(tooth) => console.log(tooth)}
/>;
```

모든 2D React 컴포넌트는 제어 컴포넌트이며 선택·상태 데이터를 스스로 변경하지 않습니다.

## 3. Vue — `@blueheartsworkshop/teeth-graph-vue`

```sh
pnpm add @blueheartsworkshop/teeth-graph-vue
```

Peer: `vue ^3.5.0`. 서브패스: `.`, `./styles.css`. Export: Core 전체 + `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph`(`AnatomicalTeethGraph` 없음). 템플릿 리스너는 kebab-case(`@tooth-click`, `@supernumerary-click`), emit 이벤트는 camelCase(`toothClick`, `supernumeraryClick`)입니다. `theme` prop은 없습니다.

| 컴포넌트              | Props                                                                                                                      | 비고                                                                                                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TeethGraph`          | `notation`, `renderer`, `selected`, `missing`, `supernumerary`, `width`, `height`, `foreground`, `background`, `ariaLabel` | `inheritAttrs: false`이며 fallthrough attrs(`class`, `style` 등)는 배지가 아닌 차트 요소에 병합됩니다. `renderer` 기본 `"svg"`, SVG/Canvas의 `width`/`height` 기본 `160`/`40` |
| `FdiTeethGraph`       | `notation` 제외 동일                                                                                                       | `notation="FDI"` 고정                                                                                                                                                         |
| `UniversalTeethGraph` | `notation` 제외 동일                                                                                                       | `notation="UNIVERSAL"` 고정                                                                                                                                                   |

| Emit 이벤트(camelCase) | 템플릿 리스너          | 페이로드                               |
| ---------------------- | ---------------------- | -------------------------------------- |
| `toothClick`           | `@tooth-click`         | `tooth: FdiTooth`                      |
| `supernumeraryClick`   | `@supernumerary-click` | `tooth: SupernumeraryTooth`(원본 객체) |

해당 리스너가 있을 때만 상호작용이 활성화됩니다. `selected`, `missing`, `supernumerary`는 배열 prop으로 전달합니다(HTML 속성 문자열 파싱 없음). 테마는 `class`에 `getThemeClassName(theme)`을 추가하거나 `.tg` 토큰을 직접 스타일링합니다.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { TeethGraph, getThemeClassName, type FdiTooth } from "@blueheartsworkshop/teeth-graph-vue";
import "@blueheartsworkshop/teeth-graph-vue/styles.css";

const selected = ref<FdiTooth[]>([11, 21]);
const toggle = (tooth: FdiTooth) =>
  (selected.value = selected.value.includes(tooth)
    ? selected.value.filter((t) => t !== tooth)
    : [...selected.value, tooth]);
const themeClass = getThemeClassName("clinical");
</script>

<template>
  <TeethGraph
    :class="themeClass"
    :selected="selected"
    :missing="[48]"
    :supernumerary="[{ id: 'mesiodens', arch: 'upper', between: [11, 21] }]"
    @tooth-click="toggle"
    @supernumerary-click="(tooth) => console.log(tooth.id)"
  />
</template>
```

## 4. Svelte — `@blueheartsworkshop/teeth-graph-svelte`

```sh
pnpm add @blueheartsworkshop/teeth-graph-svelte
```

Peer: `svelte ^5.20.0`. 서브패스: `.`, `./styles.css`. export 조건: `svelte` → `dist/index.svelte.js`, `node` → `dist/index.server.js`, 기본 → `dist/index.js`. Export: Core 전체 + `TeethGraph`, 타입 `TeethGraphProps`. `AnatomicalTeethGraph`와 `theme` prop은 없습니다.

`TeethGraphProps extends ChartOptions` + 다음 prop:

| Prop                   | 타입                                  | 비고                                             |
| ---------------------- | ------------------------------------- | ------------------------------------------------ |
| `class`                | `string`                              | `tg` 뒤에 추가                                   |
| `style`                | `string`                              | 기본 색·배경·글꼴 선언 뒤에 붙는 CSS 선언 문자열 |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | SVG 상호작용 활성화                              |
| `supernumerary`        | `readonly SupernumeraryTooth[]`       | 차트 뒤 배지 목록                                |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | 배지를 버튼으로 변경                             |

Canvas 그리기는 마운트 후 `$effect`에서 실행되며 서버 렌더링은 SVG/텍스트 마크업을 만듭니다. Svelte Canvas는 React/Vue/WC와 달리 접근성 이름과 같은 자식 텍스트(`{view.label}`)를 포함합니다. 테마는 `class={getThemeClassName(theme)}`처럼 적용합니다.

```svelte
<script lang="ts">
  import { TeethGraph, getThemeClassName, type FdiTooth } from "@blueheartsworkshop/teeth-graph-svelte";
  import "@blueheartsworkshop/teeth-graph-svelte/styles.css";

  let selected = $state<FdiTooth[]>([11, 21]);
  const toggle = (tooth: FdiTooth) =>
    (selected = selected.includes(tooth) ? selected.filter((t) => t !== tooth) : [...selected, tooth]);
</script>

<TeethGraph
  class={getThemeClassName("clinical")}
  notation="UNIVERSAL"
  {selected}
  missing={[48]}
  onToothClick={toggle}
/>
```

## 5. Web Component — `@blueheartsworkshop/teeth-graph-wc`

```sh
pnpm add @blueheartsworkshop/teeth-graph-wc
```

프레임워크 peer 없음. 서브패스: `.`, `./styles.css`. Export: Core 전체 + `defineTeethGraph`, `TeethGraphElement`. `AnatomicalTeethGraph`와 `theme` 속성은 없습니다.

| Export              | 시그니처 / 설명                                                                                                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineTeethGraph`  | `(tagName = "teeth-graph") => void`. `customElements`가 없거나(SSR) 이미 등록된 태그면 아무 동작도 하지 않습니다. 다른 태그 이름은 별도 서브클래스를 등록합니다                                                                                   |
| `TeethGraphElement` | 라이트 DOM에 격자 차트와 필요 시 과잉치 목록을 렌더링하는 커스텀 요소. `static observedAttributes = ["notation", "renderer", "selected", "missing", "supernumerary", "width", "height", "foreground", "background", "interactive", "aria-label"]` |

프로퍼티/속성:

| 이름                       | 종류          | 타입 / 파싱            | 비고                                                                                                                                           |
| -------------------------- | ------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `notation`                 | 속성+프로퍼티 | `"FDI" \| "UNIVERSAL"` | 속성은 대문자 변환 후 `"UNIVERSAL"`일 때만 Universal, 그 외 FDI                                                                                |
| `renderer`                 | 속성+프로퍼티 | `"svg" \| "canvas"`    | 정확히 `"canvas"`일 때만 Canvas                                                                                                                |
| `selected`                 | 속성+프로퍼티 | `FdiTooth[]`           | 속성은 `[\s,]+`로 분리해 `Number` 변환 후 `isFdiTooth`로 필터. 프로퍼티 배열이 있으면 우선하며 속성 변경 시 프로퍼티 덮어쓰기를 해제           |
| `missing`                  | 속성+프로퍼티 | `FdiTooth[]`           | `selected`와 동일 파싱                                                                                                                         |
| `supernumerary`            | 속성+프로퍼티 | `SupernumeraryTooth[]` | 속성은 JSON. 잘못된 JSON은 `[]`, 각 항목은 문자열 `id`와 `arch`(`"upper" \| "lower"`) 필수                                                     |
| `width`, `height`          | 속성+프로퍼티 | `number \| undefined`  | `parseFloat`. `undefined` 설정 시 속성 제거                                                                                                    |
| `foreground`, `background` | 속성+프로퍼티 | `string \| undefined`  | 인라인 CSS 색상 덮어쓰기                                                                                                                       |
| `interactive`              | 속성+프로퍼티 | `boolean`              | 속성 존재 여부. SVG 클릭·키보드 대상 활성화                                                                                                    |
| `aria-label`               | 속성          | `string`               | 차트 `ariaLabel`로 전달. 호스트에 `role`이 없으면 `role="group"`을 자동 추가하며, 나중에 `aria-label`을 제거해도 자동 추가된 role은 유지됩니다 |

이벤트(둘 다 `CustomEvent`, `bubbles: true`, `composed: true`):

| 이벤트                | `detail`                        | 발생 조건                                                       |
| --------------------- | ------------------------------- | --------------------------------------------------------------- |
| `tooth-click`         | `{ tooth: FdiTooth }`           | `interactive` + SVG 대상 클릭·`Enter`·Space                     |
| `supernumerary-click` | `{ tooth: SupernumeraryTooth }` | 대화형 배지 `<button>` 클릭(키보드 활성화는 네이티브 버튼 동작) |

다시 그린 뒤 같은 `data-tooth` 또는 `data-supernumerary-id` 대상을 찾아 포커스를 복원합니다. `theme` 속성/프로퍼티는 없습니다. 렌더링되는 차트 루트는 다시 그릴 때 교체되는 라이트 DOM `.tg` 요소이므로 CSS로 토큰을 적용합니다(예: `teeth-graph .tg { --tg-fg: #0f2942; --tg-bg: #f0f7ff; }`). `getThemeClassName(theme)`은 Core 마크업을 직접 렌더링할 때만 사용합니다.

```html
<script type="module">
  import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
  import "@blueheartsworkshop/teeth-graph-wc/styles.css";
  defineTeethGraph();
  document.addEventListener("tooth-click", (event) => console.log(event.detail.tooth));
</script>

<teeth-graph notation="UNIVERSAL" selected="11 21" missing="48" interactive></teeth-graph>
```

## 6. 3D — `@blueheartsworkshop/teeth-graph-3d`

```sh
pnpm add @blueheartsworkshop/teeth-graph-3d three
```

Peer: `three >=0.160.0`(필수), `react ^18.0.0 || ^19.0.0`(선택, `./react` 전용). 런타임: WebGL 2와 `ResizeObserver`를 지원하는 브라우저. 스타일시트 엔트리 없음. 서브패스: `.`, `./react`, `./dental-arch.glb`.

| Export                                                                                    | 패키지 / 시그니처                                                                        | 설명                                                                                                                  |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `createTeethGraph3D`                                                                      | `.`: `(container: HTMLElement, initial?: TeethGraph3DOptions) => TeethGraph3DController` | `container`에 WebGL Canvas를 추가하고 GLB 로드를 시작합니다. WebGL 초기화 오류는 동기 예외, GLB 로드 오류는 `onError` |
| `getDefaultDentalArchModelUrl`                                                            | `.`: `() => string`                                                                      | `new URL("../assets/dental-arch.glb", import.meta.url).href`                                                          |
| `TeethGraph3D`                                                                            | `./react`: React 컴포넌트                                                                | SSR 안전 컨테이너 `<div>`(`role="img"`, `aria-label`), 장면은 마운트 후 생성                                          |
| `TeethGraph3DState`, `TeethGraph3DOptions`, `TeethGraph3DController`, `TeethGraph3DProps` | 타입                                                                                     | 아래 설명                                                                                                             |

### `TeethGraph3DOptions` (상태 + 생성 전용 필드)

| 필드                   | 타입                                          | 기본값        | 비고                                                                                                                  |
| ---------------------- | --------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------- |
| `selected`             | `readonly FdiTooth[]`                         | `[]`          | 선택 색이 상태 색보다 우선. `impacted`/`retained-root` 형태 변형은 유지                                               |
| `missing`              | `readonly FdiTooth[]`                         | `[]`          | 메시를 숨기고 레이캐스트에서 제외. `statuses[tooth] = "missing"`만으로는 3D에서 숨겨지지 않고 기본 법랑질 재질을 사용 |
| `statuses`             | `ToothStatusMap`                              | `{}`          | `TOOTH_STATUS_COLORS`로 표시 치아 색상 적용                                                                           |
| `supernumerary`        | `readonly SupernumeraryTooth[]`               | —             | 배열 참조가 바뀌면 메시 재생성. `status: "missing"`은 메시를 만들지 않음                                              |
| `dentition`            | `Dentition`                                   | `"permanent"` | `"mixed"`는 영구치 32개와 유치 20개를 함께 표시하며, 계승치가 `missing`이어도 모든 유치를 일관되게 안쪽으로 이동      |
| `jawOpen`              | `number`                                      | `0.25`        | 0–1로 제한, `lower_jaw.rotation.x = clamp * 0.42`라디안                                                               |
| `theme`                | `ChartTheme`                                  | `"default"`   | 장면 배경(`THEME_SCENE_BG`)과 선택 색(`THEME_SELECTED_COLOR`) 결정                                                    |
| `background`           | `string`                                      | —             | 테마 배경을 덮는 Three.js 색상 문자열                                                                                 |
| `modelUrl`             | `string`                                      | 번들 GLB URL  | 생성 전용                                                                                                             |
| `onToothClick`         | `(tooth: FdiTooth) => void`                   | —             | 생성 전용. 포인터 down/up 이동량 ≤ 5 CSS px                                                                           |
| `onToothHover`         | `(tooth: FdiTooth \| null) => void`           | —             | 생성 전용. 호버 치아가 바뀔 때만 호출                                                                                 |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void`         | —             | 생성 전용                                                                                                             |
| `onSupernumeraryHover` | `(tooth: SupernumeraryTooth \| null) => void` | —             | 생성 전용                                                                                                             |
| `onLoad`               | `() => void`                                  | —             | 생성 전용. 모델 추가와 상태 적용 후 호출                                                                              |
| `onError`              | `(error: unknown) => void`                    | —             | 생성 전용. GLB 로더 오류만                                                                                            |

### `TeethGraph3DController`

| 메서드                              | 동작                                                                                                                                                                                                                                          |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setState(next: TeethGraph3DState)` | 전달한 필드를 현재 상태에 얕게 병합합니다. 생략한 필드는 유지, 명시적 `undefined`는 장면 기본값(`jawOpen`은 `0.25`)으로 되돌립니다. `supernumerary` 참조가 바뀔 때만 과잉치 메시를 재생성합니다. `dispose()` 후에는 아무 동작도 하지 않습니다 |
| `resetCamera()`                     | 카메라 `(0, 0.42, 3.35)`와 OrbitControls 대상 `(0, 0, 0.05)`를 복원합니다                                                                                                                                                                     |
| `dispose()`                         | 애니메이션 루프 중지, 리스너·옵저버 제거, 컨트롤·환경/PMREM·그림자·과잉치 메시·모델 지오메트리/재질·텍스처·렌더러 해제, Canvas 제거. 여러 번 호출해도 안전하며 dispose 이후 진행 중인 로드 콜백은 무시합니다                                  |

### `TeethGraph3D` (React 서브패스)

`TeethGraph3DProps extends TeethGraph3DOptions` + 다음 prop:

| Prop        | 타입               | 기본값                         | 비고                                                                                   |
| ----------- | ------------------ | ------------------------------ | -------------------------------------------------------------------------------------- |
| `width`     | `number \| string` | `"100%"`                       | 컨테이너 CSS 너비                                                                      |
| `height`    | `number \| string` | `360`                          | 컨테이너 CSS 높이(숫자는 px)                                                           |
| `className` | `string`           | —                              | `tg-3d` 뒤에 추가                                                                      |
| `style`     | `CSSProperties`    | —                              | 컨테이너 스타일(`position: relative`, `overflow: hidden`, `borderRadius: 10`) 덮어쓰기 |
| `ariaLabel` | `string`           | `"Interactive 3D dental arch"` | 컨테이너 `aria-label`                                                                  |

상태 prop은 `setState`로 현재 컨트롤러에 반영되고, 콜백은 항상 최신 prop을 호출합니다. `modelUrl`이 바뀌면 WebGL 뷰어를 해제하고 다시 만듭니다. WebGL 초기화 예외는 래퍼가 잡지 않습니다.

```tsx
import { TeethGraph3D } from "@blueheartsworkshop/teeth-graph-3d/react";

<TeethGraph3D
  selected={[11, 21]}
  missing={[48]}
  statuses={{ 16: "caries", 26: "crown" }}
  supernumerary={[{ id: "extra-1", arch: "upper", near: 21, side: "palatal", kind: "conical" }]}
  dentition="mixed"
  jawOpen={0.4}
  theme="radiology"
  height={400}
  onToothClick={(tooth) => console.log(tooth)}
  onError={(error) => console.error(error)}
/>;
```

GLB 호스팅, 커스텀 모델, 성능, 생명주기는 [3D 가이드](./3d.ko.md)를 참조합니다.

## 7. 패키지별 제공 범위 요약

| 기능                 | Core                                   | React                  | Vue              | Svelte           | WC               | 3D                                 |
| -------------------- | -------------------------------------- | ---------------------- | ---------------- | ---------------- | ---------------- | ---------------------------------- |
| Core API 전체 재수출 | ✓                                      | ✓                      | ✓                | ✓                | ✓                | — (헬퍼·타입은 Core를 따로 import) |
| 격자 차트            | 헬퍼                                   | `TeethGraph`           | `TeethGraph`     | `TeethGraph`     | `<teeth-graph>`  | —                                  |
| 해부학 차트          | `buildAnatomicalChart`                 | `AnatomicalTeethGraph` | —                | —                | —                | —                                  |
| `theme` prop         | 메타데이터                             | ✓                      | 클래스/토큰 사용 | 클래스/토큰 사용 | 클래스/토큰 사용 | ✓                                  |
| 과잉치 배지 목록     | 요약 헬퍼                              | ✓                      | ✓                | ✓                | ✓                | 3D 메시                            |
| HiDPI Canvas         | `renderFdiCanvas` / `observeFdiCanvas` | ✓                      | ✓                | ✓                | ✓                | WebGL, DPR 최대 2                  |
