# teeth-graph

[English](./README.md)

JavaScript용 치아 차트와 치아 번호 라이브러리입니다. React, Vue, Svelte, Web Component를 지원합니다.

[Storybook](https://blueheartsworkshop.github.io/teeth-graph/) · [데모](https://blueheartsworkshop.github.io/teeth-graph/demo/) ·
[변경 이력](./CHANGELOG.ko.md)

## 패키지

| 패키지                                                        | 내용                                         |
| ------------------------------------------------------------- | -------------------------------------------- |
| [`@blueheartsworkshop/teeth-graph`](./packages/core)          | 프레임워크 없는 번호 변환·범위·그리드·Canvas |
| [`@blueheartsworkshop/teeth-graph-react`](./packages/react)   | React 18 이상 컴포넌트                       |
| [`@blueheartsworkshop/teeth-graph-vue`](./packages/vue)       | Vue 3.5 이상 컴포넌트                        |
| [`@blueheartsworkshop/teeth-graph-svelte`](./packages/svelte) | Svelte 5.20 이상 컴포넌트                    |
| [`@blueheartsworkshop/teeth-graph-wc`](./packages/wc)         | `<teeth-graph>` 커스텀 엘리먼트              |

UI 패키지 네 개는 코어 패키지에 의존하며 코어를 다시 내보냅니다. 모든 패키지는 ESM 전용입니다.

## 기능

- 치아 52개(영구치 32개, 유치 20개)의 ISO 3950(FDI)·ADA Universal 번호 상호 변환.
- 해부학적 치열 4개: 상·하악의 영구치와 유치.
- SVG 또는 HiDPI Canvas로 그리는 16 × 2 칸 차트, Universal 범위 텍스트.
- SVG 차트의 선택적 치아 선택(포인터, Enter·Space 키).
- 다크 모드와 CSS 사용자 정의 속성 테마.
- 차트 상태로 생성하는 접근성 이름. 컴포넌트 테스트에서 axe-core 자동 검사를 수행합니다.

## 설치

```sh
pnpm add @blueheartsworkshop/teeth-graph         # 코어만
pnpm add @blueheartsworkshop/teeth-graph-react   # React
pnpm add @blueheartsworkshop/teeth-graph-vue     # Vue
pnpm add @blueheartsworkshop/teeth-graph-svelte  # Svelte
pnpm add @blueheartsworkshop/teeth-graph-wc      # Web Component
```

사용하는 UI 패키지의 스타일시트(`<패키지>/styles.css`)를 함께 가져오세요.

## 빠른 시작

### Core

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

export function Chart() {
  const [selected, setSelected] = useState<FdiTooth[]>([11, 21]);
  const toggle = (tooth: FdiTooth) =>
    setSelected((teeth) => (teeth.includes(tooth) ? teeth.filter((other) => other !== tooth) : [...teeth, tooth]));

  return <TeethGraph selected={selected} missing={[48]} onToothClick={toggle} />;
}
```

### Vue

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

### Svelte

```svelte
<script lang="ts">
  import { TeethGraph } from "@blueheartsworkshop/teeth-graph-svelte";
  import "@blueheartsworkshop/teeth-graph-svelte/styles.css";
</script>

<TeethGraph selected={[11, 21]} missing={[48]} onToothClick={(tooth) => console.log(tooth)} />
```

### Web Component

```ts
import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
import "@blueheartsworkshop/teeth-graph-wc/styles.css";

defineTeethGraph();
document.addEventListener("tooth-click", (event) => console.log((event as CustomEvent).detail.tooth));
```

```html
<teeth-graph selected="11,21" missing="48" interactive></teeth-graph>
```

## API

### 차트 옵션

React·Svelte·Vue의 props이자 Web Component의 속성입니다.

| 옵션                       | 타입                   | 기본값               | 비고                                   |
| -------------------------- | ---------------------- | -------------------- | -------------------------------------- |
| `notation`                 | `"FDI" \| "UNIVERSAL"` | `"FDI"`              | 표시 방식. 입력은 항상 FDI 코드입니다. |
| `renderer`                 | `"svg" \| "canvas"`    | `"svg"`              | Canvas 차트는 클릭할 수 없습니다.      |
| `selected`, `missing`      | `readonly FdiTooth[]`  | `[]`                 | 결손치는 `×`로 그립니다.               |
| `width`, `height`          | `number`(CSS 픽셀)     | `160`, `40`          | Universal 텍스트는 내용 크기입니다.    |
| `foreground`, `background` | CSS 색상               | `--tg-fg`, `--tg-bg` |                                        |
| `ariaLabel`                | `string`               | 차트 상태로 생성     | Web Component는 `aria-label`을 씁니다. |

Universal 차트는 클릭 가능한 SVG 차트가 아니면 `#6-8,9` 같은 범위 텍스트로 표시합니다.

### 프레임워크별 차이

| 패키지        | 선택 이벤트                   | 추가 지원                   |
| ------------- | ----------------------------- | --------------------------- |
| React         | `onToothClick(tooth)`         | `className`, `style`        |
| Vue           | `@tooth-click`                | `class`, `style` 속성       |
| Svelte        | `onToothClick(tooth)`         | `class`, `style`(문자열)    |
| Web Component | `tooth-click`, `detail.tooth` | `interactive`로 클릭 활성화 |

React와 Vue는 표기를 고정한 `FdiTeethGraph`, `UniversalTeethGraph`도 내보냅니다.

### 코어 함수

| Export                                                  | 설명                                    |
| ------------------------------------------------------- | --------------------------------------- |
| `fdiToUniversal`, `universalToFdi`                      | 코드 하나 또는 배열을 변환합니다.       |
| `isFdiTooth`, `isUniversalTooth`, `isPrimaryTooth`      | 타입 가드.                              |
| `getToothQuadrant`                                      | 영구치·유치의 사분면 `1`–`4`.           |
| `groupContiguousTeeth(teeth, options)`                  | 각 치열에서 인접한 치아를 묶습니다.     |
| `formatToothRange(teeth, notation)`                     | 중앙선에서 나눈 범위 문자열.            |
| `describeTeethGraph(state)`                             | 영어 접근성 설명.                       |
| `buildFdiGridCells`, `getToothAtPoint`                  | 320 × 80 좌표계의 배치.                 |
| `renderFdiCanvas`, `observeFdiCanvas`                   | 한 번 그리기, 크기 변경 시 다시 그리기. |
| `DENTAL_ARCHES`, `FDI_TO_UNIVERSAL`, `UNIVERSAL_TO_FDI` | 번호표.                                 |

### 테마

스타일시트가 `.tg`에 속성을 정의하므로, 차트 요소 자체와 일치하는 선택자에서 덮어쓰세요.

```css
.tg.dental-chart {
  --tg-fg: #16324f;
  --tg-bg: #f2f7fb;
}
```

사용 가능한 속성: `--tg-fg`, `--tg-bg`, `--tg-axis`, `--tg-missing`, `--tg-primary`, `--tg-hover-bg`,
`--tg-focus-ring`, `--tg-font-family`. 색 구성표를 강제하려면 `tg--light` 또는 `tg--dark`를 추가하세요. Canvas
차트는 모든 표시에 전경색 하나를 쓰며, 그리는 시점에 그 색을 읽습니다.

## 개발

Node 22 이상과 pnpm이 필요합니다.

```sh
pnpm install
pnpm exec playwright install chromium

pnpm dev                  # 데모 앱
pnpm storybook            # Storybook(6006 포트)
pnpm lint                 # Biome
pnpm typecheck
pnpm test:coverage        # 단위·브라우저 테스트
pnpm test:mutation:core   # Stryker
pnpm build
pnpm check:packages       # publint, are-the-types-wrong, tarball 내용 검사(빌드 후)
pnpm check:release        # 버전과 변경 이력
```

## 라이선스

[MIT](./LICENSE)
