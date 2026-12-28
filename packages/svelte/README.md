# @blueheartsworkshop/teeth-graph-svelte

[한국어](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/svelte/README.ko.md)

Render an FDI or ADA Universal dental grid in Svelte 5. The application owns selection and missing-tooth data. Pass numeric FDI codes in either display notation.

## Installation

```sh
pnpm add @blueheartsworkshop/teeth-graph-svelte
```

The package is ESM and requires the peer `svelte@^5.20.0`. It installs `@blueheartsworkshop/teeth-graph` as a dependency. Load the shared stylesheet once to enable the theme, glyph colors, and visible keyboard focus.

```ts
import "@blueheartsworkshop/teeth-graph-svelte/styles.css";
```

## Exports and entry points

| Export            | Contract                                                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `TeethGraph`      | Named export of the Svelte 5 grid component.                                                                                                                                               |
| `TeethGraphProps` | Type-only export that extends `ChartOptions`.                                                                                                                                              |
| Core re-exports   | All public named exports and types from `@blueheartsworkshop/teeth-graph`, including `ChartOptions`, `DentalNotation`, `ChartRenderer`, `ChartTheme`, `FdiTooth`, and `getThemeClassName`. |
| `./styles.css`    | Shared stylesheet subpath.                                                                                                                                                                 |

Import the component from the package root. Conditional exports resolve as follows in the published package.

| Condition | File                   | Purpose                                                                 |
| --------- | ---------------------- | ----------------------------------------------------------------------- |
| `types`   | `dist/index.d.ts`      | TypeScript declarations.                                                |
| `svelte`  | `dist/index.svelte.js` | Entry that exports the `.svelte` component for the consumer's compiler. |
| `node`    | `dist/index.server.js` | Entry for the precompiled server component.                             |
| `default` | `dist/index.js`        | Fallback entry for the precompiled client component.                    |

The workspace also defines the `teeth-graph-source` condition for source resolution.

## Props

All props are optional.

| Prop            | Type                            | Effective default                                        | Behavior                                                                               |
| --------------- | ------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `notation`      | `DentalNotation`                | `"FDI"`                                                  | Accepts `"FDI"` or `"UNIVERSAL"`.                                                      |
| `renderer`      | `ChartRenderer`                 | `"svg"`                                                  | Requests `"svg"` or `"canvas"`. See the rendering rules below.                         |
| `theme`         | `ChartTheme`                    | No effect                                                | Inherited from `ChartOptions`. This adapter reads the theme class through `class`.     |
| `selected`      | `readonly FdiTooth[]`           | Empty                                                    | Marks selected cells and supplies the Universal range text.                            |
| `missing`       | `readonly FdiTooth[]`           | Empty                                                    | Marks missing teeth. A missing glyph takes precedence over selection in the same cell. |
| `supernumerary` | `readonly SupernumeraryTooth[]` | Empty                                                    | Listed after the chart.                                                                |
| `width`         | `number`                        | 160 px for SVG and Canvas, unset for text                | Display width in CSS pixels.                                                           |
| `height`        | `number`                        | 40 px for SVG and Canvas, unset for text                 | Display height in CSS pixels.                                                          |
| `foreground`    | `string`                        | `var(--tg-fg, #171717)`                                  | CSS foreground color override.                                                         |
| `background`    | `string`                        | `var(--tg-bg, transparent)`                              | CSS background color override.                                                         |
| `ariaLabel`     | `string`                        | Generated notation, selection, and missing-tooth summary | Overrides the chart's accessible name.                                                 |
| `class`         | `string`                        | No additional class                                      | Appends classes to the chart root's `tg` class.                                        |
| `style`         | `string`                        | No additional declarations                               | Appends CSS declarations after the default inline colors and font.                     |

## Callback and rendering

| Callback prop          | Type                                  | Default     | Trigger                                                                                                                                           |
| ---------------------- | ------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | `undefined` | Click, Enter, or Space on a tooth target in an interactive SVG. Receives one numeric FDI code, including when the chart displays Universal codes. |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | `undefined` | Activating a supernumerary list button. Without it the list is read-only.                                                                         |

Pass the callback to enable SVG interaction. Update `selected` in the caller to change selection. Missing cells are also activatable.

| Display notation | Requested renderer                    | Output                                                                        |
| ---------------- | ------------------------------------- | ----------------------------------------------------------------------------- |
| FDI              | `svg`                                 | SVG. Tooth targets are present when a callback is supplied.                   |
| FDI              | `canvas`                              | Read-only Canvas.                                                             |
| Universal        | `svg` with a callback                 | Interactive SVG with Universal glyphs.                                        |
| Universal        | `svg` without a callback, or `canvas` | Selected range text in a `span`. An empty selection produces an empty string. |

## Controlled selection with Svelte 5 runes

Use `$state` to own the selected codes and pass a preset class through `class`.

```svelte
<script lang="ts">
  import { TeethGraph, getThemeClassName, type FdiTooth } from "@blueheartsworkshop/teeth-graph-svelte";
  import "@blueheartsworkshop/teeth-graph-svelte/styles.css";

  let selected = $state<FdiTooth[]>([11, 21]);
  const missing: readonly FdiTooth[] = [48];

  function toggleTooth(tooth: FdiTooth) {
    if (missing.includes(tooth)) return;
    selected = selected.includes(tooth)
      ? selected.filter((code) => code !== tooth)
      : [...selected, tooth];
  }
</script>

<TeethGraph
  class={getThemeClassName("clinical")}
  notation="UNIVERSAL"
  {selected}
  {missing}
  width={320}
  height={80}
  ariaLabel="Dental selection chart"
  onToothClick={toggleTooth}
/>
```

## SvelteKit and SSR

Use the same package-root import in `+page.svelte` or another component. To share the stylesheet across routes, import it in the root `+layout.svelte`. Svelte-aware bundlers can compile the component for each target through the `svelte` condition. A Node resolver without that condition selects the built-in server entry through `node`.

Server rendering produces SVG or Universal range markup. Canvas includes its accessible label as fallback content and paints when the client effect runs. Keep initial chart props and callback presence consistent between SSR and hydration. Put any application-specific browser setup in `onMount`. [Svelte lifecycle hooks](https://svelte.dev/docs/svelte/lifecycle-hooks)

## Related documentation

- [Project README](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.md)
- [Architecture](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.md)
- [Accessibility](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.md)
- [Troubleshooting](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.md) · [Docs Site](https://blueheartsworkshop.github.io/teeth-graph/) · [Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) · [Demo](https://blueheartsworkshop.github.io/teeth-graph/demo-svelte/) · [API](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.md) · [Frameworks](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.md) · [Theming](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.md) · [Clinical charting](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.md) · [3D](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.md)

## License

[MIT](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/svelte/LICENSE)
