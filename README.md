<div align="center">

# 🦷 teeth-graph

**Zero-dependency dental chart & tooth numbering library for JavaScript — React, Vue, Svelte & Web Components.**  
**React · Vue · Svelte · Web Component를 모두 지원하는 의존성 제로 치아 차트 & 치아 번호(FDI · Universal) 라이브러리.**

[![CI](https://img.shields.io/github/actions/workflow/status/BlueHeartsWorkShop/teeth-graph/ci.yml?branch=main&label=CI&style=flat-square)](https://github.com/BlueHeartsWorkShop/teeth-graph/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@blueheartsworkshop/teeth-graph?style=flat-square&color=0f766e&label=npm)](https://www.npmjs.com/package/@blueheartsworkshop/teeth-graph)
[![License: MIT](https://img.shields.io/badge/license-MIT-2563eb?style=flat-square)](./LICENSE)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zero Runtime Deps](https://img.shields.io/badge/runtime%20deps-0-0d9488?style=flat-square)](#packages--%ED%8C%A8%ED%82%A4%EC%A7%80-%EA%B5%AC%EC%84%B1)
[![Coverage](https://img.shields.io/badge/coverage-99.4%25-16a34a?style=flat-square)](#quality--development--%ED%92%88%EC%A7%88-%EA%B2%80%EC%A6%9D-%EB%B0%8F-%EA%B0%9C%EB%B0%9C)
[![Mutation Score](https://img.shields.io/badge/mutation-86.5%25-7c3aed?style=flat-square)](#quality--development--%ED%92%88%EC%A7%88-%EA%B2%80%EC%A6%9D-%EB%B0%8F-%EA%B0%9C%EB%B0%9C)

[Live Demo](https://blueheartsworkshop.github.io/teeth-graph/demo/) ·
[Storybook](https://blueheartsworkshop.github.io/teeth-graph/) ·
[한국어 전문 (README.ko.md)](./README.ko.md) ·
[Changelog](./CHANGELOG.md)

<br />

<img src="./docs/media/demo.gif" alt="teeth-graph interactive dental chart demo" width="880" />

<sub>Interactive dental chart editing: presets, tooth selection, missing-tooth marking (×), mixed dentition, HiDPI Canvas & Universal range sync, and dark mode.<br />인터랙티브 치아 차트 시연: 프리셋, 치아 선택, 결손치(×) 마킹, 혼합치열, HiDPI Canvas·Universal 범위 실시간 동기화 및 다크 모드.</sub>

</div>

---

## Why `teeth-graph`? / 왜 `teeth-graph`인가요?

Building dental charts for EMRs, charting tools, and patient portals always runs into the same edge cases: FDI vs. Universal conversions, mixed permanent + primary dentitions, midline-aware range formatting, HiDPI canvas crispness, and keyboard accessibility. **`teeth-graph` solves all of them in a single zero-dependency core with native adapters for every major UI framework.**

치과 EMR·차팅 도구·환자 포털에서 치아 차트를 직접 구현할 때마다 반복되는 까다로운 문제들(FDI ↔ Universal 변환, 영구치+유치 혼합치열, 중앙선 기준 범위 포맷팅, HiDPI 캔버스 선명도, 키보드 접근성)을 **런타임 의존성 0개의 코어와 4대 프레임워크 네이티브 어댑터**로 한 번에 해결합니다.

| Feature / 기능                                               | What you get / 제공 내용                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **52-Tooth Numbering** / **52개 치아 번호 변환**             | Lossless ISO 3950 (FDI) ↔ ADA Universal conversion for all 32 permanent & 20 primary teeth with strict TypeScript type guards.<br />영구치 32개 + 유치 20개(총 52개) ISO 3950(FDI) ↔ ADA Universal 무손실 변환 및 엄격한 TypeScript 타입 가드.                               |
| **Mixed Dentition & Missing (`×`)** / **혼합치열 및 결손치** | 4 anatomical arches (upper/lower × permanent/primary), primary-tooth styling, missing-tooth `×` markers, and midline-split range formatting (`#11-13,21` / `#6-8,9`).<br />상·하악 영구치/유치 4개 치열, 유치 전용 컬러 구분, 결손치 `×` 표시, 중앙선 기준 자동 범위 포맷팅. |
| **3 Renderers** / **3종 렌더러**                             | Interactive **SVG** (pointer + `Enter`/`Space` keyboard), crisp **HiDPI Canvas** (auto-redraw via `ResizeObserver`), and compact **Universal text**.<br />클릭·키보드 인터랙티브 **SVG**, `ResizeObserver` 대응 **HiDPI Canvas**, 컴팩트한 **Universal 범위 텍스트**.        |
| **Multi-Framework** / **멀티 프레임워크**                    | First-class packages for **Core (vanilla JS/TS)**, **React 18+**, **Vue 3.5+**, **Svelte 5.20+**, and **Web Component (`<teeth-graph>`)** — all ESM-only & tree-shakeable.<br />Core, React, Vue, Svelte, Web Component 공식 패키지 제공 (ESM 전용, 트리 셰이킹 지원).       |
| **Theming & Dark Mode** / **테마 및 다크 모드**              | Instant styling via CSS custom properties (`--tg-*`) with automatic system dark mode or forced `tg--light` / `tg--dark`.<br />CSS 변수(`--tg-*`) 기반 커스터마이징과 자동/강제 라이트·다크 모드 지원.                                                                        |
| **Production-Grade QA** / **프로덕션급 품질 검증**           | **99.4%** line coverage, **86.5%** Stryker mutation score, Playwright + `axe-core` WCAG accessibility tests, `publint` & `attw` verified.<br />라인 커버리지 99.4%, Stryker 뮤테이션 86.5%, Playwright + `axe-core` 접근성 검증, `publint`·`attw` 통과.                      |

---

## Screenshots / 스크린샷

|                        Light Mode (라이트 모드)                        |                        Dark Mode (다크 모드)                         |
| :--------------------------------------------------------------------: | :------------------------------------------------------------------: |
| <img src="./docs/media/demo-light.png" alt="teeth-graph Light Mode" /> | <img src="./docs/media/demo-dark.png" alt="teeth-graph Dark Mode" /> |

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

# Core only (framework-free numbering, ranges, grid & HiDPI Canvas)
npm install @blueheartsworkshop/teeth-graph
```

> Import `<package>/styles.css` once in your app entry when using any UI package.  
> UI 패키지 사용 시 앱 진입점에서 `<패키지>/styles.css`를 한 번만 불러오세요.

---

## Packages / 패키지 구성

| Package                                                       | Target / 대상   | Highlights / 주요 내용                                                                             |
| ------------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------- |
| [`@blueheartsworkshop/teeth-graph`](./packages/core)          | Vanilla JS / TS | Zero-dependency numbering, range grouping/formatting, 320×80 grid geometry & HiDPI Canvas renderer |
| [`@blueheartsworkshop/teeth-graph-react`](./packages/react)   | React 18+       | `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` + core re-exports                             |
| [`@blueheartsworkshop/teeth-graph-vue`](./packages/vue)       | Vue 3.5+        | `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` (`@tooth-click`) + core re-exports            |
| [`@blueheartsworkshop/teeth-graph-svelte`](./packages/svelte) | Svelte 5.20+    | Runes-native `TeethGraph` + core re-exports                                                        |
| [`@blueheartsworkshop/teeth-graph-wc`](./packages/wc)         | Web Platform    | `<teeth-graph>` custom element (`defineTeethGraph`, `tooth-click` event) + core re-exports         |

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
import { TeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";
import type { FdiTooth } from "@blueheartsworkshop/teeth-graph";
import { useState } from "react";

export function DentalChart() {
  const [selected, setSelected] = useState<FdiTooth[]>([11, 21]);
  const toggle = (tooth: FdiTooth) =>
    setSelected((teeth) => (teeth.includes(tooth) ? teeth.filter((t) => t !== tooth) : [...teeth, tooth]));

  return <TeethGraph selected={selected} missing={[48]} onToothClick={toggle} />;
}
```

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

---

## API & Theming / API 및 테마

### Chart Options / 차트 옵션

| Option                     | Type                   | Default              | Notes / 비고                                                                          |
| -------------------------- | ---------------------- | -------------------- | ------------------------------------------------------------------------------------- |
| `notation`                 | `"FDI" \| "UNIVERSAL"` | `"FDI"`              | Display format only; inputs are always FDI codes. / 표시 형식 (입력은 항상 FDI 코드). |
| `renderer`                 | `"svg" \| "canvas"`    | `"svg"`              | Canvas charts are non-interactive. / Canvas 차트는 읽기 전용.                         |
| `selected`, `missing`      | `readonly FdiTooth[]`  | `[]`                 | Missing teeth render as `×`. / 결손치는 `×`로 표시.                                   |
| `width`, `height`          | `number` (CSS px)      | `160`, `40`          | Universal text auto-sizes to content. / Universal 텍스트는 내용 크기에 맞춤.          |
| `foreground`, `background` | CSS color              | `--tg-fg`, `--tg-bg` | Inline color overrides. / 인라인 색상 덮어쓰기.                                       |
| `ariaLabel`                | `string`               | Auto-generated       | Web Component uses `aria-label`. / 차트 상태에서 자동 생성.                           |

### Framework Differences / 프레임워크별 차이

| Package           | Selection Event / 선택 이벤트  | Extra Props / 추가 지원                                      |
| ----------------- | ------------------------------ | ------------------------------------------------------------ |
| **React**         | `onToothClick(tooth)`          | `className`, `style`, `FdiTeethGraph`, `UniversalTeethGraph` |
| **Vue**           | `@tooth-click`                 | `class`, `style`, `FdiTeethGraph`, `UniversalTeethGraph`     |
| **Svelte**        | `onToothClick(tooth)`          | `class`, `style` (string)                                    |
| **Web Component** | `tooth-click` (`detail.tooth`) | `interactive` attribute enables clicks                       |

### Core Utilities / 코어 함수

| Export                                                  | Description / 설명                                                                |
| ------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `fdiToUniversal`, `universalToFdi`                      | Convert a single code or an array. / 단일 코드 또는 배열 상호 변환                |
| `isFdiTooth`, `isUniversalTooth`, `isPrimaryTooth`      | Strict runtime & TS type guards. / 엄격한 타입 가드                               |
| `getToothQuadrant`                                      | Returns quadrant `1`–`4` for permanent & primary teeth. / 영구치·유치 사분면 반환 |
| `groupContiguousTeeth(teeth, options)`                  | Groups adjacent teeth within each arch. / 치열별 인접 치아 그룹화                 |
| `formatToothRange(teeth, notation)`                     | Formats midline-split ranges (`#11-13,21`). / 중앙선 기준 범위 문자열 생성        |
| `describeTeethGraph(state)`                             | Accessible screen-reader summary. / 스크린 리더용 접근성 설명                     |
| `buildFdiGridCells`, `getToothAtPoint`                  | 320 × 80 coordinate layout & hit-testing. / 좌표계 배치 및 히트 테스트            |
| `renderFdiCanvas`, `observeFdiCanvas`                   | One-shot HiDPI paint or resize observer. / HiDPI Canvas 그리기 및 리사이즈 관찰   |
| `DENTAL_ARCHES`, `FDI_TO_UNIVERSAL`, `UNIVERSAL_TO_FDI` | Static anatomical lookup tables. / 정적 번호표 상수                               |

### Theming / 테마 커스터마이징

Override CSS custom properties directly on `.tg` (add `tg--light` or `tg--dark` to force a color scheme):

```css
.tg.dental-chart {
  --tg-fg: #16324f;
  --tg-bg: #f2f7fb;
  --tg-missing: #b91c1c;
  --tg-primary: #0e7490;
}
```

Available tokens: `--tg-fg`, `--tg-bg`, `--tg-axis`, `--tg-missing`, `--tg-primary`, `--tg-hover-bg`, `--tg-focus-ring`, `--tg-font-family`.

---

## Quality & Development / 품질 검증 및 개발

Requires **Node 22+** and **pnpm**.

```sh
pnpm install
pnpm exec playwright install chromium

pnpm dev                  # Interactive demo app / 인터랙티브 데모 앱
pnpm storybook            # Storybook 11 on port 6006
pnpm lint                 # Biome lint & format check
pnpm typecheck            # Strict TypeScript check across all workspaces
pnpm test:coverage        # 88 unit + Playwright browser + axe-core a11y tests (99.4% lines)
pnpm test:mutation:core   # Stryker mutation testing on core (86.5%)
pnpm build                # Build all 5 ESM packages
pnpm check:packages       # publint + are-the-types-wrong + tarball verification
pnpm check:release        # Version & changelog consistency check
```

## License

[MIT](./LICENSE) © BlueHeartsWorkShop
