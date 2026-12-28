# @blueheartsworkshop/teeth-graph

[English](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/core/README.md)

프레임워크 없이 쓰는 치아 차트·번호 라이브러리입니다. ISO 3950(FDI) ↔ ADA Universal 변환, 연속 치아 그룹화, 범위 서식, 320×80 격자 배치, 2D 해부학적 오돈토그램 좌표, 테마 프리셋, HiDPI Canvas 렌더링을 제공합니다.

## 설치

```sh
pnpm add @blueheartsworkshop/teeth-graph
# npm install @blueheartsworkshop/teeth-graph
```

| 요구 사항     | 값       |
| ------------- | -------- |
| 모듈 형식     | ESM 전용 |
| 런타임 의존성 | 없음     |
| Peer 의존성   | 없음     |

### 서브패스 export

| 서브패스       | 내용                                            |
| -------------- | ----------------------------------------------- |
| `.`            | 아래의 모든 함수·상수·타입                      |
| `./styles.css` | `.tg` 토큰, 테마 클래스, 격자·해부학 SVG 스타일 |

## 빠른 시작

### 번호 변환과 범위

```ts
import {
  fdiToUniversal,
  formatToothRange,
  groupContiguousTeeth,
  universalToFdi,
} from "@blueheartsworkshop/teeth-graph";

fdiToUniversal([11, 55]); // ["8", "A"]
universalToFdi(["8", "a"]); // [11, 55]
groupContiguousTeeth([12, 11, 21, 48], { minLength: 2 }); // [[12, 11, 21]]
formatToothRange([11, 12, 13, 21]); // "#11-13,21"
formatToothRange([11, 12, 13, 21], "UNIVERSAL"); // "#6-8,9"
```

### SVG 헬퍼

코어는 SVG 좌표와 표시 값을 계산하지만 DOM 노드를 직접 만들지 않습니다. 어댑터가 이 헬퍼들을 자체 렌더러와 결합합니다:

```ts
import {
  AXIS_STROKE,
  CHART_AXES,
  CHART_VIEW_BOX,
  type ChartOptions,
  chartCells,
  chartPresentation,
} from "@blueheartsworkshop/teeth-graph";

const options: ChartOptions = { selected: [11, 21], missing: [48] };
const view = chartPresentation(options, false); // surface: "svg", width: 160, height: 40
const { cells } = chartCells(options, false);

const svg = `<svg viewBox="${CHART_VIEW_BOX}" width="${view.width}" height="${view.height}" role="img" aria-label="${view.label}">
  <path d="${CHART_AXES}" fill="none" stroke="currentColor" stroke-width="${AXIS_STROKE}" />
  ${cells.map((cell) => `<text x="${cell.x}" y="${cell.y}" fill="currentColor" text-anchor="middle" dominant-baseline="central">${cell.symbol}</text>`).join("")}
</svg>`;
```

### HiDPI Canvas

```ts
import { renderFdiCanvas } from "@blueheartsworkshop/teeth-graph";

const canvas = document.querySelector("canvas");
if (canvas) {
  canvas.style.width = "320px";
  canvas.style.height = "80px";
  renderFdiCanvas({ canvas, width: 320, height: 80, selected: [11, 21], missing: [48] });
}
```

CSS 크기는 호출자가 관리합니다. 함수는 백킹 스토어(`크기 × devicePixelRatio`)만 설정합니다.

### 해부학 모델

```ts
import { buildAnatomicalChart } from "@blueheartsworkshop/teeth-graph";

const chart = buildAnatomicalChart({ layout: "linear", dentition: "primary", missing: [51] });
chart.viewBox; // "0 0 640 240"
chart.teeth.length; // 20
```

## API 레퍼런스

별도 언급이 없으면 치아 입력은 항상 숫자 FDI 코드입니다.

### 번호 (numbering)

| 심볼               | 시그니처                                                            | 동작                                                                     |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `isFdiTooth`       | `(value: unknown) => value is FdiTooth`                             | 지원하는 숫자만 `true`. 숫자 문자열은 거부합니다.                        |
| `isUniversalTooth` | `(value: unknown) => value is UniversalTooth`                       | `"1"`–`"32"` 또는 대문자 `"A"`–`"T"`이면 `true`.                         |
| `isPrimaryTooth`   | `(value: unknown) => boolean` (타입 가드)                           | 5–8 사분면의 유효한 FDI 코드.                                            |
| `getToothQuadrant` | `(tooth: FdiTooth) => Quadrant`                                     | `1`–`4`. 유치 5–8 사분면은 1–4로 대응합니다.                             |
| `fdiToUniversal`   | `(tooth) => UniversalTooth` / `(teeth) => UniversalTooth[]`         | 순서·중복 보존. 입력을 검증하지 않으므로 `isFdiTooth`로 먼저 확인하세요. |
| `universalToFdi`   | `(code: string) => FdiTooth \| undefined` / `(codes) => FdiTooth[]` | 대소문자 무시, 공백 제거 없음. 배열 형태는 잘못된 항목을 건너뜁니다.     |

### 범위 (ranges)

| 심볼                         | 시그니처                                                          | 동작                                                                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `groupContiguousTeeth`       | `(teeth, options?: ToothGroupOptions) => FdiTooth[][]`            | 한 악궁 안의 인접 치아를 묶습니다(정중선 통과 가능). 중복은 한 번만 셉니다. 순서: 상악 영구치, 하악 영구치, 상악 유치, 하악 유치. 길이 조건에 어긋난 구간은 통째로 제외합니다. |
| `formatToothRange`           | `(teeth, notation = "FDI") => string`                             | `#` 접두사, 쉼표 구분, 사분면 경계에서 분할. 빈 입력은 `""`.                                                                                                                   |
| `describeTeethGraph`         | `({ notation?, selected?, missing?, supernumerary? }?) => string` | 영어 접근성 요약. 빈 범위는 `none`. 과잉치가 있으면 레이블을 덧붙입니다.                                                                                                       |
| `formatSupernumerarySummary` | `(supernumerary?) => string`                                      | `" Supernumerary: <label 또는 id>, …."`(앞 공백 포함), 비어 있으면 `""`.                                                                                                       |

`ToothGroupOptions`:

| 필드          | 기본값     | 의미             |
| ------------- | ---------- | ---------------- |
| `exactLength` | —          | 정확한 구간 길이 |
| `minLength`   | `1`        | 최솟값(포함)     |
| `maxLength`   | `Infinity` | 최댓값(포함)     |

### 격자 (grid)

| 심볼                          | 값 / 시그니처                                              | 비고                                                                                                  |
| ----------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `CELL_WIDTH`, `CELL_HEIGHT`   | `20`, `40`                                                 | view box 단위                                                                                         |
| `CHART_WIDTH`, `CHART_HEIGHT` | `320`, `80`                                                | 16열 × 2행                                                                                            |
| `FONT_SIZE`                   | `24`                                                       | 글리프 크기                                                                                           |
| `AXIS_STROKE`                 | `1.5`                                                      | 중앙선 두께                                                                                           |
| `buildFdiGridCells`           | `(selected = [], missing = []) => FdiGridCell[]`           | 잘못된 코드는 건너뜁니다. 같은 칸에서 결손이 선택보다, 유치가 영구치보다 우선합니다.                  |
| `getToothAtPoint`             | `(x, y, dentition = "permanent") => FdiTooth \| undefined` | `0 ≤ x < 320`, `0 ≤ y < 80`. 범위 밖이나 유치의 빈 열은 `undefined`. `"mixed"`는 영구치로 판정합니다. |

`FdiGridCell`: `key`(`"row:col"`), `tooth`, `col`(0–15), `row`(0 상악, 1 하악), `x`, `y`(글리프 중심), `symbol`(숫자, `A`–`E`, `×`), `kind`(`"permanent" | "primary" | "missing"`).

### 해부학 (anatomical)

| 심볼                   | 시그니처                                                     | 비고                                                |
| ---------------------- | ------------------------------------------------------------ | --------------------------------------------------- |
| `getToothKind`         | `(tooth: FdiTooth) => ToothKind`                             | 유치 4–5번 위치는 대구치입니다.                     |
| `buildAnatomicalChart` | `(options?: AnatomicalChartOptions) => AnatomicalChartModel` | 순수 함수, DOM 불필요. 결손 치아도 모델에 남습니다. |

`AnatomicalChartOptions`:

| 필드            | 타입                            | 기본값                                                        |
| --------------- | ------------------------------- | ------------------------------------------------------------- |
| `layout`        | `"arch" \| "linear"`            | `"arch"`                                                      |
| `dentition`     | `Dentition`                     | `"permanent"`. `"mixed"`는 52개를 배치하며 유치가 영구치 안쪽 |
| `supernumerary` | `readonly SupernumeraryTooth[]` | `[]`                                                          |
| `notation`      | `DentalNotation`                | `"FDI"` (레이블에만 적용)                                     |
| `selected`      | `readonly FdiTooth[]`           | `[]`                                                          |
| `missing`       | `readonly FdiTooth[]`           | `[]`, `statuses`보다 우선                                     |
| `statuses`      | `ToothStatusMap`                | 미지정 치아는 `healthy`                                       |

`AnatomicalChartModel`: `layout`, `width`(640), `height`(arch 460, linear 240, 혼합치열 linear 320), `viewBox`, `upperGumPath`, `lowerGumPath`, `teeth`(상악부터. 악궁 안에서는 영구치, 유치 순이며 각각 환자 오른쪽에서 왼쪽), `supernumerary`(입력 순서).

`AnatomicalSupernumeraryCell`: `id`, `label`, `arch`, `kind`, `side`, `x`, `y`, `rotation`, `scaleX`, `scaleY`, `labelX`, `labelY`, `crownPath`, `detailPath`, `selected`, `missing`, `status`, `source`(입력한 `SupernumeraryTooth`).

`AnatomicalToothCell`: `tooth`, `code`, `kind`, `arch`(`"upper" | "lower"`), `primary`, `x`, `y`, `rotation`(도), `scaleX`, `scaleY`, `labelX`, `labelY`, `crownPath`, `detailPath`, `selected`, `missing`, `status`.

### Canvas

| 심볼               | 시그니처                                        | 비고                                                                                                                               |
| ------------------ | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `renderFdiCanvas`  | `(options: FdiCanvasRenderOptions) => void`     | 한 번 그립니다. 2D 컨텍스트가 없거나 크기가 0이면 아무것도 하지 않습니다. 클릭 대상은 없습니다.                                    |
| `observeFdiCanvas` | `(canvas, { selected, missing }) => () => void` | 계산된 CSS 크기와 `color`로 그리고 요소·창 크기 변경 시 다시 그립니다. 해제 함수를 반환합니다. 색상만 바뀌면 다시 그리지 않습니다. |

`FdiCanvasRenderOptions`:

| 필드                  | 타입                  | 기본값                                 |
| --------------------- | --------------------- | -------------------------------------- |
| `canvas`              | `HTMLCanvasElement`   | 필수                                   |
| `width`, `height`     | `number`              | `320`, `80`                            |
| `devicePixelRatio`    | `number`              | 창의 비율 또는 `1`                     |
| `foreground`          | `string`              | `"#000000"` (CSS 변수는 해석하지 않음) |
| `background`          | `string`              | `"transparent"`                        |
| `selected`, `missing` | `readonly FdiTooth[]` | —                                      |

### 차트 헬퍼 (어댑터 작성용)

| 심볼                 | 시그니처 / 값                                                                                                 | 비고                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `CHART_VIEW_BOX`     | `"0 0 320 80"`                                                                                                | SVG view box                                                                               |
| `CHART_AXES`         | SVG 경로 문자열                                                                                               | 가로·세로 중앙선                                                                           |
| `chartPresentation`  | `(options, interactive)` → `{ surface, glyphSize, width, height, label, color, backgroundColor, fontFamily }` | `surface`는 `"svg"`, `"canvas"`, `"text"`. Universal은 상호작용 SVG가 아니면 텍스트입니다. |
| `chartCells`         | `(options, interactive)` → `{ cells, targets }`                                                               | 상호작용이 아니면 `targets`는 비어 있습니다.                                               |
| `universalChartText` | `(options) => string`                                                                                         | `selected`만의 Universal 범위.                                                             |
| `activateTooth`      | `(event, activate) => void`                                                                                   | `Enter`·Space에서 기본 동작을 막고 `activate`를 호출합니다.                                |

`ChartOptions`:

| 필드                       | 타입                            | 기본값 / 비고                             |
| -------------------------- | ------------------------------- | ----------------------------------------- |
| `notation`                 | `DentalNotation`                | `"FDI"`                                   |
| `renderer`                 | `ChartRenderer`                 | `"svg"`                                   |
| `theme`                    | `ChartTheme`                    | 지원하는 컴포넌트에서만 적용              |
| `selected`, `missing`      | `readonly FdiTooth[]`           | 없음                                      |
| `supernumerary`            | `readonly SupernumeraryTooth[]` | 없음. 자동 생성 레이블에 포함             |
| `width`, `height`          | `number`                        | SVG/Canvas는 `160`, `40`, 텍스트는 미지정 |
| `foreground`, `background` | `string`                        | `--tg-fg`, `--tg-bg`                      |
| `ariaLabel`                | `string`                        | `describeTeethGraph`가 생성               |

### 테마 (themes)

| 심볼                       | 설명                                                                                                                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CHART_THEMES`             | 동결된 `readonly ChartThemeMeta[]`: `default`, `clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`                                                                                     |
| `ChartThemeMeta`           | `id`, `label`, `colorScheme`(`"system" \| "light" \| "dark"`), `previewBg`, `previewFg`, `previewAccent`                                                                                          |
| `TOOTH_STATUS_COLORS`      | `healthy #f4f1ea`, `caries #dc2626`, `filled #2563eb`, `crown #d97706`, `implant #7c3aed`, `root-canal #db2777`, `missing #94a3b8`, `impacted #0891b2`, `pontic #4f46e5`, `retained-root #92400e` |
| `getThemeClassName(theme)` | `"tg--theme-<id>"`, `default`·`undefined`는 `""`                                                                                                                                                  |

### 상수 (constants)

| 심볼                                   | 설명                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `DENTAL_ARCHES`                        | `upperPermanent`, `lowerPermanent`(각 16), `upperPrimary`, `lowerPrimary`(각 10). 환자 오른쪽에서 왼쪽 |
| `UNIVERSAL_CODES`                      | `"1"`–`"32"`, 이어서 `"A"`–`"T"`                                                                       |
| `UNIVERSAL_TO_FDI`, `FDI_TO_UNIVERSAL` | 동결된 조회 테이블                                                                                     |

### 타입 (types)

| 타입                | 정의                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `FdiTooth`          | 영구치 32개와 유치 20개의 숫자 FDI 코드                                                                                               |
| `UniversalTooth`    | `"1"`–`"32"` \| `"A"`–`"T"`                                                                                                           |
| `DentalNotation`    | `"FDI" \| "UNIVERSAL"`                                                                                                                |
| `Dentition`         | `"permanent" \| "primary" \| "mixed"`                                                                                                 |
| `ChartRenderer`     | `"svg" \| "canvas"`                                                                                                                   |
| `Quadrant`          | `1 \| 2 \| 3 \| 4` (환자 기준 1 우상, 2 좌상, 3 좌하, 4 우하)                                                                         |
| `ChartTheme`        | `"default" \| "clinical" \| "radiology" \| "pediatric" \| "high-contrast" \| "paper"`                                                 |
| `ToothStatus`       | `"healthy" \| "caries" \| "filled" \| "crown" \| "implant" \| "root-canal" \| "missing" \| "impacted" \| "pontic" \| "retained-root"` |
| `SupernumeraryKind` | `"conical" \| "tuberculate" \| "supplemental" \| "odontoma"`                                                                          |
| `SupernumerarySide` | `"center" \| "buccal" \| "palatal" \| "lingual" \| "mesial" \| "distal"`                                                              |
| `ToothStatusMap`    | `Partial<Record<FdiTooth, ToothStatus>>`                                                                                              |
| `ToothKind`         | `"incisor" \| "canine" \| "premolar" \| "molar"`                                                                                      |
| `AnatomicalLayout`  | `"arch" \| "linear"`                                                                                                                  |

인터페이스 `ToothGroupOptions`, `FdiCanvasRenderOptions`, `ChartOptions`, `FdiGridCell`, `AnatomicalChartOptions`, `AnatomicalChartModel`, `AnatomicalToothCell`, `AnatomicalSupernumeraryCell`, `ChartThemeMeta`는 위에서 설명합니다.

`SupernumeraryTooth`:

| 필드       | 타입                            | 기본값 / 비고                                                   |
| ---------- | ------------------------------- | --------------------------------------------------------------- |
| `id`       | `string`                        | 필수, 고유값                                                    |
| `arch`     | `"upper" \| "lower"`            | 필수                                                            |
| `label`    | `string`                        | `id`                                                            |
| `between`  | `readonly [FdiTooth, FdiTooth]` | 같은 악궁 두 치아의 중점을 기준으로 함. `near`보다 우선         |
| `near`     | `FdiTooth`                      | 같은 악궁의 치아를 기준으로 함                                  |
| `side`     | `SupernumerarySide`             | 기준 위치에 따라 결정                                           |
| `kind`     | `SupernumeraryKind`             | `"conical"`                                                     |
| `status`   | `ToothStatus`                   | `"healthy"`                                                     |
| `selected` | `boolean`                       | `false`. FDI `selected`/`missing` 목록은 과잉치에 적용되지 않음 |

## CSS custom properties

```ts
import "@blueheartsworkshop/teeth-graph/styles.css";
```

`.tg`에 선언됩니다. 기본값은 `light-dark()`로 결정되는 `라이트 / 다크` 쌍입니다.

| 속성                        | 기본값                    |
| --------------------------- | ------------------------- |
| `--tg-fg`                   | `#171717` / `#f5f5f5`     |
| `--tg-bg`                   | `#fff` / `#151515`        |
| `--tg-axis`                 | `currentcolor`            |
| `--tg-missing`              | `#a12832` / `#ff9b9d`     |
| `--tg-primary`              | `#16576c` / `#9ddded`     |
| `--tg-hover-bg`             | `#dbeafe` / `#243b58`     |
| `--tg-focus-ring`           | `#164bad` / `#a7c7ff`     |
| `--tg-font-family`          | `ui-monospace, monospace` |
| `--tg-tooth-fill`           | `#faf8f3` / `#2b313a`     |
| `--tg-tooth-stroke`         | `#64748b` / `#94a3b8`     |
| `--tg-gum-stroke`           | `#f3c6cc` / `#5b343c`     |
| `--tg-selected-fill`        | `#2563eb` / `#3b82f6`     |
| `--tg-selected-stroke`      | `#1d4ed8` / `#93c5fd`     |
| `--tg-status-caries`        | `#dc2626`                 |
| `--tg-status-filled`        | `#2563eb`                 |
| `--tg-status-crown`         | `#d97706`                 |
| `--tg-status-implant`       | `#7c3aed`                 |
| `--tg-status-root-canal`    | `#db2777`                 |
| `--tg-status-impacted`      | `#0891b2`                 |
| `--tg-status-pontic`        | `#4f46e5`                 |
| `--tg-status-retained-root` | `#92400e`                 |

| 클래스                                                         | 효과           |
| -------------------------------------------------------------- | -------------- |
| `tg--light`, `tg--dark`                                        | 색 구성표 강제 |
| `tg--theme-clinical`, `tg--theme-paper`, `tg--theme-pediatric` | 라이트 프리셋  |
| `tg--theme-radiology`, `tg--theme-high-contrast`               | 다크 프리셋    |

프리셋은 전경·배경·치아·선택 토큰을 바꾸며 `--tg-font-family`와 `--tg-status-*`는 바꾸지 않습니다. 더 구체적인 선택자로 재정의합니다.

```css
.tg.dental-chart {
  --tg-selected-fill: #0f766e;
}
```

## SSR

패키지를 import해도 DOM에 접근하지 않습니다. 번호·범위·격자·해부학·차트 헬퍼는 서버에서 실행할 수 있습니다. `renderFdiCanvas`와 `observeFdiCanvas`는 실제 canvas 요소가 필요하므로 마운트 후에 호출하세요.

## 관련 문서

[프로젝트 README](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md) · [아키텍처](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.ko.md) · [접근성](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.ko.md) · [장애 대응](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.ko.md) · [변경 이력](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/CHANGELOG.ko.md) · [문서 사이트](https://blueheartsworkshop.github.io/teeth-graph/) · [Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) · [데모](https://blueheartsworkshop.github.io/teeth-graph/demo/) · [API](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.ko.md) · [프레임워크](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.ko.md) · [테마](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.ko.md) · [임상 차트](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.ko.md) · [3D](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.ko.md)

## 라이선스

MIT
