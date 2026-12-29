[한국어](./frameworks.ko.md)

# Framework integration

## Matrix

|                          | React                  | Vue 3      | Svelte 5     | Web Component                  | Vanilla Core                       | 3D                                          |
| ------------------------ | ---------------------- | ---------- | ------------ | ------------------------------ | ---------------------------------- | ------------------------------------------- |
| Package suffix           | `-react`               | `-vue`     | `-svelte`    | `-wc`                          | (none)                             | `-3d`                                       |
| Peer                     | React ≥18              | Vue ^3.5   | Svelte ^5.20 | none                           | none                               | three ≥0.160                                |
| Grid SVG / Canvas / text | yes                    | yes        | yes          | yes                            | build yourself / `renderFdiCanvas` | no                                          |
| Anatomical chart         | `AnatomicalTeethGraph` | model only | model only   | model only                     | `buildAnatomicalChart`             | 3D arch                                     |
| Statuses and dentition   | anatomical             | model only | model only   | model only                     | yes                                | yes                                         |
| Theme                    | `theme` prop           | class      | class        | CSS override                   | class                              | `theme` option                              |
| SSR                      | yes                    | yes        | yes          | import-safe, renders on client | models and summaries               | client only (React wrapper renders a `div`) |

"Model only" means: call `buildAnatomicalChart` (re-exported by the package) and render the paths in your own template.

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

Without the `@tooth-click` listener the chart is a static image.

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

The package resolves a server build under the `node` condition and the `.svelte` source build under the `svelte` condition.

## Web Component

```sh
pnpm add @blueheartsworkshop/teeth-graph-wc
```

```html
<teeth-graph selected="11 21" interactive></teeth-graph>
<script type="module">
  import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
  import "@blueheartsworkshop/teeth-graph-wc/styles.css"; // needs a bundler; otherwise use <link>

  defineTeethGraph();
  const chart = document.querySelector("teeth-graph");
  chart.addEventListener("tooth-click", ({ detail: { tooth } }) => {
    chart.selected = chart.selected.includes(tooth)
      ? chart.selected.filter((t) => t !== tooth)
      : [...chart.selected, tooth];
  });
</script>
```

The element renders into light DOM, so page CSS applies to it. Assign new arrays to the properties; mutating an array does not redraw.

## Vanilla Core

```ts
import { buildAnatomicalChart, renderFdiCanvas, observeFdiCanvas } from "@blueheartsworkshop/teeth-graph";
import "@blueheartsworkshop/teeth-graph/styles.css";

// One-off draw
renderFdiCanvas({ canvas, width: 320, height: 80, selected: [11], foreground: "#111" });

// Follow CSS size and color
const stop = observeFdiCanvas(canvas, { selected: [11] });
stop();

// Anatomical SVG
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

A hand-built chart needs its own roles, labels and keyboard handling; see [accessibility](./ACCESSIBILITY.md).

## 3D (Three.js)

```sh
pnpm add @blueheartsworkshop/teeth-graph-3d three
```

See [3d.md](./3d.md). Share the same `selected`, `missing`, `statuses` and `dentition` state with a 2D chart so keyboard users have an equivalent.

## SSR

- React and Vue grid charts render SVG on the server; this is checked by [smoke-dist.mjs](../scripts/smoke-dist.mjs), as is Svelte's server entry.
- A canvas renders as an empty element on the server and is drawn after mount.
- `-wc` can be imported without a DOM. `defineTeethGraph()` does nothing without a custom element registry.
- Create the 3D controller only after client mount. Per-framework notes: [Troubleshooting §3](./TROUBLESHOOTING.md#3-ssr-and-browser-apis).

## HiDPI Canvas

`renderFdiCanvas` sizes the backing store to CSS size × `devicePixelRatio` and maps the 320 × 80 space onto it. `observeFdiCanvas` redraws on element resize and window `resize`; it does not separately watch DPR changes. Canvas is read-only and only produces one accessible node, so use SVG when teeth must be selectable.

## YAML spec integration

All four framework adapters accept a `spec` prop/attribute containing a raw YAML string or `TeethChartSpec` object—parsed and validated by the built-in zero-dependency YAML parser. Explicit props override spec defaults. See [Declarative YAML / JSON Spec](./yaml-spec.md) for the full schema reference.

### React

```tsx
import chartYaml from "./chart.yaml?raw";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";

export function SpecChart() {
  return <AnatomicalTeethGraph spec={chartYaml} />;
}
```

### Vue 3

```vue
<script setup lang="ts">
import chartYaml from "./chart.yaml?raw";
import { TeethGraph } from "@blueheartsworkshop/teeth-graph-vue";
</script>

<template>
  <TeethGraph :spec="chartYaml" />
</template>
```

### Svelte 5

```svelte
<script lang="ts">
  import chartYaml from "./chart.yaml?raw";
  import { TeethGraph } from "@blueheartsworkshop/teeth-graph-svelte";
</script>

<TeethGraph spec={chartYaml} />
```

### Web Component

```js
import chartYaml from "./chart.yaml?raw";
import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";

defineTeethGraph();
const chart = document.querySelector("teeth-graph");
chart.spec = chartYaml;
```
