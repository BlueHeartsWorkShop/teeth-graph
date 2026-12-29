[English](./frameworks.md)

# 프레임워크 통합

## 통합 매트릭스

|                            | React                  | Vue 3    | Svelte 5     | Web Component                      | Vanilla Core                  | 3D                                         |
| -------------------------- | ---------------------- | -------- | ------------ | ---------------------------------- | ----------------------------- | ------------------------------------------ |
| 패키지 접미사              | `-react`               | `-vue`   | `-svelte`    | `-wc`                              | (없음)                        | `-3d`                                      |
| 피어                       | React ≥18              | Vue ^3.5 | Svelte ^5.20 | 없음                               | 없음                          | three ≥0.160                               |
| 격자 SVG / Canvas / 텍스트 | 지원                   | 지원     | 지원         | 지원                               | 직접 구성 / `renderFdiCanvas` | 미지원                                     |
| 해부학적 차트              | `AnatomicalTeethGraph` | 모델만   | 모델만       | 모델만                             | `buildAnatomicalChart`        | 3D 치열궁                                  |
| 상태·치열                  | 해부학 차트            | 모델만   | 모델만       | 모델만                             | 지원                          | 지원                                       |
| 테마                       | `theme` prop           | 클래스   | 클래스       | CSS 재정의                         | 클래스                        | `theme` 옵션                               |
| SSR                        | 지원                   | 지원     | 지원         | import 안전, 클라이언트에서 렌더링 | 모델·요약                     | 클라이언트 전용(React 래퍼는 `div` 렌더링) |

"모델만"은 패키지가 재노출하는 `buildAnatomicalChart`를 호출해 직접 템플릿에서 경로를 그린다는 뜻입니다.

## React

```sh
pnpm add @blueheartsworkshop/teeth-graph-react react react-dom
```

```tsx
"use client"; // Next.js App Router

import { AnatomicalTeethGraph, type FdiTooth, TeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";
import { useState } from "react";

export function Chart() {
  const [selected, setSelected] = useState<FdiTooth[]>([11]);
  const toggle = (tooth: FdiTooth) =>
    setSelected((list) => (list.includes(tooth) ? list.filter((t) => t !== tooth) : [...list, tooth]));

  return (
    <>
      <TeethGraph selected={selected} onToothClick={toggle} />
      <AnatomicalTeethGraph selected={selected} onToothClick={toggle} theme="clinical" />
    </>
  );
}
```

## Vue 3

```sh
pnpm add @blueheartsworkshop/teeth-graph-vue vue
```

```vue
<script setup lang="ts">
import { type FdiTooth, TeethGraph } from "@blueheartsworkshop/teeth-graph-vue";
import "@blueheartsworkshop/teeth-graph-vue/styles.css";
import { ref } from "vue";

const selected = ref<FdiTooth[]>([11]);
const toggle = (tooth: FdiTooth) => {
  selected.value = selected.value.includes(tooth)
    ? selected.value.filter((t) => t !== tooth)
    : [...selected.value, tooth];
};
</script>

<template>
  <TeethGraph class="tg--theme-clinical" :selected="selected" @tooth-click="toggle" />
</template>
```

`@tooth-click` 리스너가 없으면 차트는 정적 이미지입니다.

## Svelte 5

```sh
pnpm add @blueheartsworkshop/teeth-graph-svelte svelte
```

```svelte
<script lang="ts">
  import { type FdiTooth, TeethGraph } from "@blueheartsworkshop/teeth-graph-svelte";
  import "@blueheartsworkshop/teeth-graph-svelte/styles.css";

  let selected = $state<FdiTooth[]>([11]);
  const toggle = (tooth: FdiTooth) => {
    selected = selected.includes(tooth) ? selected.filter((t) => t !== tooth) : [...selected, tooth];
  };
</script>

<TeethGraph class="tg--theme-clinical" {selected} onToothClick={toggle} />
```

패키지는 `node` 조건에서 서버 빌드를, `svelte` 조건에서 `.svelte` 소스 빌드를 해석합니다.

## Web Component

```sh
pnpm add @blueheartsworkshop/teeth-graph-wc
```

```html
<teeth-graph selected="11 21" interactive></teeth-graph>
<script type="module">
  import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
  import "@blueheartsworkshop/teeth-graph-wc/styles.css"; // 번들러 필요. 없으면 <link> 사용

  defineTeethGraph();
  const chart = document.querySelector("teeth-graph");
  chart.addEventListener("tooth-click", ({ detail: { tooth } }) => {
    chart.selected = chart.selected.includes(tooth)
      ? chart.selected.filter((t) => t !== tooth)
      : [...chart.selected, tooth];
  });
</script>
```

요소는 light DOM에 렌더링되므로 페이지 CSS가 적용됩니다. 프로퍼티에는 새 배열을 대입합니다. 기존 배열을 변형하면 다시 그려지지 않습니다.

## Vanilla Core

```ts
import { buildAnatomicalChart, renderFdiCanvas, observeFdiCanvas } from "@blueheartsworkshop/teeth-graph";
import "@blueheartsworkshop/teeth-graph/styles.css";

// 한 번 그리기
renderFdiCanvas({ canvas, width: 320, height: 80, selected: [11], foreground: "#111" });

// CSS 크기와 색 추적
const stop = observeFdiCanvas(canvas, { selected: [11] });
stop();

// 해부학적 SVG
const model = buildAnatomicalChart({ layout: "linear" });
const NS = "http://www.w3.org/2000/svg";
const svg = document.createElementNS(NS, "svg");
svg.setAttribute("class", "tg tg-anatomical");
svg.setAttribute("viewBox", model.viewBox);
for (const cell of model.teeth) {
  const group = document.createElementNS(NS, "g");
  group.setAttribute("class", "tg-anatomical__tooth");
  group.setAttribute("data-status", cell.status);
  group.setAttribute(
    "transform",
    `translate(${cell.x} ${cell.y}) rotate(${cell.rotation}) scale(${cell.scaleX} ${cell.scaleY})`,
  );
  const crown = document.createElementNS(NS, "path");
  crown.setAttribute("class", "tg-anatomical__crown");
  crown.setAttribute("d", cell.crownPath);
  group.append(crown);
  svg.append(group);
}
document.body.append(svg);
```

직접 구성한 차트는 역할, 레이블, 키보드 처리를 직접 구현해야 합니다. [접근성](./ACCESSIBILITY.ko.md)을 참조합니다.

## 3D (Three.js)

```sh
pnpm add @blueheartsworkshop/teeth-graph-3d three
```

[3d.ko.md](./3d.ko.md)를 참조합니다. 키보드 사용자에게 동등한 수단을 제공하도록 2D 차트와 같은 `selected`, `missing`, `statuses`, `dentition` 상태를 공유합니다.

## SSR

- React와 Vue 격자 차트는 서버에서 SVG를 렌더링합니다. Svelte 서버 엔트리와 함께 [smoke-dist.mjs](../scripts/smoke-dist.mjs)가 검사합니다.
- Canvas는 서버에서 빈 요소로 렌더링되고 마운트 후에 그려집니다.
- `-wc`는 DOM 없이 import할 수 있습니다. 커스텀 요소 레지스트리가 없으면 `defineTeethGraph()`는 아무 동작도 하지 않습니다.
- 3D 컨트롤러는 클라이언트 마운트 이후에만 생성합니다. 프레임워크별 안내는 [장애 대응 3절](./TROUBLESHOOTING.ko.md#3-ssr과-브라우저-api)에 있습니다.

## HiDPI Canvas

`renderFdiCanvas`는 backing store를 CSS 크기 × `devicePixelRatio`로 정하고 320 × 80 좌표계를 맞춥니다. `observeFdiCanvas`는 요소 크기 변경과 창 `resize`에서 다시 그리며 DPR 변경을 별도로 감시하지 않습니다. Canvas는 읽기 전용이고 접근성 노드가 하나이므로 치아를 선택해야 하면 SVG를 사용합니다.

## YAML 스펙 통합

`@blueheartsworkshop/teeth-graph/spec`으로 파싱된 YAML(`yaml`, `js-yaml` 등 별도 파서 사용) 또는 JSON 스펙을 한 번 검증한 뒤, 정규화된 `TeethChartState`를 모든 어댑터에 전달할 수 있습니다. 전체 스키마 레퍼런스는 [선언형 YAML / JSON 스펙](./yaml-spec.ko.md)을 참조하세요.

```ts
import { createTeethChartFromSpec } from "@blueheartsworkshop/teeth-graph/spec";
import { parse } from "yaml"; // 별도 설치한 YAML 파서

const state = createTeethChartFromSpec(parse(yamlText));
```

### React

```tsx
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import { createTeethChartFromSpec } from "@blueheartsworkshop/teeth-graph/spec";
import { parse } from "yaml";

export function SpecChart({ yamlText }: { yamlText: string }) {
  const state = createTeethChartFromSpec(parse(yamlText));
  return (
    <AnatomicalTeethGraph
      dentition={state.dentition}
      notation={state.notation}
      theme={state.theme}
      statuses={state.statuses}
      supernumerary={state.supernumeraries}
    />
  );
}
```

### Vue 3

```vue
<script setup lang="ts">
import { TeethGraph } from "@blueheartsworkshop/teeth-graph-vue";
import { createTeethChartFromSpec } from "@blueheartsworkshop/teeth-graph/spec";
import { parse } from "yaml";
import { computed } from "vue";

const props = defineProps<{ yamlText: string }>();
const state = computed(() => createTeethChartFromSpec(parse(props.yamlText)));
</script>

<template>
  <TeethGraph
    :notation="state.notation"
    :renderer="state.renderer"
    :theme="state.theme"
    :supernumerary="state.supernumeraries"
  />
</template>
```

### Svelte 5

```svelte
<script lang="ts">
  import { TeethGraph } from "@blueheartsworkshop/teeth-graph-svelte";
  import { createTeethChartFromSpec } from "@blueheartsworkshop/teeth-graph/spec";
  import { parse } from "yaml";

  let { yamlText }: { yamlText: string } = $props();
  const state = $derived(createTeethChartFromSpec(parse(yamlText)));
</script>

<TeethGraph
  notation={state.notation}
  renderer={state.renderer}
  theme={state.theme}
  supernumerary={state.supernumeraries}
/>
```

### Web Component

```js
import { createTeethChartFromSpec } from "@blueheartsworkshop/teeth-graph/spec";
import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
import { parse } from "yaml";

defineTeethGraph();
const state = createTeethChartFromSpec(parse(yamlText));
const chart = document.querySelector("teeth-graph");
chart.notation = state.notation;
chart.renderer = state.renderer;
chart.supernumerary = state.supernumeraries;
chart.className = `tg--theme-${state.theme}`;
```
