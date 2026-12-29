<div align="center">

# 🦷 teeth-graph

**Zero-dependency dental chart, 2D anatomical odontogram, 3D dental arch & tooth numbering library — React, Vue, Svelte, Web Components & Three.js.**  
**React · Vue · Svelte · Web Component · Three.js 3D를 지원하는 의존성 제로 치아 차트 · 2D 해부학적 오돈토그램 · 치아 번호(FDI · Universal) 라이브러리.**

[![CI](https://img.shields.io/github/actions/workflow/status/BlueHeartsWorkShop/teeth-graph/ci.yml?branch=main&label=CI&style=flat-square)](https://github.com/BlueHeartsWorkShop/teeth-graph/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@blueheartsworkshop/teeth-graph?style=flat-square&color=0f766e&label=npm)](https://www.npmjs.com/package/@blueheartsworkshop/teeth-graph)
[![License: MIT](https://img.shields.io/badge/license-MIT-2563eb?style=flat-square)](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/LICENSE)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zero Runtime Deps](https://img.shields.io/badge/runtime%20deps-0-0d9488?style=flat-square)](#packages--%ED%8C%A8%ED%82%A4%EC%A7%80-%EA%B5%AC%EC%84%B1)
[![Coverage](https://img.shields.io/badge/coverage-99.4%25-16a34a?style=flat-square)](#quality--development--%ED%92%88%EC%A7%88-%EA%B2%80%EC%A6%9D-%EB%B0%8F-%EA%B0%9C%EB%B0%9C)
[![Mutation Score](https://img.shields.io/badge/mutation-86.5%25-7c3aed?style=flat-square)](#quality--development--%ED%92%88%EC%A7%88-%EA%B2%80%EC%A6%9D-%EB%B0%8F-%EA%B0%9C%EB%B0%9C)

[Docs Site](https://blueheartsworkshop.github.io/teeth-graph/) ·
[Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) ·
[React Demo](https://blueheartsworkshop.github.io/teeth-graph/demo/) ·
[Vue Demo](https://blueheartsworkshop.github.io/teeth-graph/demo-vue/) ·
[Svelte Demo](https://blueheartsworkshop.github.io/teeth-graph/demo-svelte/) ·
[Web Component Demo](https://blueheartsworkshop.github.io/teeth-graph/demo-wc/) ·
[한국어 전문 (README.ko.md)](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md) ·
[Changelog](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/CHANGELOG.md)

<br />

<img src="https://raw.githubusercontent.com/BlueHeartsWorkShop/teeth-graph/main/docs/media/demo.gif" alt="teeth-graph interactive dental chart demo" width="880" />

<sub>Interactive 2D anatomical odontogram + Blender 3D dental arch demo: arch & linear layouts, jaw open/close, orbit & picking, clinical tooth statuses, and 5 built-in theme presets. · <a href="https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/media/demo.mp4">Watch HD MP4 (1280×720)</a><br />인터랙티브 2D 해부학적 오돈토그램 + Blender 3D 치아 아치 시연: 아치·리니어 레이아웃, 턱 개폐·회전·클릭 선택, 치아 상태 컬러링 및 5종 빌트인 테마 전환. · <a href="https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/media/demo.mp4">고화질 MP4 보기 (1280×720)</a></sub>

</div>

---

## Why `teeth-graph`? / 왜 `teeth-graph`인가요?

Building dental charts for EMRs, charting tools, and patient portals always runs into the same edge cases: FDI vs. Universal conversions, mixed permanent + primary dentitions, midline-aware range formatting, HiDPI canvas crispness, and keyboard accessibility. **`teeth-graph` solves all of them in a single zero-dependency core with native adapters for every major UI framework.**

치과 EMR·차팅 도구·환자 포털에서 치아 차트를 직접 구현할 때마다 반복되는 까다로운 문제들(FDI ↔ Universal 변환, 영구치+유치 혼합치열, 중앙선 기준 범위 포맷팅, HiDPI 캔버스 선명도, 키보드 접근성)을 **런타임 의존성 0개의 코어와 4대 프레임워크 네이티브 어댑터**로 한 번에 해결합니다.

| Feature / 기능                                               | What you get / 제공 내용                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **52-Tooth Numbering** / **52개 치아 번호 변환**             | Lossless ISO 3950 (FDI) ↔ ADA Universal conversion for all 32 permanent & 20 primary teeth with strict TypeScript type guards.<br />영구치 32개 + 유치 20개(총 52개) ISO 3950(FDI) ↔ ADA Universal 무손실 변환 및 엄격한 TypeScript 타입 가드.                                                                                                                                                                                                                 |
| **Mixed Dentition & Missing (`×`)** / **혼합치열 및 결손치** | 4 anatomical arches (upper/lower × permanent/primary), a mixed-dentition anatomical view (`dentition="mixed"`), supernumerary teeth (`supernumerary`), primary-tooth styling, missing-tooth `×` markers, and midline-split range formatting (`#11-13,21` / `#6-8,9`).<br />상·하악 영구치/유치 4개 치열, 혼합치열 해부학 뷰(`dentition="mixed"`), 과잉치(`supernumerary`), 유치 전용 컬러 구분, 결손치 `×` 표시, 중앙선 기준 자동 범위 포맷팅.                 |
| **2D Anatomical Odontogram** / **2D 해부학적 오돈토그램**    | Horseshoe **`arch`** and crown+root **`linear`** SVG layouts (`AnatomicalTeethGraph` + `buildAnatomicalChart`) for 32 permanent & 20 primary teeth with keyboard & `axe-core` accessibility.<br />말굽형 **`arch`** 및 치관+치근 **`linear`** SVG 레이아웃(`AnatomicalTeethGraph` + `buildAnatomicalChart`), 영구치 32/유치 20, 키보드·`axe-core` 접근성 지원.                                                                                                 |
| **3D Dental Arch (Blender GLB)** / **3D 치아 아치**          | `@blueheartsworkshop/teeth-graph-3d` ships a clean-room MIT procedural 52-tooth + gingiva + articulated jaw GLB (`dental-arch.glb`) and a Three.js viewer (`createTeethGraph3D` / `TeethGraph3D`) synced with FDI state.<br />클린룸 MIT 자작 52개 치아·잇몸·턱 개폐 피벗 GLB와 Three.js 3D 뷰어를 통해 2D FDI 선택·상태·테마와 실시간 동기화.                                                                                                                 |
| **5 Theme Presets & Clinical Statuses** / **5종 테마·상태**  | Built-in presets (`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`) plus `ToothStatus` coloring (`caries`, `filled`, `crown`, `implant`, `root-canal`, `missing`, `impacted`, `pontic`, `retained-root`) via CSS custom properties (`--tg-*`).<br />5종 빌트인 테마 프리셋(`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`) 및 9종 치아 임상 상태(`impacted` 매복치, `pontic` 가공치, `retained-root` 잔존치근 포함) 컬러링 지원. |
| **3 Classic Renderers** / **3종 클래식 렌더러**              | Interactive **SVG** (pointer + `Enter`/`Space` keyboard), crisp **HiDPI Canvas** (auto-redraw via `ResizeObserver`), and compact **Universal text**.<br />클릭·키보드 인터랙티브 **SVG**, `ResizeObserver` 대응 **HiDPI Canvas**, 컴팩트한 **Universal 범위 텍스트**.                                                                                                                                                                                          |
| **Multi-Framework** / **멀티 프레임워크**                    | First-class packages for **Core (vanilla JS/TS)**, **React 18+**, **Vue 3.5+**, **Svelte 5.20+**, **Web Component (`<teeth-graph>`)**, and **3D (Three.js)** — all ESM-only & tree-shakeable.<br />Core, React, Vue, Svelte, Web Component, 3D 공식 패키지 제공 (ESM 전용, 트리 셰이킹 지원).                                                                                                                                                                  |
| **Production-Grade QA** / **프로덕션급 품질 검증**           | **99.4%** line coverage, **86.5%** Stryker mutation score, Playwright + `axe-core` WCAG & WebGL browser tests, `publint` & `attw` verified.<br />라인 커버리지 99.4%, Stryker 뮤테이션 86.5%, Playwright + `axe-core` 접근성·WebGL 검증, `publint`·`attw` 통과.                                                                                                                                                                                                |

---

## Screenshots / 스크린샷

|                                                                   Clinical Light — 2D Arch + 3D (`clinical`)                                                                    |                                                                  Radiology Dark — 2D Arch + 3D (`radiology`)                                                                   |
| :-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <img src="https://raw.githubusercontent.com/BlueHeartsWorkShop/teeth-graph/main/docs/media/demo-light.png" alt="Clinical light theme: 2D Arch odontogram and 3D dental arch" /> | <img src="https://raw.githubusercontent.com/BlueHeartsWorkShop/teeth-graph/main/docs/media/demo-dark.png" alt="Radiology dark theme: 2D Arch odontogram and 3D dental arch" /> |

<div align="center">
<img src="https://raw.githubusercontent.com/BlueHeartsWorkShop/teeth-graph/main/docs/media/demo-linear-theme.png" alt="Pediatric theme: 2D Linear anatomical layout and 3D dental arch" width="760" />
<br />
<sub><b>Pediatric Pastel (<code>pediatric</code>)</b> — 2D Linear anatomical layout (crowns & roots) synced with 3D dental arch.<br /><b>소아 파스텔 테마 (<code>pediatric</code>)</b> — 치관·치근 2D 리니어 해부학적 레이아웃과 3D 치아 아치 실시간 동기화.</sub>
</div>

---

## Install in Seconds / 바로 설치하기

Choose the package for your stack — every UI package re-exports all utilities and types from core.  
사용 중인 프레임워크에 맞는 패키지 하나만 설치하세요. 모든 UI 패키지는 코어의 유틸리티와 타입을 함께 내보냅니다.

```sh
# React 18+
npm install @blueheartsworkshop/teeth-graph-react
# pnpm add @blueheartsworkshop/teeth-graph-react

# Vue 3.5+
npm install @blueheartsworkshop/teeth-graph-vue

# Svelte 5.20+
npm install @blueheartsworkshop/teeth-graph-svelte

# Web Component (<teeth-graph>)
npm install @blueheartsworkshop/teeth-graph-wc

# 3D Dental Arch viewer (Three.js + optional React wrapper)
npm install @blueheartsworkshop/teeth-graph-3d three

# Core only (framework-free numbering, ranges, grid, themes & HiDPI Canvas)
npm install @blueheartsworkshop/teeth-graph
```

> Import `<package>/styles.css` once in your app entry when using any UI package.  
> UI 패키지 사용 시 앱 진입점에서 `<패키지>/styles.css`를 한 번만 불러오세요.

---

## Packages / 패키지 구성

| Package                                                                                                                 | Target / 대상          | Highlights / 주요 내용                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [`@blueheartsworkshop/teeth-graph`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/core)          | Vanilla JS / TS        | Zero-dependency numbering, range grouping/formatting, 320×80 grid, 2D anatomical layout, 5 theme presets & HiDPI Canvas |
| [`@blueheartsworkshop/teeth-graph-react`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/react)   | React 18+              | `TeethGraph`, `AnatomicalTeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` + core re-exports                          |
| [`@blueheartsworkshop/teeth-graph-vue`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/vue)       | Vue 3.5+               | `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` (`@tooth-click`) + core re-exports                                 |
| [`@blueheartsworkshop/teeth-graph-svelte`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/svelte) | Svelte 5.20+           | Runes-native `TeethGraph` + core re-exports                                                                             |
| [`@blueheartsworkshop/teeth-graph-wc`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/wc)         | Web Platform           | `<teeth-graph>` custom element (`defineTeethGraph`, `tooth-click` event) + core re-exports                              |
| [`@blueheartsworkshop/teeth-graph-3d`](https://github.com/BlueHeartsWorkShop/teeth-graph/tree/main/packages/3d)         | Three.js / React 18–19 | Interactive 3D dental arch viewer (`createTeethGraph3D`, `TeethGraph3D`) + MIT procedural 52-tooth Blender GLB          |

---

## Framework & Environment Support Matrix / 지원 환경 매트릭스

All packages are ESM only. / 모든 패키지는 ESM 전용입니다.

| Package (`@blueheartsworkshop/…`) | Framework / runtime                         | Peer deps                                                  | Rendering / 렌더링                                                              | SSR                                                                    | Styles entry   |
| --------------------------------- | ------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------- |
| `teeth-graph`                     | Any JS/TS                                   | none                                                       | SVG/Canvas/text helpers, anatomical model / SVG·Canvas·텍스트 헬퍼, 해부학 모델 | DOM-free except canvas functions / Canvas 함수 외 DOM 불필요           | `./styles.css` |
| `teeth-graph-react`               | React 18+                                   | `react >=18`, `react-dom >=18`                             | SVG, Canvas, text, anatomical SVG                                               | Server markup; canvas paints after mount / Canvas는 마운트 후          | `./styles.css` |
| `teeth-graph-vue`                 | Vue 3.5+                                    | `vue ^3.5.0`                                               | SVG, Canvas, text                                                               | Server markup; canvas paints after mount / Canvas는 마운트 후          | `./styles.css` |
| `teeth-graph-svelte`              | Svelte 5.20+                                | `svelte ^5.20.0`                                           | SVG, Canvas, text                                                               | Server build via `node` export condition / 서버 빌드 포함              | `./styles.css` |
| `teeth-graph-wc`                  | Browsers with Custom Elements               | none                                                       | SVG, Canvas, text (light DOM)                                                   | Safe to import; renders on the client / import 안전, 클라이언트 렌더링 | `./styles.css` |
| `teeth-graph-3d`                  | Browsers with WebGL 2; optional React 18/19 | `three >=0.160.0`, `react ^18.0.0 \|\| ^19.0.0` (optional) | WebGL                                                                           | Client-only scene / 장면은 클라이언트 전용                             | none / 없음    |

The `theme` prop is applied by the React and 3D components only. The repository itself requires Node 22+ for development.<br />
`theme` prop은 React와 3D 컴포넌트에서만 적용됩니다. 저장소 개발에는 Node 22+가 필요합니다.

---

## Quick Start / 빠른 시작

### Core (Numbering & Ranges / 번호 변환 및 범위 포맷팅)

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

### 2D Anatomical Odontogram (React / 2D 해부학적 오돈토그램)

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

### 3D Dental Arch (`@blueheartsworkshop/teeth-graph-3d`)

Ships a clean-room MIT-licensed procedural 52-tooth + upper/lower gingiva + articulated jaw pivot GLB (`dental-arch.glb`, generated by [`packages/3d/scripts/generate-dental-arch.py`](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/3d/scripts/generate-dental-arch.py)) with Three.js orbit/zoom/click picking, jaw opening (`jawOpen`), clinical status colors, and theme sync.

클린룸 MIT 자작 52개 치아·잇몸·턱 개폐 피벗 GLB(`dental-arch.glb`)와 Three.js 뷰어를 포함하며, FDI 선택·임상 상태 컬러·턱 개폐(`jawOpen`)·테마를 2D 차트와 실시간 동기화합니다.

```tsx
// React wrapper (@blueheartsworkshop/teeth-graph-3d/react)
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
      onToothClick={(tooth) => console.log("Clicked FDI tooth:", tooth)}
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
  onToothClick: (tooth) => console.log("Clicked FDI tooth:", tooth),
});

// Sync state later or clean up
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

### Declarative YAML Chart Spec / 선언형 YAML 차트 스펙

**1. Save `src/chart.yaml` next to your component → 2. `<AnatomicalTeethGraph spec={chartYaml} />` (zero extra dependencies, built-in YAML parser):**

```tsx
import chartYaml from "./chart.yaml?raw";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";

export function Chart() {
  return <AnatomicalTeethGraph spec={chartYaml} />;
}
```

```yaml
version: 1
name: "Patient A"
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
    label: Mesiodens
    arch: upper
    between: [11, 21]
    side: palatal
    kind: conical
    status: healthy
notes:
  16: "Occlusal caries"
```

```ts
import {
  createTeethChartFromSpec,
  parseTeethChartYaml,
  serializeTeethChartSpec,
  validateTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph/spec";

// Pass a raw YAML string directly — no external yaml/js-yaml install needed.
const spec = parseTeethChartYaml(chartYaml);
const validated = validateTeethChartSpec(chartYaml);
const state = createTeethChartFromSpec(chartYaml); // defaults filled for any adapter
const cleanSpec = serializeTeethChartSpec(state); // version: 1, clean JSON/YAML output
```

JSON Schema Draft 2020-12 for editors and CI: [`packages/core/schema/teeth-chart-spec.schema.json`](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/core/schema/teeth-chart-spec.schema.json).

---

## API & Theming / API 및 테마

### Chart Options / 차트 옵션

| Option                     | Type                            | Default              | Notes / 비고                                                                                                                                                               |
| -------------------------- | ------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `notation`                 | `"FDI" \| "UNIVERSAL"`          | `"FDI"`              | Display format only; inputs are always FDI codes. / 표시 형식 (입력은 항상 FDI 코드).                                                                                      |
| `renderer`                 | `"svg" \| "canvas"`             | `"svg"`              | Canvas charts are non-interactive. / Canvas 차트는 읽기 전용.                                                                                                              |
| `selected`, `missing`      | `readonly FdiTooth[]`           | `[]`                 | Missing teeth render as `×`. / 결손치는 `×`로 표시.                                                                                                                        |
| `width`, `height`          | `number` (CSS px)               | `160`, `40`          | Universal text auto-sizes to content. / Universal 텍스트는 내용 크기에 맞춤.                                                                                               |
| `foreground`, `background` | CSS color                       | `--tg-fg`, `--tg-bg` | Inline color overrides. / 인라인 색상 덮어쓰기.                                                                                                                            |
| `theme`                    | `ChartTheme`                    | `"default"`          | `default` plus 5 presets: `clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`. / `default` + 5종 프리셋.                                                        |
| `statuses`                 | `ToothStatusMap`                | `{}`                 | Clinical statuses (`caries`, `filled`, `crown`, `implant`, `root-canal`, `missing`, `impacted`, `pontic`, `retained-root`) for anatomical & 3D views. / 임상 상태 컬러 맵. |
| `supernumerary`            | `readonly SupernumeraryTooth[]` | none                 | Supernumerary teeth, identified by `id` rather than an FDI code. / 과잉치 (FDI 코드 대신 `id`로 식별).                                                                     |
| `ariaLabel`                | `string`                        | Auto-generated       | Web Component uses `aria-label`. / 차트 상태에서 자동 생성.                                                                                                                |

### Framework Differences / 프레임워크별 차이

| Package           | Selection Event / 선택 이벤트  | Extra Props / 추가 지원                                      |
| ----------------- | ------------------------------ | ------------------------------------------------------------ |
| **React**         | `onToothClick(tooth)`          | `className`, `style`, `FdiTeethGraph`, `UniversalTeethGraph` |
| **Vue**           | `@tooth-click`                 | `class`, `style`, `FdiTeethGraph`, `UniversalTeethGraph`     |
| **Svelte**        | `onToothClick(tooth)`          | `class`, `style` (string)                                    |
| **Web Component** | `tooth-click` (`detail.tooth`) | `interactive` attribute enables clicks                       |

### Core Utilities / 코어 함수

| Export                                                     | Description / 설명                                                                                                                                     |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `fdiToUniversal`, `universalToFdi`                         | Convert a single code or an array. / 단일 코드 또는 배열 상호 변환                                                                                     |
| `isFdiTooth`, `isUniversalTooth`, `isPrimaryTooth`         | Strict runtime & TS type guards. / 엄격한 타입 가드                                                                                                    |
| `getToothQuadrant`                                         | Returns quadrant `1`–`4` for permanent & primary teeth. / 영구치·유치 사분면 반환                                                                      |
| `groupContiguousTeeth(teeth, options)`                     | Groups adjacent teeth within each arch. / 치열별 인접 치아 그룹화                                                                                      |
| `formatToothRange(teeth, notation)`                        | Formats midline-split ranges (`#11-13,21`). / 중앙선 기준 범위 문자열 생성                                                                             |
| `describeTeethGraph(state)`                                | Accessible screen-reader summary. / 스크린 리더용 접근성 설명                                                                                          |
| `buildFdiGridCells`, `getToothAtPoint`                     | 320 × 80 coordinate layout & hit-testing. / 좌표계 배치 및 히트 테스트                                                                                 |
| `renderFdiCanvas`, `observeFdiCanvas`                      | One-shot HiDPI paint or resize observer. / HiDPI Canvas 그리기 및 리사이즈 관찰                                                                        |
| `buildAnatomicalChart(options)`                            | Generates 2D `arch` / `linear` tooth crown, detail & gum paths. / 2D 해부학적 치아·잇몸 경로 생성                                                      |
| `CHART_THEMES`, `TOOTH_STATUS_COLORS`, `getThemeClassName` | 6 theme metadata entries (`default` + 5 presets), status color palette & theme class helper. / 6종 테마 메타(`default` 포함), 상태 팔레트, 클래스 헬퍼 |
| `DENTAL_ARCHES`, `FDI_TO_UNIVERSAL`, `UNIVERSAL_TO_FDI`    | Static anatomical lookup tables. / 정적 번호표 상수                                                                                                    |

### Theming & Built-in Presets / 테마 프리셋 및 커스터마이징

Pass `theme` (`"clinical" | "radiology" | "pediatric" | "high-contrast" | "paper"`) to React `TeethGraph`, `AnatomicalTeethGraph`, or `TeethGraph3D`. In any adapter, apply `getThemeClassName(theme)` (`tg--theme-<name>`) directly:

| Theme / 테마    | Palette / 스타일  | Best for / 추천 용도                                       |
| --------------- | ----------------- | ---------------------------------------------------------- |
| `clinical`      | Cool medical blue | Clean daytime EMR & charting / 주간 치과 EMR·차팅          |
| `radiology`     | Dark PACS slate   | X-ray / CBCT darkroom viewing / 방사선·다크룸 환경         |
| `pediatric`     | Warm pastel       | Friendly primary/mixed dentition / 소아·혼합치열 환자 설명 |
| `high-contrast` | Pure black/yellow | Maximum WCAG visual contrast / 고대비 접근성 환경          |
| `paper`         | Warm print ink    | Printouts & PDF clinical reports / 인쇄·PDF 리포트         |

You can also override CSS custom properties directly on `.tg` (or add `tg--light` / `tg--dark` to force a color scheme):

```css
.tg.dental-chart {
  --tg-fg: #16324f;
  --tg-bg: #f2f7fb;
  --tg-missing: #b91c1c;
  --tg-primary: #0e7490;
}
```

Available tokens: `--tg-fg`, `--tg-bg`, `--tg-axis`, `--tg-missing`, `--tg-primary`, `--tg-hover-bg`, `--tg-focus-ring`, `--tg-font-family`, `--tg-tooth-fill`, `--tg-tooth-stroke`, `--tg-gum-stroke`, `--tg-selected-fill`, `--tg-selected-stroke`, `--tg-status-caries`, `--tg-status-filled`, `--tg-status-crown`, `--tg-status-implant`, `--tg-status-root-canal`, `--tg-status-impacted`, `--tg-status-pontic`, `--tg-status-retained-root`. See [core CSS custom properties](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/core/README.md#css-custom-properties) for defaults and theme classes.

---

## Quality & Development / 품질 검증 및 개발

Requires **Node 22+** and **pnpm**.

```sh
pnpm install
pnpm exec playwright install chromium

pnpm dev                  # Interactive demo app / 인터랙티브 데모 앱
pnpm dev:site             # Documentation site / 문서 사이트
pnpm build:site           # Build documentation site / 문서 사이트 빌드
pnpm dev:demo-vue         # Vue demo
pnpm dev:demo-svelte      # Svelte demo
pnpm dev:demo-wc          # Web Component demo
pnpm storybook            # Storybook 11 on port 6006
pnpm lint                 # Biome lint & format check
pnpm typecheck            # Strict TypeScript check across all workspaces
pnpm test:coverage        # 123 tests: unit + Playwright browser + axe-core a11y + 3D (99.4% lines)
pnpm test:mutation:core   # Stryker mutation testing on core (86.5%)
pnpm build                # Build all 6 ESM packages
pnpm check:packages       # publint + are-the-types-wrong + tarball verification (6 packages)
pnpm check:release        # Version & changelog consistency check
```

## Documentation Index / 문서 색인

| Document / 문서             | English                                                                                                       | 한국어                                                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| API                         | [api.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.md)                             | [api.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.ko.md)                             |
| Frameworks / 프레임워크     | [frameworks.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.md)               | [frameworks.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.ko.md)               |
| Theming / 테마              | [theming.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.md)                     | [theming.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.ko.md)                     |
| Clinical charting / 차팅    | [clinical-charting.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.md) | [clinical-charting.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.ko.md) |
| 3D                          | [3d.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.md)                               | [3d.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.ko.md)                               |
| Architecture / 아키텍처     | [ARCHITECTURE.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.md)           | [ARCHITECTURE.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.ko.md)           |
| Accessibility / 접근성      | [ACCESSIBILITY.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.md)         | [ACCESSIBILITY.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.ko.md)         |
| Troubleshooting / 장애 대응 | [TROUBLESHOOTING.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.md)     | [TROUBLESHOOTING.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.ko.md)     |
| Releasing / 릴리스          | [releasing.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/releasing.md)                 | [releasing.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/releasing.ko.md)                 |
| Contributing / 기여         | [CONTRIBUTING.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/CONTRIBUTING.md)                | —                                                                                                                   |
| Security / 보안             | [SECURITY.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/SECURITY.md)                        | —                                                                                                                   |
| Changelog / 변경 이력       | [CHANGELOG.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/CHANGELOG.md)                      | [CHANGELOG.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/CHANGELOG.ko.md)                      |
| Core                        | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/core/README.md)              | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/core/README.ko.md)              |
| React                       | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/react/README.md)             | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/react/README.ko.md)             |
| Vue                         | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/vue/README.md)               | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/vue/README.ko.md)               |
| Svelte                      | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/svelte/README.md)            | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/svelte/README.ko.md)            |
| Web Component               | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/wc/README.md)                | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/wc/README.ko.md)                |
| 3D                          | [README.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/3d/README.md)                | [README.ko.md](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/3d/README.ko.md)                |

---

## Engineering Note

Read the full architecture deep dive and design trade-offs on the engineering blog:

- [Interactive SVG Dental Chart: FDI/Universal Notation & Multi-Framework Core](https://blueheartsworkshop.github.io/notes/teeth-graph-dental-chart.html)

## License

[MIT](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/LICENSE) © BlueHeartsWorkShop
