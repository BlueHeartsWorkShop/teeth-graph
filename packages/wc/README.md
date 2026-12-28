# @blueheartsworkshop/teeth-graph-wc

[한국어](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/wc/README.ko.md)

Use `<teeth-graph>` to render an FDI or ADA Universal dental grid in HTML. This ESM package has zero external framework peers. Its runtime dependency is `@blueheartsworkshop/teeth-graph`.

## Installation and registration

```sh
pnpm add @blueheartsworkshop/teeth-graph-wc
```

Load the shared stylesheet once and register the element from a browser entry module.

```js
import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
import "@blueheartsworkshop/teeth-graph-wc/styles.css";

defineTeethGraph();
```

| Entry or export                            | Contract                                                                                                                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `defineTeethGraph(tagName?: string): void` | Registers `teeth-graph` by default. A valid custom element name such as `clinic-teeth-graph` registers a separate subclass under that name. An existing registration for the name is kept. |
| `TeethGraphElement`                        | The custom element class used by the default registration.                                                                                                                                 |
| Core re-exports                            | All public named exports and types from `@blueheartsworkshop/teeth-graph`, including `FdiTooth`, `ChartRenderer`, `DentalNotation`, and tooth-number conversion functions.                 |
| `./styles.css`                             | Shared stylesheet subpath for theme tokens, glyphs, and visible keyboard focus.                                                                                                            |

The package root resolves to `dist/index.js` with declarations at `dist/index.d.ts`. The workspace condition `teeth-graph-source` resolves both the package root and stylesheet to source files.

## Light DOM and rendering

On connection and when chart data changes, the host replaces its children with a chart root with class `tg`, followed by a `.tg__supernumerary` list when supernumerary teeth are present. Keep application content outside the host. Page CSS can target the generated child, for example `#chart > .tg` to override CSS custom properties. Use the host's `id` or `class` to scope these rules.

| Display notation | Requested renderer                       | Output                                                                        |
| ---------------- | ---------------------------------------- | ----------------------------------------------------------------------------- |
| FDI              | `svg`                                    | SVG. Tooth targets are present when `interactive` is set.                     |
| FDI              | `canvas`                                 | Read-only Canvas.                                                             |
| Universal        | `svg` with `interactive`                 | Interactive SVG with Universal glyphs.                                        |
| Universal        | `svg` without `interactive`, or `canvas` | Selected range text in a `span`. An empty selection produces an empty string. |

Selection and missing data always use numeric FDI codes after parsing. In the grid, a missing glyph takes precedence over selection in the same cell. Missing cells are also activatable.

## HTML attributes

All attributes are optional. These are the observed attributes. Changing any of them redraws a connected chart.

| Attribute       | Accepted value                                | Default or fallback                                      | Behavior                                                                                                                            |
| --------------- | --------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `notation`      | `FDI` or `UNIVERSAL`                          | `FDI`                                                    | Only a value that uppercases to `UNIVERSAL` selects Universal.                                                                      |
| `renderer`      | `svg` or `canvas`                             | `svg`                                                    | Only the exact value `canvas` requests Canvas.                                                                                      |
| `selected`      | Comma- or whitespace-separated FDI codes      | Empty list                                               | Converts tokens to numbers and drops invalid FDI codes. Supplies the Universal range text.                                          |
| `missing`       | Comma- or whitespace-separated FDI codes      | Empty list                                               | Uses the same parser as `selected` and marks missing cells.                                                                         |
| `supernumerary` | JSON array of `SupernumeraryTooth`            | Empty list                                               | Lists entries after the chart. Drops entries without a string `id` and an `upper`/`lower` `arch`; invalid JSON is empty.            |
| `width`         | CSS pixel count read with `Number.parseFloat` | 160 px for SVG and Canvas, unset for text                | Absent or non-finite parsed values fall back to the default.                                                                        |
| `height`        | CSS pixel count read with `Number.parseFloat` | 40 px for SVG and Canvas, unset for text                 | Absent or non-finite parsed values fall back to the default.                                                                        |
| `foreground`    | CSS color                                     | `var(--tg-fg, #171717)`                                  | Overrides the chart's foreground.                                                                                                   |
| `background`    | CSS color                                     | `var(--tg-bg, transparent)`                              | Overrides the chart's background.                                                                                                   |
| `interactive`   | Boolean attribute                             | Off when absent                                          | Any value, including `interactive="false"`, enables interaction in SVG. Remove the attribute to disable it.                         |
| `aria-label`    | String                                        | Generated notation, selection, and missing-tooth summary | Overrides the generated child's accessible name. The host receives `role="group"` if the label is present and the host has no role. |

## JavaScript properties

The chart-specific instance properties are read/write.

| Property        | Type                            | Write behavior                                                        |
| --------------- | ------------------------------- | --------------------------------------------------------------------- |
| `notation`      | `DentalNotation`                | Reflects to `notation`.                                               |
| `renderer`      | `ChartRenderer`                 | Reflects to `renderer`.                                               |
| `selected`      | `readonly FdiTooth[]`           | Stores the array as a property override and redraws.                  |
| `missing`       | `readonly FdiTooth[]`           | Stores the array as a property override and redraws.                  |
| `supernumerary` | `readonly SupernumeraryTooth[]` | Stores the array as a property override and redraws.                  |
| `width`         | `number \| undefined`           | Reflects to `width`. Assign `undefined` to remove the attribute.      |
| `height`        | `number \| undefined`           | Reflects to `height`. Assign `undefined` to remove the attribute.     |
| `foreground`    | `string \| undefined`           | Reflects to `foreground`. Assign `undefined` to remove the attribute. |
| `background`    | `string \| undefined`           | Reflects to `background`. Assign `undefined` to remove the attribute. |
| `interactive`   | `boolean`                       | Adds or removes the `interactive` attribute.                          |

The dimension getters return `undefined` if the corresponding attribute has no finite parsed value. Display defaults are applied during rendering.

Array property assignments leave the corresponding HTML attributes intact. Assign a new array to trigger an update. Setting or removing the corresponding attribute clears the property override and restores attribute-driven data. Set `aria-label` with the standard `setAttribute` API.

## Custom events

| Event                 | Detail                          | Dispatch                                                                                                        | DOM flags                                              |
| --------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `tooth-click`         | `{ tooth: FdiTooth }`           | Dispatched from the host when a tooth target in an interactive SVG receives a click, Enter, or Space.           | `bubbles: true`, `composed: true`, `cancelable: false` |
| `supernumerary-click` | `{ tooth: SupernumeraryTooth }` | Dispatched from the host when a supernumerary button is activated. Entries are buttons only with `interactive`. | `bubbles: true`, `composed: true`, `cancelable: false` |

Read the numeric FDI code from `event.detail.tooth`, even in Universal mode. The event reports activation. Set `element.selected` to apply an application-controlled change.

## Vanilla HTML and JavaScript

Place these files in an ESM bundler project that resolves npm imports and CSS, such as Vite.

```html
<!-- index.html -->
<teeth-graph id="chart" notation="UNIVERSAL" selected="11,21" missing="48"
  width="320" height="80" interactive aria-label="Dental selection chart">
</teeth-graph>
<script type="module" src="./main.js"></script>
```

```js
// main.js
import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
import "@blueheartsworkshop/teeth-graph-wc/styles.css";

defineTeethGraph();

const chart = document.querySelector("#chart");
chart.addEventListener("tooth-click", ({ detail: { tooth } }) => {
  if (chart.missing.includes(tooth)) return;
  const selected = chart.selected;
  chart.selected = selected.includes(tooth) ? selected.filter((code) => code !== tooth) : [...selected, tooth];
});
```

## SSR and client registration

The module can be imported in Node. `defineTeethGraph()` returns immediately when the custom element registry is unavailable. The server may emit the host and its initial attributes. The chart child is first created in the browser when a registered element connects or an existing host upgrades.

Call `defineTeethGraph()` in a browser entry point or client mount hook. If a framework hydrates the host, register after hydration of that host so the element's child insertion occurs once hydration is complete. A connected host replays chart property assignments made before upgrade through the element's setters.

## Related documentation

- [Project README](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.md)
- [Architecture](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.md)
- [Accessibility](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.md)
- [Troubleshooting](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.md) · [Docs Site](https://blueheartsworkshop.github.io/teeth-graph/) · [Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) · [Demo](https://blueheartsworkshop.github.io/teeth-graph/demo-wc/) · [API](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.md) · [Frameworks](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.md) · [Theming](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.md) · [Clinical charting](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.md) · [3D](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.md)

## License

[MIT](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/wc/LICENSE)
