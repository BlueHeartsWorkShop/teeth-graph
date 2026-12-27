# @blueheartsworkshop/teeth-graph

[한국어](./README.ko.md)

Framework-free dental charts and tooth numbering: ISO 3950 (FDI) ↔ ADA Universal conversion, contiguous grouping, range formatting, 320×80 grid layout, 2D anatomical odontogram geometry, theme presets and HiDPI Canvas rendering.

## Install

```sh
pnpm add @blueheartsworkshop/teeth-graph
# npm install @blueheartsworkshop/teeth-graph
```

| Requirement          | Value    |
| -------------------- | -------- |
| Module format        | ESM only |
| Runtime dependencies | none     |
| Peer dependencies    | none     |

### Subpath exports

| Subpath        | Content                                                     |
| -------------- | ----------------------------------------------------------- |
| `.`            | All functions, constants and types listed below             |
| `./styles.css` | `.tg` tokens, theme classes, grid and anatomical SVG styles |

## Quick start

### Numbering and ranges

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

### HiDPI Canvas

```ts
import { renderFdiCanvas } from "@blueheartsworkshop/teeth-graph";

const canvas = document.querySelector("canvas");
if (canvas) {
  canvas.style.width = "320px";
  canvas.style.height = "80px";
  renderFdiCanvas({ canvas, width: 320, height: 80, selected: [11, 21], missing: [48] });
}
```

The CSS size is owned by the caller. The function sets only the backing store (`size × devicePixelRatio`).

### Anatomical model

```ts
import { buildAnatomicalChart } from "@blueheartsworkshop/teeth-graph";

const chart = buildAnatomicalChart({ layout: "linear", dentition: "primary", missing: [51] });
chart.viewBox; // "0 0 640 240"
chart.teeth.length; // 20
```

## API reference

Tooth inputs are always numeric FDI codes unless stated otherwise.

### Numbering

| Symbol             | Signature                                                           | Behaviour                                                                     |
| ------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `isFdiTooth`       | `(value: unknown) => value is FdiTooth`                             | `true` only for a supported number. Numeric strings are rejected.             |
| `isUniversalTooth` | `(value: unknown) => value is UniversalTooth`                       | `true` for `"1"`–`"32"` or uppercase `"A"`–`"T"`.                             |
| `isPrimaryTooth`   | `(value: unknown) => boolean` (type guard)                          | Valid FDI code in quadrants 5–8.                                              |
| `getToothQuadrant` | `(tooth: FdiTooth) => Quadrant`                                     | `1`–`4`; primary quadrants 5–8 map to 1–4.                                    |
| `fdiToUniversal`   | `(tooth) => UniversalTooth` / `(teeth) => UniversalTooth[]`         | Keeps order and duplicates. Does not validate input; guard with `isFdiTooth`. |
| `universalToFdi`   | `(code: string) => FdiTooth \| undefined` / `(codes) => FdiTooth[]` | Case-insensitive, no trimming. The array form drops invalid entries.          |

### Ranges

| Symbol                 | Signature                                              | Behaviour                                                                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `groupContiguousTeeth` | `(teeth, options?: ToothGroupOptions) => FdiTooth[][]` | Groups neighbours within one arch (may cross the midline). Duplicates count once. Order: upper permanent, lower permanent, upper primary, lower primary. Runs failing the length filter are dropped whole. |
| `formatToothRange`     | `(teeth, notation = "FDI") => string`                  | `#`-prefixed, comma-separated, split at quadrant boundaries. Empty input gives `""`.                                                                                                                       |
| `describeTeethGraph`   | `({ notation?, selected?, missing? }?) => string`      | English accessible summary; empty ranges read `none`.                                                                                                                                                      |

`ToothGroupOptions`:

| Field         | Default    | Meaning             |
| ------------- | ---------- | ------------------- |
| `exactLength` | —          | Required run length |
| `minLength`   | `1`        | Inclusive minimum   |
| `maxLength`   | `Infinity` | Inclusive maximum   |

### Grid

| Symbol                        | Value / signature                                          | Notes                                                                                   |
| ----------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `CELL_WIDTH`, `CELL_HEIGHT`   | `20`, `40`                                                 | View box units                                                                          |
| `CHART_WIDTH`, `CHART_HEIGHT` | `320`, `80`                                                | 16 columns × 2 rows                                                                     |
| `FONT_SIZE`                   | `24`                                                       | Glyph size                                                                              |
| `AXIS_STROKE`                 | `1.5`                                                      | Midline stroke                                                                          |
| `buildFdiGridCells`           | `(selected = [], missing = []) => FdiGridCell[]`           | Skips invalid codes. On a shared cell: missing beats selected, primary beats permanent. |
| `getToothAtPoint`             | `(x, y, dentition = "permanent") => FdiTooth \| undefined` | `0 ≤ x < 320`, `0 ≤ y < 80`; `undefined` outside or on empty primary columns.           |

`FdiGridCell`: `key` (`"row:col"`), `tooth`, `col` (0–15), `row` (0 upper, 1 lower), `x`, `y` (glyph center), `symbol` (digit, `A`–`E`, or `×`), `kind` (`"permanent" | "primary" | "missing"`).

### Anatomical

| Symbol                 | Signature                                                    | Notes                                          |
| ---------------------- | ------------------------------------------------------------ | ---------------------------------------------- |
| `getToothKind`         | `(tooth: FdiTooth) => ToothKind`                             | Primary positions 4–5 are molars.              |
| `buildAnatomicalChart` | `(options?: AnatomicalChartOptions) => AnatomicalChartModel` | Pure; no DOM. Missing teeth stay in the model. |

`AnatomicalChartOptions`:

| Field       | Type                       | Default                    |
| ----------- | -------------------------- | -------------------------- |
| `layout`    | `"arch" \| "linear"`       | `"arch"`                   |
| `dentition` | `"permanent" \| "primary"` | `"permanent"`              |
| `notation`  | `DentalNotation`           | `"FDI"` (labels only)      |
| `selected`  | `readonly FdiTooth[]`      | `[]`                       |
| `missing`   | `readonly FdiTooth[]`      | `[]`; overrides `statuses` |
| `statuses`  | `ToothStatusMap`           | unset teeth are `healthy`  |

`AnatomicalChartModel`: `layout`, `width` (640), `height` (460 arch, 240 linear), `viewBox`, `upperGumPath`, `lowerGumPath`, `teeth` (upper first, patient right to left).

`AnatomicalToothCell`: `tooth`, `code`, `kind`, `arch` (`"upper" | "lower"`), `primary`, `x`, `y`, `rotation` (degrees), `scaleX`, `scaleY`, `labelX`, `labelY`, `crownPath`, `detailPath`, `selected`, `missing`, `status`.

### Canvas

| Symbol             | Signature                                       | Notes                                                                                                                                             |
| ------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `renderFdiCanvas`  | `(options: FdiCanvasRenderOptions) => void`     | Paints once. No-op without a 2D context or at zero size. No click targets.                                                                        |
| `observeFdiCanvas` | `(canvas, { selected, missing }) => () => void` | Paints from computed CSS size and `color`, repaints on element or window resize. Returns cleanup. A color-only change does not trigger a repaint. |

`FdiCanvasRenderOptions`:

| Field                 | Type                  | Default                                      |
| --------------------- | --------------------- | -------------------------------------------- |
| `canvas`              | `HTMLCanvasElement`   | required                                     |
| `width`, `height`     | `number`              | `320`, `80`                                  |
| `devicePixelRatio`    | `number`              | window ratio or `1`                          |
| `foreground`          | `string`              | `"#000000"` (CSS variables are not resolved) |
| `background`          | `string`              | `"transparent"`                              |
| `selected`, `missing` | `readonly FdiTooth[]` | —                                            |

### Chart helpers (for building adapters)

| Symbol               | Signature / value                                                                                             | Notes                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `CHART_VIEW_BOX`     | `"0 0 320 80"`                                                                                                | SVG view box                                                                                     |
| `CHART_AXES`         | SVG path string                                                                                               | Horizontal and vertical midlines                                                                 |
| `chartPresentation`  | `(options, interactive)` → `{ surface, glyphSize, width, height, label, color, backgroundColor, fontFamily }` | `surface` is `"svg"`, `"canvas"` or `"text"`. Universal is text unless it is an interactive SVG. |
| `chartCells`         | `(options, interactive)` → `{ cells, targets }`                                                               | `targets` is empty when not interactive.                                                         |
| `universalChartText` | `(options) => string`                                                                                         | Universal range of `selected` only.                                                              |
| `activateTooth`      | `(event, activate) => void`                                                                                   | Runs `activate` on `Enter` or Space and prevents the default.                                    |

`ChartOptions`:

| Field                      | Type                  | Default / notes                             |
| -------------------------- | --------------------- | ------------------------------------------- |
| `notation`                 | `DentalNotation`      | `"FDI"`                                     |
| `renderer`                 | `ChartRenderer`       | `"svg"`                                     |
| `theme`                    | `ChartTheme`          | Honoured only by components that support it |
| `selected`, `missing`      | `readonly FdiTooth[]` | none                                        |
| `width`, `height`          | `number`              | `160`, `40` for SVG/Canvas; unset for text  |
| `foreground`, `background` | `string`              | `--tg-fg`, `--tg-bg`                        |
| `ariaLabel`                | `string`              | generated by `describeTeethGraph`           |

### Themes

| Symbol                     | Description                                                                                                                        |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `CHART_THEMES`             | Frozen `readonly ChartThemeMeta[]`: `default`, `clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`                      |
| `ChartThemeMeta`           | `id`, `label`, `colorScheme` (`"system" \| "light" \| "dark"`), `previewBg`, `previewFg`, `previewAccent`                          |
| `TOOTH_STATUS_COLORS`      | `healthy #f4f1ea`, `caries #dc2626`, `filled #2563eb`, `crown #d97706`, `implant #7c3aed`, `root-canal #db2777`, `missing #94a3b8` |
| `getThemeClassName(theme)` | `"tg--theme-<id>"`, or `""` for `default`/`undefined`                                                                              |

### Constants

| Symbol                                 | Description                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `DENTAL_ARCHES`                        | `upperPermanent`, `lowerPermanent` (16 each), `upperPrimary`, `lowerPrimary` (10 each); patient right to left |
| `UNIVERSAL_CODES`                      | `"1"`–`"32"`, then `"A"`–`"T"`                                                                                |
| `UNIVERSAL_TO_FDI`, `FDI_TO_UNIVERSAL` | Frozen lookup tables                                                                                          |

### Types

| Type               | Definition                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------- |
| `FdiTooth`         | 32 permanent and 20 primary numeric FDI codes                                               |
| `UniversalTooth`   | `"1"`–`"32"` \| `"A"`–`"T"`                                                                 |
| `DentalNotation`   | `"FDI" \| "UNIVERSAL"`                                                                      |
| `Dentition`        | `"permanent" \| "primary"`                                                                  |
| `ChartRenderer`    | `"svg" \| "canvas"`                                                                         |
| `Quadrant`         | `1 \| 2 \| 3 \| 4` (1 upper right, 2 upper left, 3 lower left, 4 lower right, patient view) |
| `ChartTheme`       | `"default" \| "clinical" \| "radiology" \| "pediatric" \| "high-contrast" \| "paper"`       |
| `ToothStatus`      | `"healthy" \| "caries" \| "filled" \| "crown" \| "implant" \| "root-canal" \| "missing"`    |
| `ToothStatusMap`   | `Partial<Record<FdiTooth, ToothStatus>>`                                                    |
| `ToothKind`        | `"incisor" \| "canine" \| "premolar" \| "molar"`                                            |
| `AnatomicalLayout` | `"arch" \| "linear"`                                                                        |

Interfaces `ToothGroupOptions`, `FdiCanvasRenderOptions`, `ChartOptions`, `FdiGridCell`, `AnatomicalChartOptions`, `AnatomicalChartModel`, `AnatomicalToothCell` and `ChartThemeMeta` are described above.

## CSS custom properties

```ts
import "@blueheartsworkshop/teeth-graph/styles.css";
```

Declared on `.tg`. Defaults are `light / dark` pairs resolved with `light-dark()`.

| Property                 | Default                   |
| ------------------------ | ------------------------- |
| `--tg-fg`                | `#171717` / `#f5f5f5`     |
| `--tg-bg`                | `#fff` / `#151515`        |
| `--tg-axis`              | `currentcolor`            |
| `--tg-missing`           | `#a12832` / `#ff9b9d`     |
| `--tg-primary`           | `#16576c` / `#9ddded`     |
| `--tg-hover-bg`          | `#dbeafe` / `#243b58`     |
| `--tg-focus-ring`        | `#164bad` / `#a7c7ff`     |
| `--tg-font-family`       | `ui-monospace, monospace` |
| `--tg-tooth-fill`        | `#faf8f3` / `#2b313a`     |
| `--tg-tooth-stroke`      | `#64748b` / `#94a3b8`     |
| `--tg-gum-stroke`        | `#f3c6cc` / `#5b343c`     |
| `--tg-selected-fill`     | `#2563eb` / `#3b82f6`     |
| `--tg-selected-stroke`   | `#1d4ed8` / `#93c5fd`     |
| `--tg-status-caries`     | `#dc2626`                 |
| `--tg-status-filled`     | `#2563eb`                 |
| `--tg-status-crown`      | `#d97706`                 |
| `--tg-status-implant`    | `#7c3aed`                 |
| `--tg-status-root-canal` | `#db2777`                 |

| Class                                                          | Effect                 |
| -------------------------------------------------------------- | ---------------------- |
| `tg--light`, `tg--dark`                                        | Force the color scheme |
| `tg--theme-clinical`, `tg--theme-paper`, `tg--theme-pediatric` | Light presets          |
| `tg--theme-radiology`, `tg--theme-high-contrast`               | Dark presets           |

Presets override the foreground, surface, tooth and selection tokens, not `--tg-font-family` or `--tg-status-*`. Override with a more specific selector:

```css
.tg.dental-chart {
  --tg-selected-fill: #0f766e;
}
```

## SSR

Importing the package touches no DOM. Numbering, range, grid, anatomical and chart helpers run on the server. `renderFdiCanvas` and `observeFdiCanvas` need a real canvas element, so call them after mount.

## See also

[Project README](../../README.md) · [Architecture](../../docs/ARCHITECTURE.md) · [Troubleshooting](../../docs/TROUBLESHOOTING.md) · [Changelog](../../CHANGELOG.md)

## License

MIT
