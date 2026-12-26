<div align="center">

# 🦷 teeth-graph

**React · Vue · Svelte · Web Component를 모두 지원하는 의존성 제로(Zero-dependency) 치아 차트 & 치아 번호(FDI · Universal) 라이브러리.**

[![CI](https://img.shields.io/github/actions/workflow/status/BlueHeartsWorkShop/teeth-graph/ci.yml?branch=main&label=CI&style=flat-square)](https://github.com/BlueHeartsWorkShop/teeth-graph/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@blueheartsworkshop/teeth-graph?style=flat-square&color=0f766e&label=npm)](https://www.npmjs.com/package/@blueheartsworkshop/teeth-graph)
[![License: MIT](https://img.shields.io/badge/license-MIT-2563eb?style=flat-square)](./LICENSE)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zero Runtime Deps](https://img.shields.io/badge/runtime%20deps-0-0d9488?style=flat-square)](#%ED%8C%A8%ED%82%A4%EC%A7%80-%EA%B5%AC%EC%84%B1)
[![Coverage](https://img.shields.io/badge/coverage-99.4%25-16a34a?style=flat-square)](#%ED%92%88%EC%A7%88-%EA%B2%80%EC%A6%9D-%EB%B0%8F-%EA%B0%9C%EB%B0%9C)
[![Mutation Score](https://img.shields.io/badge/mutation-86.5%25-7c3aed?style=flat-square)](#%ED%92%88%EC%A7%88-%EA%B2%80%EC%A6%9D-%EB%B0%8F-%EA%B0%9C%EB%B0%9C)

[라이브 데모](https://blueheartsworkshop.github.io/teeth-graph/demo/) ·
[Storybook](https://blueheartsworkshop.github.io/teeth-graph/) ·
[English / 한영 병기 (README.md)](./README.md) ·
[변경 이력](./CHANGELOG.ko.md)

<br />

<img src="./docs/media/demo.gif" alt="teeth-graph 인터랙티브 치아 차트 시연" width="880" />

<sub>인터랙티브 치아 차트 시연: 프리셋 적용, 치아 개별 선택, 결손치(×) 마킹, 혼합치열, HiDPI Canvas·Universal 범위 실시간 동기화 및 다크 모드 전환.</sub>

</div>

---

## 왜 `teeth-graph`인가요?

치과 EMR·차팅 UI·환자 포털을 만들다 보면 매번 같은 난관에 부딪힙니다. FDI와 ADA Universal 번호 변환, 영구치와 유치가 섞인 혼합치열, 중앙선(midline)에서 끊어지는 범위 표기, 고해상도(HiDPI) 캔버스 출력, 그리고 키보드 접근성까지 — **`teeth-graph`는 이 모든 요구사항을 런타임 의존성 0개의 코어와 4대 프레임워크 공식 어댑터로 한 번에 해결합니다.**

| 항목                       | 제공 기능                                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **52개 치아 번호 변환**    | 영구치 32개 + 유치 20개 전체의 ISO 3950(FDI) ↔ ADA Universal 무손실 변환 및 엄격한 TypeScript 타입 가드.                           |
| **혼합치열 & 결손치(`×`)** | 상·하악 영구치/유치 4개 해부학적 치열, 유치 전용 컬러 구분, 결손치 `×` 표시, 중앙선 기준 범위 포맷팅(`#11-13,21` / `#6-8,9`).      |
| **3종 렌더러**             | 클릭·키보드(`Enter`/`Space`) 인터랙티브 **SVG**, `ResizeObserver` 대응 **HiDPI Canvas**, 컴팩트한 **Universal 범위 텍스트**.       |
| **멀티 프레임워크**        | **Core (Vanilla JS/TS)**, **React 18+**, **Vue 3.5+**, **Svelte 5.20+**, **Web Component (`<teeth-graph>`)** 공식 지원 (ESM 전용). |
| **테마 & 다크 모드**       | CSS 사용자 정의 속성(`--tg-*`) 기반 커스터마이징과 자동 시스템 다크 모드 또는 `tg--light` / `tg--dark` 강제 전환.                  |
| **프로덕션급 품질 검증**   | 라인 커버리지 **99.4%**, Stryker 뮤테이션 **86.5%**, Playwright + `axe-core` WCAG 접근성 자동 검사, `publint`·`attw` 통과.         |

---

## 스크린샷

|                        라이트 모드 (Light Mode)                         |                        다크 모드 (Dark Mode)                         |
| :---------------------------------------------------------------------: | :------------------------------------------------------------------: |
| <img src="./docs/media/demo-light.png" alt="teeth-graph 라이트 모드" /> | <img src="./docs/media/demo-dark.png" alt="teeth-graph 다크 모드" /> |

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

# 코어만 사용 (프레임워크 없는 번호 변환·범위·그리드·HiDPI Canvas)
pnpm add @blueheartsworkshop/teeth-graph
```

> UI 패키지를 사용할 때는 앱 진입점에서 `<패키지>/styles.css`를 한 번만 가져오세요.

---

## 패키지 구성

| 패키지                                                        | 대상            | 주요 내용                                                                                      |
| ------------------------------------------------------------- | --------------- | ---------------------------------------------------------------------------------------------- |
| [`@blueheartsworkshop/teeth-graph`](./packages/core)          | Vanilla JS / TS | 의존성 제로 번호 변환, 연속 치아 그룹화·범위 포맷팅, 320×80 그리드 좌표 및 HiDPI Canvas 렌더러 |
| [`@blueheartsworkshop/teeth-graph-react`](./packages/react)   | React 18+       | `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` + 코어 재내보내기                         |
| [`@blueheartsworkshop/teeth-graph-vue`](./packages/vue)       | Vue 3.5+        | `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` (`@tooth-click`) + 코어 재내보내기        |
| [`@blueheartsworkshop/teeth-graph-svelte`](./packages/svelte) | Svelte 5.20+    | Runes 네이티브 `TeethGraph` + 코어 재내보내기                                                  |
| [`@blueheartsworkshop/teeth-graph-wc`](./packages/wc)         | Web Platform    | `<teeth-graph>` 커스텀 엘리먼트 (`defineTeethGraph`, `tooth-click` 이벤트) + 코어 재내보내기   |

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

## API 및 테마

### 차트 옵션

| 옵션                       | 타입                   | 기본값                | 비고                                            |
| -------------------------- | ---------------------- | --------------------- | ----------------------------------------------- |
| `notation`                 | `"FDI" \| "UNIVERSAL"` | `"FDI"`               | 표시 방식 전용. 입력은 항상 FDI 코드입니다.     |
| `renderer`                 | `"svg" \| "canvas"`    | `"svg"`               | Canvas 차트는 클릭할 수 없는 읽기 전용입니다.   |
| `selected`, `missing`      | `readonly FdiTooth[]`  | `[]`                  | 결손치는 `×`로 표시합니다.                      |
| `width`, `height`          | `number` (CSS 픽셀)    | `160`, `40`           | Universal 텍스트는 내용 크기에 맞춰집니다.      |
| `foreground`, `background` | CSS 색상               | `--tg-fg`, `--tg-bg`  | 인라인 색상 덮어쓰기.                           |
| `ariaLabel`                | `string`               | 차트 상태로 자동 생성 | Web Component는 `aria-label` 속성을 사용합니다. |

### 프레임워크별 차이

| 패키지            | 선택 이벤트                    | 추가 지원                                                    |
| ----------------- | ------------------------------ | ------------------------------------------------------------ |
| **React**         | `onToothClick(tooth)`          | `className`, `style`, `FdiTeethGraph`, `UniversalTeethGraph` |
| **Vue**           | `@tooth-click`                 | `class`, `style`, `FdiTeethGraph`, `UniversalTeethGraph`     |
| **Svelte**        | `onToothClick(tooth)`          | `class`, `style` (문자열)                                    |
| **Web Component** | `tooth-click` (`detail.tooth`) | `interactive` 속성으로 클릭 활성화                           |

### 코어 함수

| Export                                                  | 설명                                                    |
| ------------------------------------------------------- | ------------------------------------------------------- |
| `fdiToUniversal`, `universalToFdi`                      | 코드 하나 또는 배열을 상호 변환합니다.                  |
| `isFdiTooth`, `isUniversalTooth`, `isPrimaryTooth`      | 런타임·TypeScript 타입 가드.                            |
| `getToothQuadrant`                                      | 영구치·유치의 사분면(`1`–`4`)을 반환합니다.             |
| `groupContiguousTeeth(teeth, options)`                  | 각 치열에서 인접한 치아를 연속 그룹으로 묶습니다.       |
| `formatToothRange(teeth, notation)`                     | 중앙선에서 나눈 범위 문자열(`#11-13,21`)을 생성합니다.  |
| `describeTeethGraph(state)`                             | 스크린 리더용 영어 접근성 설명을 생성합니다.            |
| `buildFdiGridCells`, `getToothAtPoint`                  | 320 × 80 좌표계 배치 및 히트 테스트.                    |
| `renderFdiCanvas`, `observeFdiCanvas`                   | HiDPI Canvas 1회 그리기 또는 리사이즈 자동 다시 그리기. |
| `DENTAL_ARCHES`, `FDI_TO_UNIVERSAL`, `UNIVERSAL_TO_FDI` | 정적 번호표 상수.                                       |

### 테마 커스터마이징

스타일시트가 `.tg`에 CSS 변수를 정의하므로 차트 요소 선택자에서 덮어쓰면 즉시 반영됩니다(`tg--light` / `tg--dark` 클래스로 색 구성표 강제 가능):

```css
.tg.dental-chart {
  --tg-fg: #16324f;
  --tg-bg: #f2f7fb;
  --tg-missing: #b91c1c;
  --tg-primary: #0e7490;
}
```

사용 가능한 토큰: `--tg-fg`, `--tg-bg`, `--tg-axis`, `--tg-missing`, `--tg-primary`, `--tg-hover-bg`, `--tg-focus-ring`, `--tg-font-family`.

---

## 품질 검증 및 개발

**Node 22+** 및 **pnpm**이 필요합니다.

```sh
pnpm install
pnpm exec playwright install chromium

pnpm dev                  # 인터랙티브 데모 앱
pnpm storybook            # Storybook 11 (6006 포트)
pnpm lint                 # Biome 린트·포맷 검사
pnpm typecheck            # 전 워크스페이스 TypeScript 검사
pnpm test:coverage        # 단위 + Playwright 브라우저 + axe-core 접근성 테스트 (88 tests, 99.4%)
pnpm test:mutation:core   # Stryker 뮤테이션 테스트 (86.5%)
pnpm build                # 5개 ESM 패키지 빌드
pnpm check:packages       # publint + are-the-types-wrong + tarball 검증
pnpm check:release        # 버전 및 변경 이력 일관성 검증
```

## 라이선스

[MIT](./LICENSE) © BlueHeartsWorkShop
