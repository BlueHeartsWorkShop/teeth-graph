# @blueheartsworkshop/teeth-graph-vue

[한국어](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/vue/README.ko.md)

Render an FDI or ADA Universal dental grid in Vue 3. The application owns selection and missing-tooth data. Pass numeric FDI codes even when the display uses Universal notation.

## Installation

```sh
pnpm add @blueheartsworkshop/teeth-graph-vue
```

The package is ESM and requires the peer `vue@^3.5.0`. It installs `@blueheartsworkshop/teeth-graph` as a dependency. Load the shared chart styles once in your application entry, layout, or component to enable the theme, glyph colors, and visible keyboard focus.

```ts
import "@blueheartsworkshop/teeth-graph-vue/styles.css";
```

## Exports

| Entry or export       | Contract                                                                                                                                                                                                                |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TeethGraph`          | Grid component with a configurable `notation`. Accepts `:supernumerary` prop and emits `toothClick` and `supernumeraryClick` events.                                                                                    |
| `FdiTeethGraph`       | Grid component fixed to FDI. Accepts all shared props and emits `toothClick` and `supernumeraryClick` events.                                                                                                           |
| `UniversalTeethGraph` | Grid component fixed to Universal. Accepts all shared props and emits `toothClick` and `supernumeraryClick` events.                                                                                                     |
| Core re-exports       | All public named exports and types from `@blueheartsworkshop/teeth-graph`, including `fdiToUniversal`, `universalToFdi`, `formatToothRange`, `getThemeClassName`, `ChartOptions`, `FdiTooth`, and `SupernumeraryTooth`. |
| `./styles.css`        | Shared stylesheet subpath.                                                                                                                                                                                              |

The package root resolves to `dist/index.js` with declarations at `dist/index.d.ts`. The workspace condition `teeth-graph-source` resolves both the package root and stylesheet to source files.

## Props

All props are optional. The two fixed-notation components accept the shared props in this table. For an individual prop in a Vue template, write `aria-label` for `ariaLabel`.

| Prop            | Type                            | Effective default                                        | Behavior                                                                               |
| --------------- | ------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `notation`      | `DentalNotation`                | `"FDI"`                                                  | On `TeethGraph` only. Accepts `"FDI"` or `"UNIVERSAL"`.                                |
| `renderer`      | `ChartRenderer`                 | `"svg"`                                                  | Requests `"svg"` or `"canvas"`. See the rendering rules below.                         |
| `selected`      | `readonly FdiTooth[]`           | Empty                                                    | Marks selected cells and supplies the Universal range text.                            |
| `missing`       | `readonly FdiTooth[]`           | Empty                                                    | Marks missing teeth. A missing glyph takes precedence over selection in the same cell. |
| `supernumerary` | `readonly SupernumeraryTooth[]` | Empty                                                    | Listed after the chart.                                                                |
| `width`         | `number`                        | 160 px for SVG and Canvas, unset for text                | Display width in CSS pixels.                                                           |
| `height`        | `number`                        | 40 px for SVG and Canvas, unset for text                 | Display height in CSS pixels.                                                          |
| `foreground`    | `string`                        | `var(--tg-fg, #171717)`                                  | CSS foreground color override.                                                         |
| `background`    | `string`                        | `var(--tg-bg, transparent)`                              | CSS background color override.                                                         |
| `ariaLabel`     | `string`                        | Generated notation, selection, and missing-tooth summary | Overrides the chart's accessible name.                                                 |

## Emits and rendering

| Emit                 | Template listener      | Payload                         | Trigger                                                                              |
| -------------------- | ---------------------- | ------------------------------- | ------------------------------------------------------------------------------------ |
| `toothClick`         | `@tooth-click`         | One numeric `FdiTooth` argument | Click, Enter, or Space on a tooth target in an interactive SVG.                      |
| `supernumeraryClick` | `@supernumerary-click` | One `SupernumeraryTooth`        | Activating a supernumerary list button. Entries are buttons only with this listener. |

Register the listener to enable SVG interaction. To change selection in response, pass the updated `selected` array back to the component. Missing cells are also activatable.

| Display notation | Requested renderer                    | Output                                                                        |
| ---------------- | ------------------------------------- | ----------------------------------------------------------------------------- |
| FDI              | `svg`                                 | SVG. Tooth targets are present when a listener is connected.                  |
| FDI              | `canvas`                              | Read-only Canvas.                                                             |
| Universal        | `svg` with a listener                 | Interactive SVG with Universal glyphs.                                        |
| Universal        | `svg` without a listener, or `canvas` | Selected range text in a `span`. An empty selection produces an empty string. |

## Controlled selection with a theme

Apply the preset to the chart root through Vue's fallthrough `class` attribute. The Vue components accept theme classes on the root. The shared stylesheet also supports `tg--light` and `tg--dark`.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { TeethGraph, getThemeClassName, type FdiTooth } from "@blueheartsworkshop/teeth-graph-vue";
import "@blueheartsworkshop/teeth-graph-vue/styles.css";

const selected = ref<FdiTooth[]>([11, 21]);
const missing: readonly FdiTooth[] = [48];

function toggleTooth(tooth: FdiTooth) {
  if (missing.includes(tooth)) return;
  selected.value = selected.value.includes(tooth)
    ? selected.value.filter((code) => code !== tooth)
    : [...selected.value, tooth];
}
</script>

<template>
  <TeethGraph
    :class="getThemeClassName('clinical')"
    notation="UNIVERSAL"
    :selected="selected"
    :missing="missing"
    :width="320"
    :height="80"
    aria-label="Dental selection chart"
    @tooth-click="toggleTooth"
  />
</template>
```

## Nuxt 3 and SSR

Import the component from the package root in a page or component. SVG and Universal range text can render on the server. Canvas emits markup on the server and paints after client mount. Keep the initial notation, renderer, selection, missing data, and listener presence consistent across hydration.

To load the stylesheet globally, add its subpath to `nuxt.config.ts`. [Nuxt 3 styling guide](https://nuxt.com/docs/3.x/getting-started/styling)

```ts
export default defineNuxtConfig({
  css: ["@blueheartsworkshop/teeth-graph-vue/styles.css"],
});
```

## Related documentation

- [Project README](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.md)
- [Architecture](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.md)
- [Accessibility](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.md)
- [Troubleshooting](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.md) · [Docs Site](https://blueheartsworkshop.github.io/teeth-graph/) · [Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) · [Demo](https://blueheartsworkshop.github.io/teeth-graph/demo-vue/) · [API](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.md) · [Frameworks](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.md) · [Theming](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.md) · [Clinical charting](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.md) · [3D](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.md)

## License

[MIT](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/vue/LICENSE)
