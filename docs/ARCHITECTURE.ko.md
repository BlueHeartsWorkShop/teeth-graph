[English](./ARCHITECTURE.md)

# 아키텍처

![패키지 아키텍처](./images/architecture-ko.svg)

## 1. 워크스페이스 의존성

화살표는 소비자에서 워크스페이스 의존 패키지를 향합니다. 공개 배포 단위는 6개이며 앱 2개는 private입니다.

```mermaid
flowchart LR
  React --> Core
  Vue --> Core
  Svelte --> Core
  WC["Web Component"] --> Core
  ThreeD["3D"] --> Core
  Demo --> Core & React & ThreeD
  Storybook --> Core & React & ThreeD
```

| 경로              | 패키지 이름                              | 역할 및 외부 런타임 피어                                                                                       |
| ----------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `packages/core`   | `@blueheartsworkshop/teeth-graph`        | 번호 변환, 범위, 2D 모델, Canvas, CSS. 런타임 의존성 0개                                                       |
| `packages/react`  | `@blueheartsworkshop/teeth-graph-react`  | 그리드 및 해부학적 SVG UI. React, React DOM `>=18`                                                             |
| `packages/vue`    | `@blueheartsworkshop/teeth-graph-vue`    | Vue 그리드 UI. Vue `^3.5.0`                                                                                    |
| `packages/svelte` | `@blueheartsworkshop/teeth-graph-svelte` | Svelte 그리드 UI와 서버용 엔트리. Svelte `^5.20.0`                                                             |
| `packages/wc`     | `@blueheartsworkshop/teeth-graph-wc`     | Light DOM의 `<teeth-graph>`. 외부 피어 없음                                                                    |
| `packages/3d`     | `@blueheartsworkshop/teeth-graph-3d`     | 3D 컨트롤러, `/react` 래퍼, `/dental-arch.glb` 에셋. Three.js `>=0.160.0`, 선택적 React `^18.0.0 \|\| ^19.0.0` |
| `apps/demo`       | `demo`                                   | Vite 기반 2D/3D 통합 데모                                                                                      |
| `apps/storybook`  | `storybook`                              | 컴포넌트, 테마, 유틸리티 시나리오                                                                              |

## 2. ISO 3950 FDI ↔ ADA Universal

![FDI와 Universal 치아 지도](./images/fdi-universal-map-ko.svg)

FDI는 숫자 두 자리입니다. 십의 자리는 환자 기준 사분면, 일의 자리는 정중선에서 바깥으로 세는 위치입니다. 영구치 사분면 1·2·3·4는 각각 상악 우측·상악 좌측·하악 좌측·하악 우측이며 위치는 1–8입니다. 유치는 같은 순서의 사분면 5·6·7·8과 위치 1–5를 사용합니다. `getToothQuadrant`는 유치 사분면에서 4를 빼고 `1 | 2 | 3 | 4`를 반환합니다.

| `DENTAL_ARCHES` 키 | FDI 배열 순서 (환자 우측 → 좌측) | 같은 순서의 Universal 코드       |
| ------------------ | -------------------------------- | -------------------------------- |
| `upperPermanent`   | 18 → 11, 21 → 28                 | `"1"` → `"8"`, `"9"` → `"16"`    |
| `lowerPermanent`   | 48 → 41, 31 → 38                 | `"32"` → `"25"`, `"24"` → `"17"` |
| `upperPrimary`     | 55 → 51, 61 → 65                 | `"A"` → `"E"`, `"F"` → `"J"`     |
| `lowerPrimary`     | 85 → 81, 71 → 75                 | `"T"` → `"P"`, `"O"` → `"K"`     |

32개 영구치와 20개 유치의 일대일 매핑입니다. Universal은 상악을 환자 우측에서 시작하고 하악을 좌측에서 시작하므로 [constants.ts](../packages/core/src/constants.ts)는 하악 배열만 뒤집어서 `UNIVERSAL_CODES`와 결합합니다. `FDI_TO_UNIVERSAL`과 `UNIVERSAL_TO_FDI`는 동결된 조회 테이블입니다.

- `isFdiTooth`는 테이블에 포함된 숫자만, `isUniversalTooth`는 테이블에 포함된 문자열만 인정합니다. FDI `19`, `50`, `86` 및 문자열 `"11"`은 FDI 유효값이 아닙니다. `isPrimaryTooth`는 FDI 검증 후 사분면을 검사합니다.
- `fdiToUniversal`은 타입이 검증된 `FdiTooth` 또는 배열을 변환합니다. 외부 입력에는 먼저 가드를 적용합니다. `universalToFdi`는 대문자로 정규화하며 공백을 제거하지 않습니다. 단일 잘못된 코드는 `undefined`, 배열의 잘못된 코드는 결과에서 제외됩니다. 따라서 `isUniversalTooth("a")`는 `false`이고 `universalToFdi("a")`는 `55`입니다.
- `groupContiguousTeeth`는 입력을 `Set`으로 중복 제거하고 네 아치를 각각 순회합니다. 미선택 위치에서 연속 구간을 닫습니다. `minLength`(기본 1), `maxLength`(기본 `Infinity`), 선택적 `exactLength` 조건을 완성된 구간에 모두 적용합니다. 정중선을 건너는 그룹은 이 단계에서 유지됩니다.
- `formatToothRange`는 각 구간을 첫 사분면 경계에서 분할한 후 표기법을 적용합니다. `Intl.Collator("en", { numeric: true })`로 구간 내부와 구간의 시작 코드를 정렬합니다. 단일 치아는 코드, 여러 치아는 양 끝 코드와 하이픈, 전체 결과는 하나의 `#`과 쉼표로 표기합니다. 예를 들어 `[22, 11, 21, 12, 11]`은 FDI `#11-12,21-22`, Universal `#7-8,9-10`입니다. `[11, 13]`은 `#11,13`이고 빈 배열은 빈 문자열입니다. 악궁이나 치열이 달라질 때 구간이 연결되지 않습니다. [ranges.ts](../packages/core/src/ranges.ts)

## 3. 2D 렌더링

### 그리드 및 히트 테스트

[grid.ts](../packages/core/src/grid.ts)의 논리 좌표 원점은 왼쪽 위입니다. `CHART_WIDTH=320`, `CHART_HEIGHT=80`, 열 16개와 행 2개, `CELL_WIDTH=20`, `CELL_HEIGHT=40`입니다. 세로축은 `x=160`, 가로축은 `y=40`, 선폭은 `AXIS_STROKE=1.5`입니다. 상악은 행 0, 하악은 행 1입니다. 위치 `p`에 대해 환자 우측 열은 `8-p`, 좌측 열은 `7+p`입니다. 셀 중심은 `((col+0.5)*20, (row+0.5)*40)`입니다.

- `buildFdiGridCells`는 유효한 선택을 먼저, 결손을 나중에 적용합니다. 중첩 시 유치 선택이 영구치 선택보다 우선하며 같은 셀의 결손은 마지막 입력으로 덮어씁니다. 행·열 순으로 반환합니다. FDI 글리프는 영구치 일의 자리, 유치 위치별 `A–E`, 결손 `×`입니다. 유치 글리프는 그리드 위치 기호이며 Universal 치아 코드는 위 표를 따릅니다.
- `getToothAtPoint(x, y, dentition)`는 유한한 `0 ≤ x < 320`, `0 ≤ y < 80`만 취급합니다. 열은 `floor(x/20)`, `y=40`부터 하악입니다. 기본은 영구치이며 유치는 열 3–12에서만 반환합니다. CSS 또는 포인터 좌표를 쓰는 소비자는 실제 표시 영역과 SVG 변환을 반영해 논리 좌표로 변환합니다.
- `chartCells`는 인터랙티브 SVG에 각 셀의 투명 버튼 영역을 제공합니다. 표시 셀의 치아가 우선하며 빈 셀은 기본 영구치 히트 테스트로 채웁니다. `chartPresentation`의 기본 비텍스트 크기는 CSS 160×40입니다. Universal은 인터랙티브 SVG일 때 셀에 전체 코드를 그리며 그 외에는 `universalChartText`가 선택 범위를 표시합니다. [chart.ts](../packages/core/src/chart.ts)

### Canvas 수명 주기

`renderFdiCanvas`는 CSS 픽셀 × DPR을 반올림해 backing store 크기를 정합니다. DPR 기본값은 소유 document의 창에서 읽으며 유효하지 않은 DPR은 1입니다. backing store를 초기화한 뒤 320×80 논리 좌표에서 실제 픽셀로 변환합니다. 컨텍스트가 `null`이거나 크기가 0이면 그리기를 건너뜁니다. Canvas의 축과 글리프는 전달된 `foreground`를 사용합니다.

`observeFdiCanvas`는 computed style의 `width`, `height`, `color`로 즉시 그리고, 지원되는 경우 `ResizeObserver`로 Canvas를 관찰합니다. 소유 창의 `resize`에서도 다시 그립니다. 반환된 정리 함수는 observer와 리스너를 해제합니다. [canvas.ts](../packages/core/src/canvas.ts)

### 해부학적 SVG

`buildAnatomicalChart`의 기본은 `arch`, `permanent`, `FDI`입니다. 두 악궁에서 선택한 치열 전체(`permanent` 32개, `primary` 20개, `mixed` 52개)를 반환합니다. 혼합치열 배치는 [7.1절](#71-혼합치열-배치)을 따릅니다. 각 셀의 `crownPath`, `detailPath`는 치아 종류별 SVG 템플릿입니다. 영구치 위치 1–2는 절치, 3은 견치, 4–5는 소구치, 6–8은 대구치입니다. 유치 위치 4–5는 대구치입니다.

| 레이아웃 | 좌표 및 SVG 경로                                                                                                                                                                                                                                                                                                                                           |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `arch`   | `0 0 640 460`. 중심 X=320, 상·하 중심 Y=210/250. 영구치 반경 X/Y=225/162, 유치=175/132. `theta = ((idx+0.5-half)/half)*PI*0.47`, `x=320+rx*sin(theta)`, `y=cy+dir*ry*cos(theta)`, 상악 `dir=-1`, 하악 `dir=1`. `ARCH_CROWN_PATHS`의 교합면 치관과 세부 경로를 회전·스케일합니다. 잇몸은 X=`320±(rx+14)`, Y=212/248, 반경 `rx+14` / `ry+16`의 타원호입니다. |
| `linear` | `0 0 640 240`. 치아 Y=64/176, 라벨 Y=106/134. 좌우 여백 영구치 28, 유치 110. X는 각 등분 칸의 중앙입니다. `LINEAR_CROWN_PATHS`는 정면 치관·치근 윤곽과 세부 경로를 제공합니다. 회전 0, 하악 Y 스케일 음수. 잇몸은 `marginX-10`에서 `640-marginX+10`까지 Y=54/186의 수평선입니다.                                                                           |

`AnatomicalTeethGraph`는 모델의 `upperGumPath`, `lowerGumPath`와 치아 경로를 렌더링합니다. `missing` 배열이 상태 맵보다 우선하며 `statuses[tooth]="missing"`도 이 모델에서 결손입니다. 결손 윤곽은 점선이고 `M -6,-6 L 6,6 M 6,-6 L -6,6` 교차 경로가 추가됩니다. [anatomical.ts](../packages/core/src/anatomical.ts) · [AnatomicalTeethGraph.tsx](../packages/react/src/AnatomicalTeethGraph.tsx)

## 4. 3D 치열과 PBR 파이프라인

[generate-dental-arch.py](../packages/3d/scripts/generate-dental-arch.py)는 Blender 5.x에서 치아와 잇몸을 만드는 MIT 라이선스의 클린룸 절차적 생성기입니다. BMesh로 치관과 짧은 치근 경부를 조형하고 아크 길이로 치아를 배치합니다. `Col` 정점 색과 `UVMap`을 GLB의 `COLOR_0`과 `TEXCOORD_0`으로 내보냅니다. GLB는 Y-up입니다.

| 노드               | 부모               | 계약                                                                                                                               |
| ------------------ | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `dental_arch_root` | GLB 장면           | 루트 Empty                                                                                                                         |
| `upper_jaw`        | `dental_arch_root` | 상악 Empty                                                                                                                         |
| `lower_jaw`        | `dental_arch_root` | 하악 TMJ 피벗. Blender 위치 `(0, 1.15, 0.32)`, GLB 위치 약 `(0, 0.32, -1.15)`                                                      |
| `tooth_<FDI>`      | 해당 악궁          | 유효한 영구치 32개(`tooth_11`–`tooth_48`), 유치 20개(`tooth_51`–`tooth_85`). 식별자는 연속 정수 범위가 아닌 2절의 목록을 따릅니다. |
| `gingiva_upper`    | `upper_jaw`        | 가리비형 잇몸, 경구개 볼트, 구개주름 및 절치유두                                                                                   |
| `gingiva_lower`    | `lower_jaw`        | 가리비형 잇몸과 설측 치조 바닥                                                                                                     |

총 57개 노드와 54개 메시입니다. 잇몸은 영구치 배치에서 생성되며 치열 모드를 바꿔도 같은 메시를 사용합니다. `createTeethGraph3D`는 `lower_jaw`의 X 회전을 `clamp(jawOpen, 0, 1)*0.42` 라디안으로 설정합니다. 팩토리의 기본 `jawOpen`은 0.25입니다. `parseToothFromName`은 `/^tooth_(\d{2})$/`와 `isFdiTooth`를 사용합니다. 치아 이름과 일치하지 않는 메시에는 잇몸 재질을 적용합니다. 커스텀 GLB를 출고하기 전에 전체 계층을 직접 검증합니다. 로더는 계층 전체를 검증하지 않습니다.

### 해부학적 UV

아래 V 값은 Blender `UVMap` 기준입니다. glTF exporter는 V를 `1-v`로 변환하고 Canvas 텍스처는 `flipY=true`를 사용해 Canvas의 첫 행을 Blender V=0에 맞춥니다.

| 표면 | U                                                                                            | V                                                                                                                                                     |
| ---- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 치아 | 원통형 둘레 좌표 `atan2(x, -y)/(2π)+0.5`. 설측 이음매를 가로지르는 면의 `u<0.5` 루프는 `u+1` | 경부·치근 쪽 0에서 절단면·교합면 쪽 1까지. `clamp((z+0.62)/1.12, 0, 1)`                                                                               |
| 잇몸 | 아치 길이를 따라 0–6. `6*i/128`                                                              | 0 치은열구, 0.14 유리치은 변연, 0.18–0.58 부착치은, 변이부 이후 약 0.62–0.92 치조점막(바깥쪽 프로파일의 첫 점막 샘플은 0.66), 0.94–1.0 구개·설측 바닥 |

### 런타임 재질과 조명

[textures.ts](../packages/3d/src/textures.ts)의 `createDentalPbrTextures`는 고정 시드로 512×512 `CanvasTexture` 다섯 개를 생성합니다. `enamelNormalMap`, `enamelRoughnessMap`, `gingivaNormalMap`, `gingivaRoughnessMap`은 `NoColorSpace`, `gingivaAlbedoMap`은 `SRGBColorSpace`입니다. S/T 모두 `RepeatWrapping`, roughness는 녹색 채널입니다. UV가 있는 메시에서 처음 생성해 컨트롤러 내에서 공유합니다. `document`가 없거나 Canvas 2D 컨텍스트 획득이 실패하면 맵이 `null`이고 재질의 상수값을 사용합니다.

| `MeshPhysicalMaterial` 속성                   | 법랑질                          | 잇몸                            |
| --------------------------------------------- | ------------------------------- | ------------------------------- |
| `color` 초기값 / `vertexColors` / `metalness` | 흰색 / color 속성이 있을 때 / 0 | 흰색 / color 속성이 있을 때 / 0 |
| `map` / `normalScale` XY                      | 없음 / 0.28, 0.28               | gingiva albedo / 0.85, 0.85     |
| `roughness` 맵 사용 / 상수 대체               | 1.0 / 0.18                      | 1.0 / 0.34                      |
| `clearcoat` / `clearcoatRoughness` / `ior`    | 0.65 / 0.14 / 1.62              | 0.42 / 0.24 / 1.38              |
| `sheen` / `sheenColor` / `sheenRoughness`     | 0.15 / `#fff8ee` / 0.5          | 0.35 / `#ffb8c2` / 0.55         |
| `envMapIntensity`                             | 0.72                            | 0.62                            |

`RoomEnvironment`를 `PMREMGenerator.fromScene(room, 0.04)`로 변환해 환경 조명에 사용합니다. `ACESFilmicToneMapping` 노출은 0.98입니다. 반구광 강도는 0.42이며 키·필·림 방향광의 강도는 각각 1.45, 0.45, 0.55입니다. 키 조명만 2048×2048 `PCFSoftShadowMap`을 생성합니다. 모든 모델 메시에는 그림자 투사·수신을 설정합니다. [3D 컨트롤러](../packages/3d/src/index.ts)

`missing` 배열의 치아와 현재 치열 범위 밖 치아는 숨깁니다. 3D에서 상태 맵의 `"missing"`만 설정하면 치아는 숨겨지지 않습니다. 표시 치아는 선택 색, 비기본 상태 색, 기본 정점 색 순으로 적용하며 호버 시 발광 강도를 조정합니다. 레이캐스트는 표시 중인 치아만 대상으로 삼고 포인터 이동량이 5 CSS px를 넘으면 클릭을 건너뜁니다.

컨트롤러 소유자는 언마운트에서 `dispose()`를 호출합니다. 프레임 루프, 리사이즈·포인터 감시, OrbitControls, 환경 렌더 타깃, PMREM, 그림자, 추적된 메시 재질·지오메트리, 공유 텍스처 5종과 렌더러를 해제하고 Canvas를 제거합니다. React 래퍼는 언마운트 및 `modelUrl` 변경 시 이 정리를 수행합니다. [react.tsx](../packages/3d/src/react.tsx)

## 5. 스타일 토큰과 상태 색

[styles.css](../packages/core/src/styles.css)의 `.tg`가 기본값을 선언합니다. `default`는 시스템 색 구성표를 따르며 별도 테마 클래스가 없습니다. `getThemeClassName`은 다섯 프리셋에서 `tg--theme-<id>`를 반환합니다. 토큰을 재정의할 때는 스타일을 가져온 뒤 대상 `.tg`에 적용합니다.

| 범주         | CSS custom properties                                                                                            |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| 그리드       | `--tg-fg`, `--tg-bg`, `--tg-axis`, `--tg-primary`, `--tg-missing`, `--tg-font-family`                            |
| 상호작용     | `--tg-hover-bg`, `--tg-focus-ring`, `--tg-selected-fill`, `--tg-selected-stroke`                                 |
| 해부학적 SVG | `--tg-tooth-fill`, `--tg-tooth-stroke`, `--tg-gum-stroke`                                                        |
| 상태 채우기  | `--tg-status-caries`, `--tg-status-filled`, `--tg-status-crown`, `--tg-status-implant`, `--tg-status-root-canal` |
| 상태 외곽선  | `--tg-status-impacted`, `--tg-status-pontic`                                                                     |
| 상태 채우기  | `--tg-status-retained-root`                                                                                      |

| 테마            | 색 구성표 | SVG 전경 / 배경 / 선택 채우기     |
| --------------- | --------- | --------------------------------- |
| `clinical`      | light     | `#0f2942` / `#f0f7ff` / `#0284c7` |
| `radiology`     | dark      | `#e2f1ff` / `#090f18` / `#0ea5e9` |
| `pediatric`     | light     | `#3b2f2f` / `#fffaf2` / `#f97316` |
| `high-contrast` | dark      | `#ffffff` / `#000000` / `#fde047` |
| `paper`         | light     | `#1c1917` / `#faf8f3` / `#44403c` |

`TOOTH_STATUS_COLORS`는 `healthy #f4f1ea`, `caries #dc2626`, `filled #2563eb`, `crown #d97706`, `implant #7c3aed`, `root-canal #db2777`, `missing #94a3b8`, `impacted #0891b2`, `pontic #4f46e5`, `retained-root #92400e`를 정의합니다. 해부학적 SVG에서 정상은 치아 토큰, 결손은 결손 토큰을 사용합니다. 색 상태는 CSS로, 3D 테마 배경과 선택 색은 `THEME_SCENE_BG`와 `THEME_SELECTED_COLOR`로 제어합니다. [themes.ts](../packages/core/src/themes.ts)

## 6. 성능 및 에셋 예산

- Core는 런타임 의존성 0개입니다. 번호 변환과 모델 계산은 DOM 없이 사용할 수 있습니다.
- 번들 [dental-arch.glb](../packages/3d/assets/dental-arch.glb)는 2,037,784바이트(약 1.94 MiB, 2.04 MB)입니다. 텍스처 이미지는 GLB에 내장하지 않습니다. 재생성 시 이 크기를 기준으로 비교합니다.
- 초기 화면은 2D로 렌더링하고 3D 뷰가 필요할 때 뷰어를 동적 import하고 마운트합니다. 3D는 DPR을 최대 2로 제한하며 마운트 중 매 프레임 렌더링합니다. 뷰를 닫을 때 컨트롤러를 해제합니다.

## 7. 비표준 치열

### 7.1 혼합치열 배치

`Dentition`은 `"permanent" | "primary" | "mixed"`입니다. 치아 데이터는 FDI 코드로 색인하므로 혼합치열 전용 데이터 구조는 없습니다. `buildAnatomicalChart`의 `teeth`는 상악 영구치(16), 상악 유치(10), 하악 영구치(16), 하악 유치(10) 순의 52개입니다.

| 항목      | `arch` 영구치 행 | `arch` 유치 내측 행 | `linear` 영구치 행 | `linear` 유치 내측 행 |
| --------- | ---------------- | ------------------- | ------------------ | --------------------- |
| 위치      | 반경 225 / 162   | 반경 165 / 100      | Y=50 / 270         | Y=121 / 199           |
| 라벨      | 안쪽 30          | 안쪽 26             | Y=84 / 236         | Y=151 / 169           |
| 좌우 여백 | 해당 없음        | 해당 없음           | 28                 | 122                   |
| 기본 배율 | 1                | 0.78                | 1                  | 0.78                  |

표의 `a / b`에서 `arch` 반경은 X / Y, `linear`의 Y는 상악 / 하악입니다. `arch`의 두 행은 같은 악궁 중심(Y=210/250)과 같은 `theta` 식을 사용하며 view box는 `0 0 640 460`입니다. `arch`의 `scaleX`·`scaleY`에는 치아 종류 보정(대구치 1.08, 절치 0.92)이 곱해집니다. `linear` 혼합치열의 view box는 `0 0 640 320`이고 잇몸선은 Y=40/280입니다.

3D는 같은 GLB의 52개 치아를 모두 표시합니다(`missing` 제외). 모델 로드 시 `captureArchLayout`이 유치마다 악궁 중심 방향 0.1, 상악 Y -0.06 / 하악 Y +0.06의 오프셋을 계산합니다. `dentition="mixed"`에서는 계승 영구치(`유치 코드 - 40`, 예: 55 → 15)가 존재하는지 또는 `missing`인지와 관계없이 모든 유치에 이 안쪽·수직 오프셋을 일관되게 적용하며, 2D 배치와 맞춥니다. `impacted` 오프셋도 부모 로컬 좌표계로 변환합니다. 잇몸 메시는 치열에 따라 바뀌지 않습니다.

그리드 차트(`TeethGraph`, `<teeth-graph>`)에는 `dentition` 옵션이 없습니다. 영구치와 유치의 같은 위치(예: 11과 51)는 한 셀을 공유합니다.

### 7.2 과잉치 데이터 모델과 렌더링

`SupernumeraryTooth`는 `FdiTooth`와 분리된 데이터입니다. 차트의 `selected`, `missing`, `statuses`는 과잉치에 적용되지 않으며 선택과 상태는 각 객체가 가집니다.

| 필드       | 타입                                                                     | 기본값 및 규칙                            |
| ---------- | ------------------------------------------------------------------------ | ----------------------------------------- |
| `id`       | `string` (필수)                                                          | 목록 안에서 고유해야 합니다               |
| `arch`     | `"upper" \| "lower"` (필수)                                              |                                           |
| `label`    | `string`                                                                 | `id`                                      |
| `between`  | `[FdiTooth, FdiTooth]`                                                   | 같은 악궁 두 치아의 중점. `near`보다 우선 |
| `near`     | `FdiTooth`                                                               | 같은 악궁의 기준 치아                     |
| `side`     | `"center" \| "buccal" \| "palatal" \| "lingual" \| "mesial" \| "distal"` | 아래 규칙                                 |
| `kind`     | `"conical" \| "tuberculate" \| "supplemental" \| "odontoma"`             | `"conical"`                               |
| `status`   | `ToothStatus`                                                            | `"healthy"`                               |
| `selected` | `boolean`                                                                | `false`                                   |

`side`를 생략하면 `between`은 설측 방향(상악 `palatal`, 하악 `lingual`), 마지막 치아인 `near`(영구치 위치 8, 유치 위치 5)는 `distal`, 그 밖의 `near`는 설측 방향, 기준이 없으면 `center`입니다. 3D는 설측 기본값을 상·하악 모두 `lingual`로 처리하며 이동 방향은 같은 안쪽입니다.

**그리드 배지 목록.** `supernumerary`가 비어 있지 않으면 SVG·Canvas·텍스트 차트 뒤에 형제 요소를 추가합니다. 배치 필드, `kind`, 상태 색은 반영하지 않습니다.

| 패키지        | 컨테이너                                               | 버튼 조건과 알림                                      | `selected` 표시            |
| ------------- | ------------------------------------------------------ | ----------------------------------------------------- | -------------------------- |
| React         | `<section class="tg tg__supernumerary">` + 테마 클래스 | `onSupernumeraryClick`                                | 버튼의 `aria-pressed` 배경 |
| Vue           | `<span class="tg__supernumerary">`                     | `@supernumerary-click` 리스너                         | 밑줄                       |
| Svelte        | `<span class="tg__supernumerary">`                     | `onSupernumeraryClick`                                | 밑줄                       |
| Web Component | `<span class="tg__supernumerary">`                     | `interactive` → `supernumerary-click`(`detail.tooth`) | 밑줄                       |

**2D 해부학 SVG.** `model.supernumerary`는 입력 순서의 `AnatomicalSupernumeraryCell[]`이며 `source`에 원본 객체를 둡니다. React는 `g.tg-anatomical__tooth.tg-anatomical__supernumerary`에 `data-supernumerary-id`, `data-supernumerary-kind`, `data-status`를 지정합니다.

- 기준 치아는 현재 `dentition`의 셀에서 찾습니다. `between` 중점 배치는 좌표와 회전을 평균합니다.
- 기준을 찾지 못하면 X=320, `arch`는 상악 Y=115 / 하악 Y=345, `linear`는 해당 악궁 첫 행의 Y를 사용합니다. `between`의 한쪽만 찾지 못해도 같습니다.
- `side` 이동량은 28 SVG 단위입니다. `mesial`은 정중선을 넘지 않고, X=320에서는 `mesial`·`distal` 이동이 없습니다. `buccal`은 바깥쪽, `palatal`·`lingual`은 안쪽입니다.
- 배율은 0.72이며 하악은 `scaleY`가 음수입니다. `status="missing"`은 결손 윤곽과 ×로 표시합니다.

**3D 메시.** `syncSupernumeraryMeshes`는 `kind`별 `SUPERNUMERARY_PROFILES`를 `LatheGeometry`(32 분할)로 회전하고 법랑질 재질을 만듭니다. 메시 이름은 `supernumerary_<id>`입니다.

- 기준 위치는 치열 모드와 무관하게 GLB의 전체 치아에서 찾습니다. 기준이 없으면 악궁 중심의 X·Y와 악궁 전방 경계의 Z를 사용합니다.
- `mesial`·`distal`은 접선 방향 0.19, `buccal`은 바깥쪽 0.15, `palatal`·`lingual`은 안쪽 0.15만큼 이동합니다.
- 상악은 Z축으로 180° 회전합니다. 하악은 `lower_jaw`에 추가해 턱과 함께 움직입니다.
- `status="missing"`은 메시를 만들지 않습니다. `impacted`와 `retained-root`의 변형은 7.3절을 따릅니다.
- 유치를 기준으로 하는 과잉치는 혼합치열의 유치 오프셋을 따릅니다. `setState`에서 `supernumerary` 배열 참조가 바뀌거나, `supernumerary`가 비어 있지 않은 상태에서 `dentition`이 바뀌면 기존 메시·지오메트리·재질을 해제하고 다시 만듭니다. `dispose()`도 함께 해제합니다.
- 레이캐스트 대상에 포함되며 `onSupernumeraryClick`, `onSupernumeraryHover`에 원본 객체를 전달합니다.

**접근성.** `describeTeethGraph`는 요약 끝에 ` Supernumerary: <레이블 목록>.`을 덧붙입니다.

### 7.3 확장 치아 상태

`impacted`(매복치), `pontic`(가공치), `retained-root`(잔존치근)는 `ToothStatus` 값이며 FDI 치아는 `statuses`, 과잉치는 `status` 필드로 지정합니다. 그리드 차트는 상태 색을 그리지 않습니다.

| 상태            | 2D 해부학 SVG (`.tg-anatomical__crown`)                                             | 3D 색     | 3D 형태                    |
| --------------- | ----------------------------------------------------------------------------------- | --------- | -------------------------- |
| `impacted`      | `--tg-status-impacted` 외곽선, `stroke-dasharray: 3 2`, `opacity: 0.8`. 채우기 유지 | `#0891b2` | 상악 Y +0.18, 하악 Y -0.18 |
| `pontic`        | `--tg-status-pontic` 외곽선, `stroke-width: 2.5`. 채우기 유지                       | `#4f46e5` | 변형 없음                  |
| `retained-root` | `--tg-status-retained-root` 채우기, 외곽선 `light-dark(#451a03, #fbbf24)`           | `#92400e` | Y 배율 0.55                |

2D는 상태에 따라 위치와 크기를 바꾸지 않습니다. 3D는 CSS 변수를 읽지 않고 `TOOTH_STATUS_COLORS`를 사용합니다. 3D에서 선택 색은 상태 색보다 우선하지만 상태에 따른 형태 변형은 유지됩니다. 세 상태의 CSS 토큰은 `.tg`에서만 선언하며 다섯 프리셋은 재정의하지 않습니다.
