# teeth-graph

[한국어](./README.ko.md)

Dental charts and tooth numbering for JavaScript, with components for React, Vue, Svelte and the Web platform.

[Storybook](https://blueheartsworkshop.github.io/teeth-graph/) · [Demo](https://blueheartsworkshop.github.io/teeth-graph/demo/) ·
[Changelog](./CHANGELOG.md)

## Packages

| Package                                                       | Contents                                          |
| ------------------------------------------------------------- | ------------------------------------------------- |
| [`@blueheartsworkshop/teeth-graph`](./packages/core)          | Framework-free numbering, ranges, grid and Canvas |
| [`@blueheartsworkshop/teeth-graph-react`](./packages/react)   | React 18+ components                              |
| [`@blueheartsworkshop/teeth-graph-vue`](./packages/vue)       | Vue 3.5+ components                               |
| [`@blueheartsworkshop/teeth-graph-svelte`](./packages/svelte) | Svelte 5.20+ component                            |
| [`@blueheartsworkshop/teeth-graph-wc`](./packages/wc)         | `<teeth-graph>` custom element                    |

The four UI packages depend on the core package and re-export it. All packages are ESM only.

## Features

- Conversion between ISO 3950 (FDI) and ADA Universal numbering for all 52 teeth (32 permanent, 20 primary).
- Four anatomical arches: upper and lower, permanent and primary.
- A 16 × 2 cell chart drawn as SVG or on a HiDPI-aware Canvas, or as Universal range text.
- Optional tooth selection by pointer or keyboard (Enter and Space) on SVG charts.
- Dark mode and theming through CSS custom properties.
- Accessible names generated from the chart state, with automated axe-core checks in the component tests.

## Installation

```sh
pnpm add @blueheartsworkshop/teeth-graph         # core only
pnpm add @blueheartsworkshop/teeth-graph-react   # React
pnpm add @blueheartsworkshop/teeth-graph-vue     # Vue
pnpm add @blueheartsworkshop/teeth-graph-svelte  # Svelte
pnpm add @blueheartsworkshop/teeth-graph-wc      # Web Component
```

Import the stylesheet of the UI package you use (`<package>/styles.css`).

## Quick start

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

### Chart options

These are React and Svelte props, Vue props, and Web Component properties.

| Option                     | Type                   | Default                        | Notes                                      |
| -------------------------- | ---------------------- | ------------------------------ | ------------------------------------------ |
| `notation`                 | `"FDI" \| "UNIVERSAL"` | `"FDI"`                        | Display only. Inputs are always FDI codes. |
| `renderer`                 | `"svg" \| "canvas"`    | `"svg"`                        | Canvas charts are not interactive.         |
| `selected`, `missing`      | `readonly FdiTooth[]`  | `[]`                           | Missing teeth are drawn as `×`.            |
| `width`, `height`          | `number` (CSS pixels)  | `160`, `40`                    | Universal text sizes to its content.       |
| `foreground`, `background` | CSS color              | `--tg-fg`, `--tg-bg`           |                                            |
| `ariaLabel`                | `string`               | Generated from the chart state | The Web Component uses `aria-label`.       |

A Universal chart is rendered as range text, such as `#6-8,9`, unless it is an interactive SVG chart.

### Framework differences

| Package       | Selection event                   | Also accepts                 |
| ------------- | --------------------------------- | ---------------------------- |
| React         | `onToothClick(tooth)`             | `className`, `style`         |
| Vue           | `@tooth-click`                    | `class`, `style` attributes  |
| Svelte        | `onToothClick(tooth)`             | `class`, `style` (string)    |
| Web Component | `tooth-click` with `detail.tooth` | `interactive` enables clicks |

React and Vue also export `FdiTeethGraph` and `UniversalTeethGraph`, which fix the notation.

### Core functions

| Export                                                  | Description                                       |
| ------------------------------------------------------- | ------------------------------------------------- |
| `fdiToUniversal`, `universalToFdi`                      | Convert one code or an array of codes.            |
| `isFdiTooth`, `isUniversalTooth`, `isPrimaryTooth`      | Type guards.                                      |
| `getToothQuadrant`                                      | Quadrant `1`–`4` for permanent and primary teeth. |
| `groupContiguousTeeth(teeth, options)`                  | Runs of adjacent teeth within each arch.          |
| `formatToothRange(teeth, notation)`                     | Range string, split at the midline.               |
| `describeTeethGraph(state)`                             | English accessible description.                   |
| `buildFdiGridCells`, `getToothAtPoint`                  | Layout in a 320 × 80 coordinate system.           |
| `renderFdiCanvas`, `observeFdiCanvas`                   | Draw once, or redraw on resize.                   |
| `DENTAL_ARCHES`, `FDI_TO_UNIVERSAL`, `UNIVERSAL_TO_FDI` | Numbering tables.                                 |

### Theming

The stylesheet defines these properties on `.tg`, so override them on a selector that matches the chart itself.

```css
.tg.dental-chart {
  --tg-fg: #16324f;
  --tg-bg: #f2f7fb;
}
```

Available properties: `--tg-fg`, `--tg-bg`, `--tg-axis`, `--tg-missing`, `--tg-primary`, `--tg-hover-bg`,
`--tg-focus-ring` and `--tg-font-family`. Add `tg--light` or `tg--dark` to force a color scheme. A Canvas chart uses
one foreground color for all marks and reads it when painted.

## Development

Requires Node 22 or later and pnpm.

```sh
pnpm install
pnpm exec playwright install chromium

pnpm dev                  # demo app
pnpm storybook            # Storybook on port 6006
pnpm lint                 # Biome
pnpm typecheck
pnpm test:coverage        # unit and browser tests
pnpm test:mutation:core   # Stryker
pnpm build
pnpm check:packages       # publint, are-the-types-wrong and tarball contents (after build)
pnpm check:release        # versions and changelogs
```

## License

[MIT](./LICENSE)
