<div align="center">

# 🦷 teeth-graph

**React · Vue · Svelte · Web Component · Three.js 3D를 모두 지원하는 의존성 제로(Zero-dependency) 치아 차트 · 2D 해부학적 오돈토그램 · 치아 번호(FDI · Universal) 라이브러리.**

[![CI](https://img.shields.io/github/actions/workflow/status/BlueHeartsWorkShop/teeth-graph/ci.yml?branch=main&label=CI&style=flat-square)](https://github.com/BlueHeartsWorkShop/teeth-graph/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@blueheartsworkshop/teeth-graph?style=flat-square&color=0f766e&label=npm)](https://www.npmjs.com/package/@blueheartsworkshop/teeth-graph)
[![License: MIT](https://img.shields.io/badge/license-MIT-2563eb?style=flat-square)](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/LICENSE)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zero Runtime Deps](https://img.shields.io/badge/runtime%20deps-0-0d9488?style=flat-square)](#%ED%8C%A8%ED%82%A4%EC%A7%80-%EA%B5%AC%EC%84%B1)
[![Coverage](https://img.shields.io/badge/coverage-99.4%25-16a34a?style=flat-square)](#%ED%92%88%EC%A7%88-%EA%B2%80%EC%A6%9D-%EB%B0%8F-%EA%B0%9C%EB%B0%9C)
[![Mutation Score](https://img.shields.io/badge/mutation-86.5%25-7c3aed?style=flat-square)](#%ED%92%88%EC%A7%88-%EA%B2%80%EC%A6%9D-%EB%B0%8F-%EA%B0%9C%EB%B0%9C)

[문서 사이트](https://blueheartsworkshop.github.io/teeth-graph/) ·
[Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) ·
[React 데모](https://blueheartsworkshop.github.io/teeth-graph/demo/) ·
[Vue 데모](https://blueheartsworkshop.github.io/teeth-graph/demo-vue/) ·
[Svelte 데모](https://blueheartsworkshop.github.io/teeth-graph/demo-svelte/) ·
[Web Component 데모](https://blueheartsworkshop.github.io/teeth-graph/demo-wc/) ·
[English / 한영 병기 (README.md)](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.md) ·
[변경 이력](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/CHANGELOG.ko.md)

<br />

<img src="https://raw.githubusercontent.com/BlueHeartsWorkShop/teeth-graph/main/docs/media/demo.gif" alt="teeth-graph 인터랙티브 치아 차트 시연" width="880" />

<sub>인터랙티브 2D 해부학적 오돈토그램 + Blender 3D 치아 아치 시연: 아치·리니어 레이아웃 전환, 턱 개폐·회전·클릭 선택, 치아 임상 상태 컬러링 및 5종 빌트인 테마 전환. · <a href="https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/media/demo.mp4">고화질 MP4 보기 (1280×720)</a></sub>

</div>

---

## 왜 `teeth-graph`인가요?

치과 EMR·차팅 UI·환자 포털을 만들다 보면 매번 같은 난관에 부딪힙니다. FDI와 ADA Universal 번호 변환, 영구치와 유치가 섞인 혼합치열, 중앙선(midline)에서 끊어지는 범위 표기, 고해상도(HiDPI) 캔버스 출력, 그리고 키보드 접근성까지 — **`teeth-graph`는 이 모든 요구사항을 런타임 의존성 0개의 코어와 4대 프레임워크 공식 어댑터로 한 번에 해결합니다.**

| 항목                            | 제공 기능                                                                                                                                                                                                                                          |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **52개 치아 번호 변환**         | 영구치 32개 + 유치 20개 전체의 ISO 3950(FDI) ↔ ADA Universal 무손실 변환 및 엄격한 TypeScript 타입 가드.                                                                                                                                           |
| **혼합치열 & 결손치(`×`)**      | 상·하악 영구치/유치 4개 해부학적 치열, 혼합치열 해부학 뷰(`dentition="mixed"`), 과잉치(`supernumerary`), 유치 전용 컬러 구분, 결손치 `×` 표시, 중앙선 기준 범위 포맷팅(`#11-13,21` / `#6-8,9`).                                                    |
| **2D 해부학적 오돈토그램**      | 말굽형 **`arch`** 및 치관+치근 **`linear`** SVG 레이아웃(`AnatomicalTeethGraph` + `buildAnatomicalChart`), 영구치 32개·유치 20개, 상태 컬러링, 키보드·`axe-core` 접근성 지원.                                                                      |
| **3D 치아 아치 (Blender GLB)**  | `@blueheartsworkshop/teeth-graph-3d`는 클린룸 MIT 자작 52개 치아·잇몸·턱 개폐 피벗 GLB(`dental-arch.glb`)와 Three.js 뷰어(`createTeethGraph3D` / `TeethGraph3D`)를 제공하며 2D FDI 상태와 실시간 동기화.                                           |
| **5종 테마 프리셋 & 임상 상태** | 5종 빌트인 테마(`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`) 및 9종 치아 상태(`caries`, `filled`, `crown`, `implant`, `root-canal`, `missing`, `impacted`, `pontic`, `retained-root`) 컬러링과 CSS 변수(`--tg-*`) 커스터마이징. |
| **3종 클래식 렌더러**           | 클릭·키보드(`Enter`/`Space`) 인터랙티브 **SVG**, `ResizeObserver` 대응 **HiDPI Canvas**, 컴팩트한 **Universal 범위 텍스트**.                                                                                                                       |
| **멀티 프레임워크**             | **Core (Vanilla JS/TS)**, **React 18+**, **Vue 3.5+**, **Svelte 5.20+**, **Web Component (`<teeth-graph>`)**, **3D (Three.js)** 공식 지원 (ESM 전용).                                                                                              |
| **프로덕션급 품질 검증**        | 라인 커버리지 **99.4%**, Stryker 뮤테이션 **86.5%**, Playwright + `axe-core` WCAG 접근성 및 WebGL 브라우저 자동 검사, `publint`·`attw` 통과.                                                                                                       |

---

## 스크린샷

|                                                                 Clinical 라이트 — 2D 아치 + 3D (`clinical`)                                                                 |                                                                Radiology 다크 — 2D 아치 + 3D (`radiology`)                                                                |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <img src="https://raw.githubusercontent.com/BlueHeartsWorkShop/teeth-graph/main/docs/media/demo-light.png" alt="Clinical 라이트 테마: 2D 아치 오돈토그램과 3D 치아 아치" /> | <img src="https://raw.githubusercontent.com/BlueHeartsWorkShop/teeth-graph/main/docs/media/demo-dark.png" alt="Radiology 다크 테마: 2D 아치 오돈토그램과 3D 치아 아치" /> |

<div align="center">
<img src="https://raw.githubusercontent.com/BlueHeartsWorkShop/teeth-graph/main/docs/media/demo-linear-theme.png" alt="Pediatric 테마: 2D 리니어 해부학적 레이아웃과 3D 치아 아치" width="760" />
<br />
<sub><b>소아 파스텔 테마 (<code>pediatric</code>)</b> — 치관·치근이 표현된 2D 리니어 해부학적 레이아웃과 3D 치아 아치 실시간 동기화.</sub>
</div>

---

## 바로 설치하기

사용 중인 프레임워크 패키지 하나만 설치하면 코어의 모든 유틸리티와 타입이 함께 포함됩니다.

```sh
# React 18+
pnpm add @blueheartsworkshop/teeth-graph-react
# npm install @blueheartsworkshop/teeth-graph-react

# Vue 3.5+
pnpm add @blueheartsworkshop/teeth-graph-vue

# Svelte 5.20+
pnpm add @blueheartsworkshop/teeth-graph-svelte

# Web Component (<teeth-graph>)
pnpm add @blueheartsworkshop/teeth-graph-wc

# 3D 치아 아치 뷰어 (Three.js + 선택적 React 래퍼)
pnpm add @blueheartsworkshop/teeth-graph-3d three

# 코어만 사용 (프레임워크 없는 번호 변환·범위·그리드·테마·HiDPI Canvas)
pnpm add @blueheartsworkshop/teeth-graph
```

> UI 패키지를 사용할 때는 앱 진입점에서 `<패키지>/styles.css`를 한 번만 가져오세요.

---

## 패키지 구성

| 패키지                                                                                                                  | 대상                   | 주요 내용                                                                                                                 |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| [`@blueheartsworkshop/teeth-graph`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/core)          | Vanilla JS / TS        | 의존성 제로 번호 변환, 연속 치아 그룹화·범위 포맷팅, 320×80 그리드, 2D 해부학적 레이아웃, 5종 테마 프리셋 및 HiDPI Canvas |
| [`@blueheartsworkshop/teeth-graph-react`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/react)   | React 18+              | `TeethGraph`, `AnatomicalTeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` + 코어 재내보내기                            |
| [`@blueheartsworkshop/teeth-graph-vue`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/vue)       | Vue 3.5+               | `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` (`@tooth-click`) + 코어 재내보내기                                   |
| [`@blueheartsworkshop/teeth-graph-svelte`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/svelte) | Svelte 5.20+           | Runes 네이티브 `TeethGraph` + 코어 재내보내기                                                                             |
| [`@blueheartsworkshop/teeth-graph-wc`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/wc)         | Web Platform           | `<teeth-graph>` 커스텀 엘리먼트 (`defineTeethGraph`, `tooth-click` 이벤트) + 코어 재내보내기                              |
| [`@blueheartsworkshop/teeth-graph-3d`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/3d)         | Three.js / React 18–19 | 인터랙티브 3D 치아 아치 뷰어 (`createTeethGraph3D`, `TeethGraph3D`) + MIT 절차적 52개 치아 Blender GLB                    |

---

## 지원 환경 매트릭스

모든 패키지는 ESM 전용입니다.

| 패키지 (`@blueheartsworkshop/…`) | 프레임워크 / 런타임                     | Peer 의존성                                            | 렌더링                              | SSR                             | 스타일 엔트리  |
| -------------------------------- | --------------------------------------- | ------------------------------------------------------ | ----------------------------------- | ------------------------------- | -------------- |
| `teeth-graph`                    | 모든 JS/TS                              | 없음                                                   | SVG·Canvas·텍스트 헬퍼, 해부학 모델 | Canvas 함수 외 DOM 불필요       | `./styles.css` |
| `teeth-graph-react`              | React 18+                               | `react >=18`, `react-dom >=18`                         | SVG, Canvas, 텍스트, 해부학 SVG     | 서버 마크업, Canvas는 마운트 후 | `./styles.css` |
| `teeth-graph-vue`                | Vue 3.5+                                | `vue ^3.5.0`                                           | SVG, Canvas, 텍스트                 | 서버 마크업, Canvas는 마운트 후 | `./styles.css` |
| `teeth-graph-svelte`             | Svelte 5.20+                            | `svelte ^5.20.0`                                       | SVG, Canvas, 텍스트                 | `node` export 조건의 서버 빌드  | `./styles.css` |
| `teeth-graph-wc`                 | Custom Elements 지원 브라우저           | 없음                                                   | SVG, Canvas, 텍스트 (light DOM)     | import 안전, 클라이언트 렌더링  | `./styles.css` |
| `teeth-graph-3d`                 | WebGL 2 지원 브라우저, React 18/19 선택 | `three >=0.160.0`, `react ^18.0.0 \|\| ^19.0.0` (선택) | WebGL                               | 장면은 클라이언트 전용          | 없음           |

`theme` prop은 React와 3D 컴포넌트에서만 적용됩니다. 저장소 개발에는 Node 22+가 필요합니다.

---

## 빠른 시작

### Core (번호 변환 및 범위 포맷팅)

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

### React

```tsx
import { TeethGraph, type FdiTooth } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";
import { useState } from "react";

export function DentalChart() {
  const [selected, setSelected] = useState<FdiTooth[]>([11, 21]);
  const toggle = (tooth: FdiTooth) =>
    setSelected((teeth) => (teeth.includes(tooth) ? teeth.filter((t) => t !== tooth) : [...teeth, tooth]));

  return <TeethGraph selected={selected} missing={[48]} onToothClick={toggle} />;
}
```

### 2D 해부학적 오돈토그램 (React)

```tsx
import { AnatomicalTeethGraph, type FdiTooth, type ToothStatusMap } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";
import { useState } from "react";

const statuses: ToothStatusMap = {
  16: "caries",
  22: "root-canal",
  26: "crown",
  36: "implant",
  46: "filled",
};

export function Odontogram() {
  const [selected, setSelected] = useState<FdiTooth[]>([11, 21]);
  const toggle = (tooth: FdiTooth) =>
    setSelected((prev) => (prev.includes(tooth) ? prev.filter((t) => t !== tooth) : [...prev, tooth]));

  return (
    <AnatomicalTeethGraph
      layout="arch"
      dentition="permanent"
      theme="clinical"
      selected={selected}
      missing={[18, 48]}
      statuses={statuses}
      onToothClick={toggle}
    />
  );
}
```

### 3D 치아 아치 (`@blueheartsworkshop/teeth-graph-3d`)

Blender `bpy` 스크립트([`packages/3d/scripts/generate-dental-arch.py`](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/3d/scripts/generate-dental-arch.py))로 절차적 생성한 클린룸 MIT 52개 치아·상하악 잇몸·턱 개폐 피벗 GLB(`dental-arch.glb`)와 Three.js 뷰어를 포함합니다. FDI 선택·임상 상태 컬러·턱 개폐(`jawOpen`)·마우스 회전/확대/클릭 피킹·테마를 2D 차트와 실시간 동기화합니다.

```tsx
// React 래퍼 (@blueheartsworkshop/teeth-graph-3d/react)
import { TeethGraph3D } from "@blueheartsworkshop/teeth-graph-3d/react";

export function DentalArch3D() {
  return (
    <TeethGraph3D
      selected={[11, 21]}
      missing={[18, 48]}
      statuses={{ 16: "caries", 26: "crown", 36: "implant", 46: "filled" }}
      theme="clinical"
      jawOpen={0.28}
      height={360}
      onToothClick={(tooth) => console.log("클릭한 FDI 치아:", tooth)}
    />
  );
}
```

<details>
<summary><b>Vanilla Three.js (<code>createTeethGraph3D</code>)</b></summary>

```ts
import { createTeethGraph3D } from "@blueheartsworkshop/teeth-graph-3d";

const viewer = createTeethGraph3D(document.getElementById("arch-3d")!, {
  selected: [11, 21],
  missing: [18, 48],
  statuses: { 16: "caries", 26: "crown" },
  theme: "radiology",
  jawOpen: 0.3,
  onToothClick: (tooth) => console.log("클릭한 FDI 치아:", tooth),
});

// 상태 실시간 갱신 및 정리
viewer.setState({ jawOpen: 0.6, theme: "pediatric" });
// viewer.resetCamera();
// viewer.dispose();
```

</details>

<details>
<summary><b>Vue 3.5+</b></summary>

```vue
<script setup lang="ts">
import { TeethGraph } from "@blueheartsworkshop/teeth-graph-vue";
import "@blueheartsworkshop/teeth-graph-vue/styles.css";

const onToothClick = (tooth: number) => console.log(tooth);
</script>

<template>
  <TeethGraph :selected="[11, 21]" :missing="[48]" @tooth-click="onToothClick" />
</template>
```

</details>

<details>
<summary><b>Svelte 5.20+</b></summary>

```svelte
<script lang="ts">
  import { TeethGraph } from "@blueheartsworkshop/teeth-graph-svelte";
  import "@blueheartsworkshop/teeth-graph-svelte/styles.css";
</script>

<TeethGraph selected={[11, 21]} missing={[48]} onToothClick={(tooth) => console.log(tooth)} />
```

</details>

<details>
<summary><b>Web Component (HTML / Vanilla JS)</b></summary>

```ts
import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
import "@blueheartsworkshop/teeth-graph-wc/styles.css";

defineTeethGraph();
document.addEventListener("tooth-click", (event) => console.log((event as CustomEvent).detail.tooth));
```

```html
<teeth-graph selected="11,21" missing="48" interactive></teeth-graph>
```

</details>

### 선언형 YAML 차트 스펙

**1. 컴포넌트 옆에 `src/chart.yaml` 저장 → 2. `<AnatomicalTeethGraph spec={chartYaml} />` (외부 파서 설치 없음, 내장 YAML 파서):**

```tsx
import chartYaml from "./chart.yaml?raw";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";

export function Chart() {
  return <AnatomicalTeethGraph spec={chartYaml} />;
}
```

```yaml
version: 1
name: "환자 A"
dentition: mixed
notation: FDI
renderer: svg
theme: clinical
statuses:
  16: caries
  26: crown
  51: missing
supernumeraries:
  - id: mesiodens
    label: 정중과잉치
    arch: upper
    between: [11, 21]
    side: palatal
    kind: conical
    status: healthy
notes:
  16: "교합면 우식"
```

```ts
import {
  createTeethChartFromSpec,
  parseTeethChartYaml,
  serializeTeethChartSpec,
  validateTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph/spec";

// 원시 YAML 문자열을 바로 전달하세요 — 별도 yaml/js-yaml 패키지 설치가 필요 없습니다.
const spec = parseTeethChartYaml(chartYaml);
const validated = validateTeethChartSpec(chartYaml);
const state = createTeethChartFromSpec(chartYaml); // 어댑터용 기본값이 채워진 상태
const cleanSpec = serializeTeethChartSpec(state); // version: 1, 깨끗한 JSON/YAML 출력
```

에디터·CI 검증용 JSON Schema Draft 2020-12: [`packages/core/schema/teeth-chart-spec.schema.json`](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/core/schema/teeth-chart-spec.schema.json).

---

## API 및 테마

### 차트 옵션

| 옵션                       | 타입                            | 기본값                | 비고                                                                                                                                           |
| -------------------------- | ------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `notation`                 | `"FDI" \| "UNIVERSAL"`          | `"FDI"`               | 표시 방식 전용. 입력은 항상 FDI 코드입니다.                                                                                                    |
| `renderer`                 | `"svg" \| "canvas"`             | `"svg"`               | Canvas 차트는 클릭할 수 없는 읽기 전용입니다.                                                                                                  |
| `selected`, `missing`      | `readonly FdiTooth[]`           | `[]`                  | 결손치는 `×`로 표시합니다.                                                                                                                     |
| `width`, `height`          | `number` (CSS 픽셀)             | `160`, `40`           | Universal 텍스트는 내용 크기에 맞춰집니다.                                                                                                     |
| `foreground`, `background` | CSS 색상                        | `--tg-fg`, `--tg-bg`  | 인라인 색상 덮어쓰기.                                                                                                                          |
| `theme`                    | `ChartTheme`                    | `"default"`           | `default` 및 5종 프리셋(`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`).                                                       |
| `statuses`                 | `ToothStatusMap`                | `{}`                  | 2D 해부학적·3D 뷰의 임상 상태 컬러 맵(`caries`, `filled`, `crown`, `implant`, `root-canal`, `missing`, `impacted`, `pontic`, `retained-root`). |
| `supernumerary`            | `readonly SupernumeraryTooth[]` | 없음                  | 과잉치 목록. FDI 코드 대신 `id`로 식별합니다.                                                                                                  |
| `ariaLabel`                | `string`                        | 차트 상태로 자동 생성 | Web Component는 `aria-label` 속성을 사용합니다.                                                                                                |

### 프레임워크별 차이

| 패키지            | 선택 이벤트                    | 추가 지원                                                    |
| ----------------- | ------------------------------ | ------------------------------------------------------------ |
| **React**         | `onToothClick(tooth)`          | `className`, `style`, `FdiTeethGraph`, `UniversalTeethGraph` |
| **Vue**           | `@tooth-click`                 | `class`, `style`, `FdiTeethGraph`, `UniversalTeethGraph`     |
| **Svelte**        | `onToothClick(tooth)`          | `class`, `style` (문자열)                                    |
| **Web Component** | `tooth-click` (`detail.tooth`) | `interactive` 속성으로 클릭 활성화                           |

### 코어 함수

| Export                                                     | 설명                                                                  |
| ---------------------------------------------------------- | --------------------------------------------------------------------- |
| `fdiToUniversal`, `universalToFdi`                         | 코드 하나 또는 배열을 상호 변환합니다.                                |
| `isFdiTooth`, `isUniversalTooth`, `isPrimaryTooth`         | 런타임·TypeScript 타입 가드.                                          |
| `getToothQuadrant`                                         | 영구치·유치의 사분면(`1`–`4`)을 반환합니다.                           |
| `groupContiguousTeeth(teeth, options)`                     | 각 치열에서 인접한 치아를 연속 그룹으로 묶습니다.                     |
| `formatToothRange(teeth, notation)`                        | 중앙선에서 나눈 범위 문자열(`#11-13,21`)을 생성합니다.                |
| `describeTeethGraph(state)`                                | 스크린 리더용 영어 접근성 설명을 생성합니다.                          |
| `buildFdiGridCells`, `getToothAtPoint`                     | 320 × 80 좌표계 배치 및 히트 테스트.                                  |
| `renderFdiCanvas`, `observeFdiCanvas`                      | HiDPI Canvas 1회 그리기 또는 리사이즈 자동 다시 그리기.               |
| `buildAnatomicalChart(options)`                            | 2D `arch` / `linear` 치관·디테일·잇몸 SVG 경로를 생성합니다.          |
| `CHART_THEMES`, `TOOTH_STATUS_COLORS`, `getThemeClassName` | 6종 테마 메타(`default` + 5종 프리셋), 상태 컬러 팔레트, 클래스 헬퍼. |
| `DENTAL_ARCHES`, `FDI_TO_UNIVERSAL`, `UNIVERSAL_TO_FDI`    | 정적 번호표 상수.                                                     |

### 테마 프리셋 및 커스터마이징

React `TeethGraph`, `AnatomicalTeethGraph`, `TeethGraph3D`에 `theme` prop(`"clinical" | "radiology" | "pediatric" | "high-contrast" | "paper"`)을 전달하거나, 모든 어댑터에서 `getThemeClassName(theme)`(`tg--theme-<name>`) 클래스를 직접 적용할 수 있습니다.

| 테마            | 스타일         | 추천 용도                    |
| --------------- | -------------- | ---------------------------- |
| `clinical`      | 쿨 메디컬 블루 | 주간 치과 EMR·진료 차팅      |
| `radiology`     | 다크 PACS      | X-ray·CBCT 판독 다크룸 환경  |
| `pediatric`     | 웜 파스텔      | 소아·혼합치열 환자 상담 화면 |
| `high-contrast` | 고대비 블랙    | WCAG 고대비 접근성 환경      |
| `paper`         | 웜 프린트 잉크 | 인쇄·PDF 진료 리포트         |

스타일시트가 `.tg`에 CSS 변수를 정의하므로 차트 요소 선택자에서 덮어쓰면 즉시 반영됩니다(`tg--light` / `tg--dark` 클래스로 색 구성표 강제 가능):

```css
.tg.dental-chart {
  --tg-fg: #16324f;
  --tg-bg: #f2f7fb;
  --tg-missing: #b91c1c;
  --tg-primary: #0e7490;
}
```

사용 가능한 토큰: `--tg-fg`, `--tg-bg`, `--tg-axis`, `--tg-missing`, `--tg-primary`, `--tg-hover-bg`, `--tg-focus-ring`, `--tg-font-family`, `--tg-tooth-fill`, `--tg-tooth-stroke`, `--tg-gum-stroke`, `--tg-selected-fill`, `--tg-selected-stroke`, `--tg-status-caries`, `--tg-status-filled`, `--tg-status-crown`, `--tg-status-implant`, `--tg-status-root-canal`, `--tg-status-impacted`, `--tg-status-pontic`, `--tg-status-retained-root`. 기본값과 테마 클래스는 [코어 CSS custom properties](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/core/README.ko.md#css-custom-properties)를 참조하세요.

---

## 품질 검증 및 개발

**Node 22+** 및 **pnpm**이 필요합니다.

```sh
pnpm install
pnpm exec playwright install chromium

pnpm dev                  # 인터랙티브 데모 앱
pnpm dev:site             # 문서 사이트
pnpm build:site           # 문서 사이트 빌드
pnpm dev:demo-vue         # Vue 데모
pnpm dev:demo-svelte      # Svelte 데모
pnpm dev:demo-wc          # Web Component 데모
pnpm storybook            # Storybook 11 (6006 포트)
pnpm lint                 # Biome 린트·포맷 검사
pnpm typecheck            # 전 워크스페이스 TypeScript 검사
pnpm test:coverage        # 123 tests: 단위 + Playwright 브라우저 + axe-core 접근성 + 3D (99.4%)
pnpm test:mutation:core   # Stryker 뮤테이션 테스트 (86.5%)
pnpm build                # 6개 ESM 패키지 빌드
pnpm check:packages       # publint + are-the-types-wrong + tarball 검증 (6개 패키지)
pnpm check:release        # 버전 및 변경 이력 일관성 검증
```

## 문서 색인

| 문서          | English                                                                                                       | 한국어                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| API           | [api.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.md)                             | [api.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.ko.md)                             |
| 프레임워크    | [frameworks.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.md)               | [frameworks.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.ko.md)               |
| 테마          | [theming.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.md)                     | [theming.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.ko.md)                     |
| 임상 차팅     | [clinical-charting.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.md) | [clinical-charting.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.ko.md) |
| 3D            | [3d.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.md)                               | [3d.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.ko.md)                               |
| 아키텍처      | [ARCHITECTURE.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.md)           | [ARCHITECTURE.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.ko.md)           |
| 접근성        | [ACCESSIBILITY.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.md)         | [ACCESSIBILITY.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.ko.md)         |
| 장애 대응     | [TROUBLESHOOTING.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.md)     | [TROUBLESHOOTING.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.ko.md)     |
| 릴리스        | [releasing.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/releasing.md)                 | [releasing.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/releasing.ko.md)                 |
| 기여          | [CONTRIBUTING.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/CONTRIBUTING.md)                | —                                                                                                                   |
| 보안          | [SECURITY.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/SECURITY.md)                        | —                                                                                                                   |
| 변경 이력     | [CHANGELOG.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/CHANGELOG.md)                      | [CHANGELOG.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/CHANGELOG.ko.md)                      |
| Core          | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/core/README.md)              | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/core/README.ko.md)              |
| React         | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/react/README.md)             | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/react/README.ko.md)             |
| Vue           | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/vue/README.md)               | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/vue/README.ko.md)               |
| Svelte        | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/svelte/README.md)            | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/svelte/README.ko.md)            |
| Web Component | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/wc/README.md)                | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/wc/README.ko.md)                |
| 3D            | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/3d/README.md)                | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/3d/README.ko.md)                |

---

## 엔지니어링 노트

설계 배경과 핵심 아키텍처 트레이드오프는 기술 블로그에서 자세히 다룹니다:

- [인터랙티브 SVG 치아 차트 — FDI·Universal 표기와 멀티 프레임워크 설계](https://blueheartsworkshop.github.io/notes/teeth-graph-dental-chart.html)

## 라이선스

[MIT](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/LICENSE) © BlueHeartsWorkShop
