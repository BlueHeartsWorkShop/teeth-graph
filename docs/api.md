[한국어](./api.ko.md)

# API reference

This reference covers all six published packages: Core, React, Vue, Svelte, Web Component and 3D. Every package is ESM-only. All UI packages re-export the full Core API, so importing helpers or types from the framework package is equivalent to importing them from `@blueheartsworkshop/teeth-graph`.

> **Theme prop availability.** `theme` is applied only by React components (`TeethGraph`, `AnatomicalTeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph`) and 3D (`createTeethGraph3D`, `TeethGraph3D`). Vue, Svelte and the Web Component do not accept a `theme` prop. For those adapters, add the class returned by `getThemeClassName(theme)` to the chart element or apply CSS tokens yourself. Core `ChartOptions` includes `theme` for shared typing, but only React and 3D consume it.

## 1. Core — `@blueheartsworkshop/teeth-graph`

```sh
pnpm add @blueheartsworkshop/teeth-graph
```

Subpaths: `.` (all exports below) and `./styles.css` (tokens, theme classes, grid and anatomical styles). Runtime dependencies: none.

### 1.1 Numbering functions

```ts
import {
  fdiToUniversal,
  getToothQuadrant,
  isFdiTooth,
  isPrimaryTooth,
  isUniversalTooth,
  universalToFdi,
} from "@blueheartsworkshop/teeth-graph";
```

| Function           | Signature                                                                                   | Behaviour                                                                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `isFdiTooth`       | `(value: unknown) => value is FdiTooth`                                                     | `true` only for numbers present in the 52-tooth FDI table. Numeric strings such as `"11"` are rejected. Invalid examples: `19`, `50`, `86`.                                                                        |
| `isUniversalTooth` | `(value: unknown) => value is UniversalTooth`                                               | `true` only for canonical strings `"1"`–`"32"` and uppercase `"A"`–`"T"`. `"a"` is `false`.                                                                                                                        |
| `isPrimaryTooth`   | `(value: unknown) => value is PrimaryTooth`                                                 | Validates the FDI code first, then checks quadrant 5–8.                                                                                                                                                            |
| `getToothQuadrant` | `(tooth: FdiTooth) => Quadrant`                                                             | Returns `1                                                                                                                                                                                                         | 2   | 3   | 4`for both dentitions by subtracting 4 from primary quadrants 5–8. Example:`getToothQuadrant(65) === 2`. |
| `fdiToUniversal`   | `(tooth: FdiTooth) => UniversalTooth` or `(teeth: readonly FdiTooth[]) => UniversalTooth[]` | Lossless conversion. Array input preserves order and duplicates and returns a new array.                                                                                                                           |
| `universalToFdi`   | `(code: string) => FdiTooth \| undefined` or `(codes: readonly string[]) => FdiTooth[]`     | Uppercases input and does **not** trim spaces. Invalid single codes return `undefined`; invalid array entries are dropped. Example: `universalToFdi("a") === 55`, `universalToFdi(["8", "a"])` returns `[11, 55]`. |

### 1.2 Range and accessibility helpers

| Function                     | Signature                                                                                            | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `groupContiguousTeeth`       | `(teeth: readonly FdiTooth[], options?: ToothGroupOptions) => FdiTooth[][]`                          | Deduplicates into a `Set` and scans the four arches in `upperPermanent`, `lowerPermanent`, `upperPrimary`, `lowerPrimary` order. Groups may cross the midline inside one arch but never an arch/dentition boundary. `minLength` (default `1`), `maxLength` (default `Infinity`) and `exactLength` filter finished runs using inclusive bounds. `groupContiguousTeeth([21, 11, 11, 48])` returns `[[11, 21], [48]]`. |
| `formatToothRange`           | `(teeth: readonly FdiTooth[], notation?: DentalNotation) => string`                                  | Groups, splits runs at quadrant boundaries, sorts codes with `Intl.Collator("en", { numeric: true })`, and returns one `#` prefix with comma-separated singletons or hyphenated end codes. Returns `""` for no teeth. Example: `formatToothRange([12, 11, 21, 22]) === "#11-12,21-22"`; with `"UNIVERSAL"`: `"#7-8,9-10"`.                                                                                          |
| `describeTeethGraph`         | `(options?: Pick<ChartOptions, "notation" \| "selected" \| "missing" \| "supernumerary">) => string` | Builds the English default `aria-label`. Reads only those four fields — `statuses`, `dentition`, `layout`, `renderer`, `theme`, dimensions and colors are excluded. Example: `FDI dental chart. Selected: #11. Missing: none.` Appends ` Supernumerary: <labels>.` when `supernumerary` is non-empty.                                                                                                               |
| `formatSupernumerarySummary` | `(supernumerary?: readonly SupernumeraryTooth[]) => string`                                          | Returns `" Supernumerary: label1, label2."` in input order (falling back to `id` when `label` is absent) or `""` for an empty/absent list.                                                                                                                                                                                                                                                                          |

### 1.3 Grid layout and constants

```ts
import {
  AXIS_STROKE,
  CELL_HEIGHT,
  CELL_WIDTH,
  CHART_AXES,
  CHART_HEIGHT,
  CHART_VIEW_BOX,
  CHART_WIDTH,
  FONT_SIZE,
  buildFdiGridCells,
  getToothAtPoint,
} from "@blueheartsworkshop/teeth-graph";
```

| Constant         | Value                         | Meaning                                |
| ---------------- | ----------------------------- | -------------------------------------- |
| `CELL_WIDTH`     | `20`                          | Logical width of one grid column       |
| `CELL_HEIGHT`    | `40`                          | Logical height of one grid row         |
| `CHART_WIDTH`    | `320`                         | 16 columns × 20                        |
| `CHART_HEIGHT`   | `80`                          | 2 rows × 40 (upper row 0, lower row 1) |
| `FONT_SIZE`      | `24`                          | FDI glyph font size in view-box units  |
| `AXIS_STROKE`    | `1.5`                         | Stroke width of the midline axes       |
| `CHART_VIEW_BOX` | `"0 0 320 80"`                | Shared SVG `viewBox`                   |
| `CHART_AXES`     | `"M 0 40 H 320 M 160 0 V 80"` | Horizontal and vertical midline path   |

| Function            | Signature                                                                          | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `buildFdiGridCells` | `(selected?: readonly FdiTooth[], missing?: readonly FdiTooth[]) => FdiGridCell[]` | Skips invalid codes. Applies valid selections first, then missing. Missing overrides selection at the same position; between selections at the same position a primary tooth overrides a permanent tooth. Repeated missing entries at one position use the last entry. Returns cells sorted by row then column. Permanent glyphs are the position digit, primary glyphs are `A`–`E`, missing is `×` (`kind` is `"missing"`). |
| `getToothAtPoint`   | `(x: number, y: number, dentition?: Dentition) => FdiTooth \| undefined`           | Accepts only finite `0 ≤ x < 320`, `0 ≤ y < 80`. Column is `floor(x / 20)`; `y < 40` is upper arch. Defaults to `"permanent"`. For `"primary"`, columns 3–12 map to the centered primary arch and edge columns return `undefined`. Example: `getToothAtPoint(0, 0) === 18`; `getToothAtPoint(0, 0, "primary") === undefined`.                                                                                                |

`FdiGridCell` fields: `key` (`"row:col"`), `tooth`, `col` (0–15), `row` (0–1), `x`, `y` (glyph centre), `symbol`, `kind` (`"permanent" | "primary" | "missing"`).

### 1.4 Chart and Canvas helpers

| Function             | Signature                                                                                                                           | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `chartPresentation`  | `(options: ChartOptions, interactive: boolean) => { surface, glyphSize, width, height, label, color, backgroundColor, fontFamily }` | Resolves the actual surface. FDI uses the requested renderer (`"svg"` default). Universal becomes `"text"` unless `renderer === "svg"` **and** interactive. `glyphSize` is `24` for FDI and `14` for Universal. `width`/`height` default to `160`/`40` for SVG and Canvas and are `undefined` for text. `label` is `options.ariaLabel ?? describeTeethGraph(options)`. Colors fall back to `var(--tg-fg, #171717)` / `var(--tg-bg, transparent)`; font family is `var(--tg-font-family, ui-monospace, monospace)`. |
| `chartCells`         | `(options: ChartOptions, interactive: boolean) => { cells: FdiGridCell[]; targets: ChartTarget[] }`                                 | When non-interactive, returns `targets: []` and FDI glyphs. When interactive, creates one transparent target for each of the 32 grid positions (present cells use their tooth; empty cells fall back to the permanent position tooth). Target fields: `key`, `x`, `y`, `tooth`, `label` (`Tooth <code>[, missing]`), `pressed` (`true` only for selected/non-missing cells). In Universal mode cell symbols become Universal codes (except missing `×`) and labels use Universal codes.                            |
| `universalChartText` | `(options: ChartOptions) => string`                                                                                                 | `formatToothRange(selected ?? [], "UNIVERSAL")`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `activateTooth`      | `(event: Pick<KeyboardEvent, "key" \| "preventDefault">, activate: () => void) => void`                                             | Calls `preventDefault()` and `activate()` for `Enter` or Space (`" "`); ignores other keys.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `renderFdiCanvas`    | `(options: FdiCanvasRenderOptions) => void`                                                                                         | Paints axes and glyphs once. Sets backing store to `round(width * dpr) × round(height * dpr)` (invalid dpr becomes `1`; defaults `width=320`, `height=80`, `foreground="#000000"`, `background="transparent"`). Skips drawing when the 2D context is `null` or either pixel dimension is `0`. Does not create hit targets.                                                                                                                                                                                         |
| `observeFdiCanvas`   | `(canvas: HTMLCanvasElement, options: Pick<ChartOptions, "selected" \| "missing">) => () => void`                                   | Draws immediately from computed CSS `width`, `height`, `color`, then redraws on `ResizeObserver` (when available) and window `resize`. Returns a cleanup function; returns a no-op when the canvas has no owning `window`.                                                                                                                                                                                                                                                                                         |

```ts
import { observeFdiCanvas, renderFdiCanvas } from "@blueheartsworkshop/teeth-graph";
import "@blueheartsworkshop/teeth-graph/styles.css";

const canvas = document.querySelector<HTMLCanvasElement>("#chart")!;
// Explicit one-shot HiDPI paint (CSS 320×80, backing store 640×160 at DPR 2)
renderFdiCanvas({ canvas, width: 320, height: 80, devicePixelRatio: 2, selected: [11], missing: [48] });

// Or keep it in sync with CSS size and color
const stop = observeFdiCanvas(canvas, { selected: [11], missing: [48] });
// later: stop();
```

### 1.5 Anatomical model

```ts
import { buildAnatomicalChart, getToothKind } from "@blueheartsworkshop/teeth-graph";
```

| Function               | Signature                                                    | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getToothKind`         | `(tooth: FdiTooth) => ToothKind`                             | Position 1–2 → `"incisor"`, 3 → `"canine"`, 4–5 → `"premolar"` for permanent teeth and `"molar"` for primary teeth, 6–8 → `"molar"`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `buildAnatomicalChart` | `(options?: AnatomicalChartOptions) => AnatomicalChartModel` | DOM-free model for the 2D SVG odontogram. Defaults: `layout="arch"`, `dentition="permanent"`, `notation="FDI"`, `selected=[]`, `missing=[]`, `statuses=undefined`, `supernumerary=[]`. Returns upper teeth before lower; mixed dentition returns 52 cells (`upper permanent`, `upper primary`, `lower permanent`, `lower primary`). View box is `0 0 640 460` for `arch`, `0 0 640 240` for `linear`, and `0 0 640 320` for `linear` + `mixed`. `missing` entries override `statuses[tooth]` with `"missing"`. Every cell stays in the model even when missing; `selected` is computed independently of missing. |

`AnatomicalToothCell` fields: `tooth`, `code` (notation-formatted), `kind`, `arch` (`"upper" | "lower"`), `primary`, `x`, `y`, `rotation` (degrees), `scaleX`, `scaleY` (negative on lower arch), `labelX`, `labelY`, `crownPath`, `detailPath`, `selected`, `missing`, `status`.

`AnatomicalSupernumeraryCell` fields: `id`, `label`, `arch`, `kind`, `side`, `x`, `y`, `rotation`, `scaleX`, `scaleY`, `labelX`, `labelY`, `crownPath`, `detailPath`, `selected`, `missing`, `status`, `source` (the original `SupernumeraryTooth`).

`AnatomicalChartModel` fields: `layout`, `width`, `height`, `viewBox`, `upperGumPath`, `lowerGumPath`, `teeth`, `supernumerary`.

```ts
const model = buildAnatomicalChart({ layout: "linear", dentition: "mixed", missing: [51], statuses: { 16: "caries" } });
model.viewBox; // "0 0 640 320"
model.teeth.length; // 52
model.teeth[0]?.tooth; // 18
```

### 1.6 Theme metadata and helpers

| Export                | Type / signature                                 | Notes                                                                                                                                                                                                                                       |
| --------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CHART_THEMES`        | `readonly ChartThemeMeta[]` (frozen array)       | Order: `default`, `clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`. Each entry has `id`, `label`, `colorScheme` (`"system" \| "light" \| "dark"`), `previewBg`, `previewFg`, `previewAccent`.                                 |
| `TOOTH_STATUS_COLORS` | `Readonly<Record<ToothStatus, string>>` (frozen) | `healthy #f4f1ea`, `caries #dc2626`, `filled #2563eb`, `crown #d97706`, `implant #7c3aed`, `root-canal #db2777`, `missing #94a3b8`, `impacted #0891b2`, `pontic #4f46e5`, `retained-root #92400e`. Used directly by 3D; 2D uses CSS tokens. |
| `getThemeClassName`   | `(theme: ChartTheme \| undefined) => string`     | Returns `""` for `undefined` or `"default"`, otherwise `tg--theme-<id>`.                                                                                                                                                                    |

```ts
import { CHART_THEMES, TOOTH_STATUS_COLORS, getThemeClassName } from "@blueheartsworkshop/teeth-graph";

CHART_THEMES.map((t) => t.id); // ["default", "clinical", "radiology", "pediatric", "high-contrast", "paper"]
getThemeClassName("clinical"); // "tg--theme-clinical"
TOOTH_STATUS_COLORS.caries; // "#dc2626"
```

### 1.7 Lookup constants

| Constant           | Type                                                                                     | Notes                                                                                                                                                          |
| ------------------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DENTAL_ARCHES`    | `{ upperPermanent, lowerPermanent, upperPrimary, lowerPrimary }` (readonly tuple arrays) | Each array runs patient right → patient left. Examples: `upperPermanent` starts `18, 17, …, 11, 21, …, 28`; `lowerPrimary` is `85, 84, 83, 82, 81, 71, …, 75`. |
| `UNIVERSAL_CODES`  | readonly tuple                                                                           | `"1"`–`"32"` followed by `"A"`–`"T"`.                                                                                                                          |
| `FDI_TO_UNIVERSAL` | `Readonly<Record<FdiTooth, UniversalTooth>>` (frozen)                                    | Direct code lookup.                                                                                                                                            |
| `UNIVERSAL_TO_FDI` | `Readonly<Record<UniversalTooth, FdiTooth>>` (frozen)                                    | Reverse code lookup.                                                                                                                                           |

See [Clinical charting](./clinical-charting.md) for the full FDI/Universal mapping and mixed-dentition placement.

### 1.8 Core types and option shapes

| Type                     | Definition summary                                                                                                                                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `FdiTooth`               | Union of 52 valid numeric two-digit FDI codes (permanent + primary)                                                                                                                                                |
| `UniversalTooth`         | Union of `"1"`–`"32"` and `"A"`–`"T"` strings                                                                                                                                                                      |
| `DentalNotation`         | `"FDI" \| "UNIVERSAL"` (display only; data is always FDI)                                                                                                                                                          |
| `Dentition`              | `"permanent" \| "primary" \| "mixed"`                                                                                                                                                                              |
| `ChartRenderer`          | `"svg" \| "canvas"`                                                                                                                                                                                                |
| `Quadrant`               | `1 \| 2 \| 3 \| 4`                                                                                                                                                                                                 |
| `ChartTheme`             | `"default" \| "clinical" \| "radiology" \| "pediatric" \| "high-contrast" \| "paper"`                                                                                                                              |
| `ToothStatus`            | `"healthy" \| "caries" \| "filled" \| "crown" \| "implant" \| "root-canal" \| "missing" \| "impacted" \| "pontic" \| "retained-root"`                                                                              |
| `ToothStatusMap`         | `Partial<Record<FdiTooth, ToothStatus>>`                                                                                                                                                                           |
| `ToothKind`              | `"incisor" \| "canine" \| "premolar" \| "molar"`                                                                                                                                                                   |
| `SupernumeraryKind`      | `"conical" \| "tuberculate" \| "supplemental" \| "odontoma"`                                                                                                                                                       |
| `SupernumerarySide`      | `"center" \| "buccal" \| "palatal" \| "lingual" \| "mesial" \| "distal"`                                                                                                                                           |
| `AnatomicalLayout`       | `"arch" \| "linear"`                                                                                                                                                                                               |
| `SupernumeraryTooth`     | `{ id: string; label?: string; arch: "upper" \| "lower"; between?: readonly [FdiTooth, FdiTooth]; near?: FdiTooth; side?: SupernumerarySide; kind?: SupernumeraryKind; status?: ToothStatus; selected?: boolean }` |
| `ToothGroupOptions`      | `{ exactLength?: number; minLength?: number; maxLength?: number }`                                                                                                                                                 |
| `ChartOptions`           | `{ notation?; renderer?; theme?; selected?; missing?; supernumerary?; width?; height?; foreground?; background?; ariaLabel? }`                                                                                     |
| `FdiCanvasRenderOptions` | `{ canvas: HTMLCanvasElement; width?; height?; devicePixelRatio?; foreground?; background?; selected?; missing? }`                                                                                                 |
| `AnatomicalChartOptions` | `{ layout?; dentition?; notation?; selected?; missing?; statuses?; supernumerary? }`                                                                                                                               |
| `ChartThemeMeta`         | `{ id: ChartTheme; label: string; colorScheme: "system" \| "light" \| "dark"; previewBg: string; previewFg: string; previewAccent: string }`                                                                       |

`ChartOptions` defaults: `notation="FDI"`, `renderer="svg"`, `width=160` for SVG/Canvas (unset for text), `height=40` for SVG/Canvas (unset for text), `foreground`/`background` from CSS tokens, `ariaLabel` generated by `describeTeethGraph`.

## 1.9 YAML/JSON Dental Chart Spec and Round-trip Serialization

This section documents the declarative YAML/JSON chart specification and round-trip serialization/deserialization helpers introduced in `0.2.0`.

### Spec file structure

The declarative chart spec is defined in `packages/core/src/spec/` and consists of a YAML or JSON object conforming to the JSON Schema Draft 2020-12 at `packages/core/schema/teeth-chart-spec.schema.json`. A minimal spec looks like:

```yaml
notation: "FDI"
dentition: "permanent"
selected: [11, 21]
missing: [48]
statuses:
  16: "caries"
  26: "crown"
supernumerary:
  - id: "mesiodens"
    arch: "upper"
    between: [11, 21]
    kind: "conical"
```

### Core validation and creation

- **`validateTeethChartSpec(spec: unknown): validates that the spec conforms to the JSON Schema, returning a typed spec object or throwing.**
- **`createTeethChartFromSpec(spec: ChartSpec):` builds an `AnatomicalChartModel` from a validated spec, applying `notation`, `dentition`, `selected`, `missing`, `statuses`, and `supernumerary`.**
- **`serializeTeethChartSpec(model: AnatomicalChartModel):` converts a chart model back into a plain JS object suitable for storage or transmission.**
- **`TeethChartSpecError`: thrown when a spec fails validation. Contains `path`, `message`, and `validation` properties detailing which schema keyword failed.**

### JSON Schema Draft 2020-12

The schema at `packages/core/schema/teeth-chart-spec.schema.json` defines valid fields:

- `notation`: `"FDI"` or `"UNIVERSAL"`
- `dentition`: `"permanent"`, `"primary"`, or `"mixed"`
- `selected`: array of valid FDI tooth codes
- `missing`: array of valid FDI tooth codes
- `statuses`: partial map of FDI codes to `ToothStatus`
- `supernumerary`: array of `SupernumeraryTooth` objects (with `id`, `label`, `arch`, `kind`, `between`, `near`, `side`, `status`)
- Additional constraints: at least one of `selected`/`missing` must be present; `supernumerary` items require `id` and `arch`; `kind` must be one of `conical`, `tuberculate`, `supplemental`, `odontoma`

### `./spec` export and root re-exports

The `./spec` subpath exports the spec-related types and functions:

```ts
import {
  validateTeethChartSpec,
  createTeethChartFromSpec,
  serializeTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph/spec";
import type { ChartSpec, TeethChartSpecError } from "@blueheartsworkshop/teeth-graph/spec";
```

The root `@blueheartsworkshop/teeth-graph` re-exports these for convenience:

```ts
import {
  validateTeethChartSpec,
  createTeethChartFromSpec,
  serializeTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph";
```

See the [Core API reference](#1-core-) for the full type definition of `ChartSpec`.

## 2. React — `@blueheartsworkshop/teeth-graph-react`

```sh
pnpm add @blueheartsworkshop/teeth-graph-react
```

Peers: `react >=18`, `react-dom >=18`. Subpaths: `.` and `./styles.css` (import once in your app entry). Exports: all Core exports plus `TeethGraph`, `TeethGraphProps`, `AnatomicalTeethGraph`, `AnatomicalTeethGraphProps`, `FdiTeethGraph`, `FdiTeethGraphProps`, `UniversalTeethGraph`, `UniversalTeethGraphProps`. `AnatomicalTeethGraph` exists only in the React package; Vue, Svelte and WC expose grid charts only (use Core `buildAnatomicalChart` if you need to render the model yourself).

### `TeethGraph`

`TeethGraphProps extends ChartOptions` plus:

| Prop                   | Type                                  | Notes                                                                                                                                                   |
| ---------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `className`            | `string`                              | Appended to `tg` and the theme class                                                                                                                    |
| `style`                | `CSSProperties`                       | Merged after base color/background/font styles                                                                                                          |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | Providing it makes SVG grids interactive (`role="group"`, 32 focusable targets). Ignored for Canvas/text. Purely controlled: update `selected` yourself |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | Turns badge list into buttons; receives the original object                                                                                             |

`theme` is consumed here via `getThemeClassName(theme)`. `FdiTeethGraph` and `UniversalTeethGraph` wrap `TeethGraph` with `notation` fixed and props typed as `Omit<TeethGraphProps, "notation">`.

```tsx
import { TeethGraph, type FdiTooth } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";
import { useState } from "react";

export function Chart() {
  const [selected, setSelected] = useState<FdiTooth[]>([11, 21]);
  const toggle = (tooth: FdiTooth) =>
    setSelected((list) => (list.includes(tooth) ? list.filter((t) => t !== tooth) : [...list, tooth]));

  return (
    <TeethGraph
      notation="UNIVERSAL"
      renderer="svg"
      theme="clinical"
      selected={selected}
      missing={[48]}
      supernumerary={[{ id: "mesiodens", label: "Mesiodens", arch: "upper", between: [11, 21] }]}
      onToothClick={toggle}
      onSupernumeraryClick={(tooth) => console.log(tooth.id)}
    />
  );
}
```

### `AnatomicalTeethGraph`

Standalone props (does **not** extend `ChartOptions`):

| Prop                   | Type                                  | Default                     | Notes                                                                                                |
| ---------------------- | ------------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `layout`               | `"arch" \| "linear"`                  | `"arch"`                    | `arch` horseshoe or `linear` crown+root rows                                                         |
| `dentition`            | `"permanent" \| "primary" \| "mixed"` | `"permanent"`               | `mixed` renders 52 teeth                                                                             |
| `notation`             | `"FDI" \| "UNIVERSAL"`                | `"FDI"`                     | Label format only; `selected`/`missing`/`statuses`/callbacks stay FDI                                |
| `theme`                | `ChartTheme`                          | `"default"`                 | Adds `tg--theme-<id>` to the SVG                                                                     |
| `selected`             | `readonly FdiTooth[]`                 | —                           | Sets `aria-pressed` and selection styling                                                            |
| `missing`              | `readonly FdiTooth[]`                 | —                           | Overrides `statuses` for those teeth; renders dashed crown + ×                                       |
| `statuses`             | `ToothStatusMap`                      | —                           | 9 clinical statuses plus `healthy`                                                                   |
| `supernumerary`        | `readonly SupernumeraryTooth[]`       | —                           | Drawn in SVG in input order                                                                          |
| `width`                | `number \| string`                    | model `640`                 | Passed to SVG `width`                                                                                |
| `height`               | `number \| string`                    | model `460` / `240` / `320` | Passed to SVG `height`                                                                               |
| `ariaLabel`            | `string`                              | `describeTeethGraph(...)`   | Does not include `statuses` or `dentition` unless overridden                                         |
| `className`            | `string`                              | —                           | Appended to `tg tg-anatomical [theme]`                                                               |
| `style`                | `CSSProperties`                       | —                           | SVG inline style                                                                                     |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | —                           | Makes tooth groups focusable buttons                                                                 |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | —                           | Makes supernumerary groups focusable buttons; setting only this also switches root role to `"group"` |

```tsx
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";

<AnatomicalTeethGraph
  layout="linear"
  dentition="mixed"
  theme="pediatric"
  selected={[11]}
  missing={[55]}
  statuses={{ 16: "caries", 26: "crown", 36: "implant", 46: "filled" }}
  onToothClick={(tooth) => console.log(tooth)}
/>;
```

All 2D React components are controlled; they never mutate selection or status data themselves.

## 3. Vue — `@blueheartsworkshop/teeth-graph-vue`

```sh
pnpm add @blueheartsworkshop/teeth-graph-vue
```

Peer: `vue ^3.5.0`. Subpaths: `.` and `./styles.css`. Exports: Core exports plus `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` (no `AnatomicalTeethGraph`). Components use kebab-case event listeners in templates (`@tooth-click`, `@supernumerary-click`) and emit camelCase events (`toothClick`, `supernumeraryClick`). No `theme` prop.

| Component             | Props                                                                                                                      | Notes                                                                                                                                                                                                           |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TeethGraph`          | `notation`, `renderer`, `selected`, `missing`, `supernumerary`, `width`, `height`, `foreground`, `background`, `ariaLabel` | `inheritAttrs: false`; fallthrough attrs (`class`, `style`, etc.) are merged onto the chart element, not the badge strip. `renderer` defaults to `"svg"`; `width`/`height` default to `160`/`40` for SVG/Canvas |
| `FdiTeethGraph`       | Same grid props except `notation`                                                                                          | Fixes `notation="FDI"`                                                                                                                                                                                          |
| `UniversalTeethGraph` | Same grid props except `notation`                                                                                          | Fixes `notation="UNIVERSAL"`                                                                                                                                                                                    |

| Emitted event (camelCase) | Template listener      | Payload                                       |
| ------------------------- | ---------------------- | --------------------------------------------- |
| `toothClick`              | `@tooth-click`         | `tooth: FdiTooth`                             |
| `supernumeraryClick`      | `@supernumerary-click` | `tooth: SupernumeraryTooth` (original object) |

Interactivity is enabled only when the corresponding listener is present. `selected`, `missing` and `supernumerary` take arrays as props; plain HTML attribute arrays are not parsed. For theming, add `getThemeClassName(theme)` to `class` or style `.tg` directly.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { TeethGraph, getThemeClassName, type FdiTooth } from "@blueheartsworkshop/teeth-graph-vue";
import "@blueheartsworkshop/teeth-graph-vue/styles.css";

const selected = ref<FdiTooth[]>([11, 21]);
const toggle = (tooth: FdiTooth) =>
  (selected.value = selected.value.includes(tooth)
    ? selected.value.filter((t) => t !== tooth)
    : [...selected.value, tooth]);
const themeClass = getThemeClassName("clinical");
</script>

<template>
  <TeethGraph
    :class="themeClass"
    :selected="selected"
    :missing="[48]"
    :supernumerary="[{ id: 'mesiodens', arch: 'upper', between: [11, 21] }]"
    @tooth-click="toggle"
    @supernumerary-click="(tooth) => console.log(tooth.id)"
  />
</template>
```

## 4. Svelte — `@blueheartsworkshop/teeth-graph-svelte`

```sh
pnpm add @blueheartsworkshop/teeth-graph-svelte
```

Peer: `svelte ^5.20.0`. Subpaths: `.` and `./styles.css`. Export conditions: `svelte` → `dist/index.svelte.js`, `node` → `dist/index.server.js`, default → `dist/index.js`. Exports: Core exports plus `TeethGraph` and type `TeethGraphProps`. No `AnatomicalTeethGraph`; no `theme` prop.

`TeethGraphProps extends ChartOptions` plus:

| Prop                   | Type                                  | Notes                                                                                  |
| ---------------------- | ------------------------------------- | -------------------------------------------------------------------------------------- |
| `class`                | `string`                              | Appended to `tg`                                                                       |
| `style`                | `string`                              | Raw CSS declarations appended after the base color/background/font-family declarations |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | Enables SVG interaction                                                                |
| `supernumerary`        | `readonly SupernumeraryTooth[]`       | Badge list after the chart                                                             |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | Turns badges into buttons                                                              |

Canvas painting runs in `$effect` after mount; server rendering produces SVG/text markup. The Svelte Canvas has fallback child text equal to the accessible label (`{view.label}`), unlike React/Vue/WC Canvas elements. Apply a theme class with `class={getThemeClassName(theme)}`.

```svelte
<script lang="ts">
  import { TeethGraph, getThemeClassName, type FdiTooth } from "@blueheartsworkshop/teeth-graph-svelte";
  import "@blueheartsworkshop/teeth-graph-svelte/styles.css";

  let selected = $state<FdiTooth[]>([11, 21]);
  const toggle = (tooth: FdiTooth) =>
    (selected = selected.includes(tooth) ? selected.filter((t) => t !== tooth) : [...selected, tooth]);
</script>

<TeethGraph
  class={getThemeClassName("clinical")}
  notation="UNIVERSAL"
  {selected}
  missing={[48]}
  onToothClick={toggle}
/>
```

## 5. Web Component — `@blueheartsworkshop/teeth-graph-wc`

```sh
pnpm add @blueheartsworkshop/teeth-graph-wc
```

No framework peers. Subpaths: `.` and `./styles.css`. Exports: Core exports plus `defineTeethGraph` and `TeethGraphElement`. No `AnatomicalTeethGraph`; no `theme` attribute.

| Export              | Signature / description                                                                                                                                                                                                                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineTeethGraph`  | `(tagName = "teeth-graph") => void`. No-op when `customElements` is absent (SSR) or the tag is already registered. Non-default tag names register a separate subclass                                                                                                 |
| `TeethGraphElement` | Custom element class rendering a grid chart and optional supernumerary strip in light DOM. `static observedAttributes = ["notation", "renderer", "selected", "missing", "supernumerary", "width", "height", "foreground", "background", "interactive", "aria-label"]` |

Properties / attributes:

| Name                       | Kind        | Type / parsing         | Notes                                                                                                                                                                           |
| -------------------------- | ----------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `notation`                 | attr + prop | `"FDI" \| "UNIVERSAL"` | Attribute is uppercased; anything except `"UNIVERSAL"` is FDI                                                                                                                   |
| `renderer`                 | attr + prop | `"svg" \| "canvas"`    | Exactly `"canvas"` selects Canvas                                                                                                                                               |
| `selected`                 | attr + prop | `FdiTooth[]`           | Attribute splits on `[\s,]+`, maps `Number`, filters with `isFdiTooth`. Property stores the array; changing the attribute clears the property override                          |
| `missing`                  | attr + prop | `FdiTooth[]`           | Same parsing rules as `selected`                                                                                                                                                |
| `supernumerary`            | attr + prop | `SupernumeraryTooth[]` | Attribute is JSON; invalid JSON becomes `[]`; entries require string `id` and `arch` of `"upper"` or `"lower"`                                                                  |
| `width`, `height`          | attr + prop | `number \| undefined`  | `parseFloat`; removes attribute when set to `undefined`                                                                                                                         |
| `foreground`, `background` | attr + prop | `string \| undefined`  | Inline CSS color overrides                                                                                                                                                      |
| `interactive`              | attr + prop | `boolean`              | Attribute presence; enables SVG click/keyboard targets                                                                                                                          |
| `aria-label`               | attr        | `string`               | Also passed as `ariaLabel` to the chart. If present without a host `role`, the host gets `role="group"` (and that added role is not removed when `aria-label` is later removed) |

Events (both `CustomEvent`, `bubbles: true`, `composed: true`):

| Event                 | `detail`                        | When                                                                                                                    |
| --------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `tooth-click`         | `{ tooth: FdiTooth }`           | `interactive` + SVG target activated by click, `Enter` or Space                                                         |
| `supernumerary-click` | `{ tooth: SupernumeraryTooth }` | Interactive badge button clicked (the badge `<button>` uses native click; keyboard activation follows button semantics) |

After re-rendering, the element restores focus to the target with the same `data-tooth` or `data-supernumerary-id`. There is no `theme` attribute or property. The rendered chart root is a light DOM `.tg` element that is replaced on each render, so style it from your CSS with tokens (e.g. `teeth-graph .tg { --tg-fg: #0f2942; --tg-bg: #f0f7ff; }`) or use Core `getThemeClassName(theme)` only when rendering your own Core markup.

```html
<script type="module">
  import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
  import "@blueheartsworkshop/teeth-graph-wc/styles.css";
  defineTeethGraph();
  document.addEventListener("tooth-click", (event) => console.log(event.detail.tooth));
</script>

<teeth-graph notation="UNIVERSAL" selected="11 21" missing="48" interactive></teeth-graph>
```

## 6. 3D — `@blueheartsworkshop/teeth-graph-3d`

```sh
pnpm add @blueheartsworkshop/teeth-graph-3d three
```

Peers: `three >=0.160.0` (required), `react ^18.0.0 || ^19.0.0` (optional, only for `./react`). Runtime: browser with WebGL 2 and `ResizeObserver`. No stylesheet entry. Subpaths: `.`, `./react`, `./dental-arch.glb`.

| Export                                                                                    | Package / signature                                                                      | Description                                                                                                                                        |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createTeethGraph3D`                                                                      | `.`: `(container: HTMLElement, initial?: TeethGraph3DOptions) => TeethGraph3DController` | Inserts a WebGL Canvas in `container` and starts loading the GLB. WebGL initialization errors throw synchronously; GLB load errors go to `onError` |
| `getDefaultDentalArchModelUrl`                                                            | `.`: `() => string`                                                                      | `new URL("../assets/dental-arch.glb", import.meta.url).href`                                                                                       |
| `TeethGraph3D`                                                                            | `./react`: React component                                                               | SSR-safe container `<div>` with `role="img"` and `aria-label`; scene is created on mount                                                           |
| `TeethGraph3DState`, `TeethGraph3DOptions`, `TeethGraph3DController`, `TeethGraph3DProps` | types                                                                                    | Described below                                                                                                                                    |

### `TeethGraph3DOptions` (state + construction-only fields)

| Field                  | Type                                          | Default         | Notes                                                                                                                                      |
| ---------------------- | --------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `selected`             | `readonly FdiTooth[]`                         | `[]`            | Selection color overrides status color; shape changes from `impacted`/`retained-root` still apply                                          |
| `missing`              | `readonly FdiTooth[]`                         | `[]`            | Hides mesh and removes it from raycasting. `statuses[tooth] = "missing"` does **not** hide a 3D tooth; it uses the default enamel material |
| `statuses`             | `ToothStatusMap`                              | `{}`            | Colors visible teeth using `TOOTH_STATUS_COLORS`                                                                                           |
| `supernumerary`        | `readonly SupernumeraryTooth[]`               | —               | Array reference change rebuilds meshes; `status: "missing"` skips mesh creation                                                            |
| `dentition`            | `Dentition`                                   | `"permanent"`   | `"mixed"` shows 32 permanent + 20 primary and shifts all primary teeth inward consistently, even when a successor is `missing`             |
| `jawOpen`              | `number`                                      | `0.25`          | Clamped to `0–1`, sets `lower_jaw.rotation.x = clamp * 0.42` rad                                                                           |
| `theme`                | `ChartTheme`                                  | `"default"`     | Sets scene background (`THEME_SCENE_BG`) and selection color (`THEME_SELECTED_COLOR`)                                                      |
| `background`           | `string`                                      | —               | Three.js color string overriding the theme background                                                                                      |
| `modelUrl`             | `string`                                      | bundled GLB URL | Construction-only                                                                                                                          |
| `onToothClick`         | `(tooth: FdiTooth) => void`                   | —               | Construction-only; pointer down/up travel must be ≤ 5 CSS px                                                                               |
| `onToothHover`         | `(tooth: FdiTooth \| null) => void`           | —               | Construction-only; fires only when the hovered tooth changes                                                                               |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void`         | —               | Construction-only                                                                                                                          |
| `onSupernumeraryHover` | `(tooth: SupernumeraryTooth \| null) => void` | —               | Construction-only                                                                                                                          |
| `onLoad`               | `() => void`                                  | —               | Construction-only; after model added and state applied                                                                                     |
| `onError`              | `(error: unknown) => void`                    | —               | Construction-only; GLB loader failure only                                                                                                 |

### `TeethGraph3DController`

| Method                              | Behaviour                                                                                                                                                                                                                                                  |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setState(next: TeethGraph3DState)` | Shallow-merges provided fields; omitted fields keep current values; explicit `undefined` falls back to scene defaults (for `jawOpen`, `0.25`). Rebuilds supernumerary meshes only when the `supernumerary` reference changes. Safe/no-op after `dispose()` |
| `resetCamera()`                     | Restores camera `(0, 0.42, 3.35)` and OrbitControls target `(0, 0, 0.05)`                                                                                                                                                                                  |
| `dispose()`                         | Stops animation loop, removes listeners/observer, disposes controls, environment/PMREM, shadows, supernumerary meshes, model geometries/materials, textures and renderer, removes Canvas. Idempotent; in-flight load callbacks are ignored after disposal  |

### `TeethGraph3D` (React subpath)

`TeethGraph3DProps extends TeethGraph3DOptions` plus:

| Prop        | Type               | Default                        | Notes                                                                                     |
| ----------- | ------------------ | ------------------------------ | ----------------------------------------------------------------------------------------- |
| `width`     | `number \| string` | `"100%"`                       | Container CSS width                                                                       |
| `height`    | `number \| string` | `360`                          | Container CSS height (px when number)                                                     |
| `className` | `string`           | —                              | Appended to `tg-3d`                                                                       |
| `style`     | `CSSProperties`    | —                              | Overrides container styles (`position: relative`, `overflow: hidden`, `borderRadius: 10`) |
| `ariaLabel` | `string`           | `"Interactive 3D dental arch"` | Container `aria-label`                                                                    |

State props update the live controller through `setState`; callbacks always invoke the latest prop value; changing `modelUrl` disposes and recreates the WebGL viewer. WebGL init exceptions are not caught by the wrapper.

```tsx
import { TeethGraph3D } from "@blueheartsworkshop/teeth-graph-3d/react";

<TeethGraph3D
  selected={[11, 21]}
  missing={[48]}
  statuses={{ 16: "caries", 26: "crown" }}
  supernumerary={[{ id: "extra-1", arch: "upper", near: 21, side: "palatal", kind: "conical" }]}
  dentition="mixed"
  jawOpen={0.4}
  theme="radiology"
  height={400}
  onToothClick={(tooth) => console.log(tooth)}
  onError={(error) => console.error(error)}
/>;
```

See the [3D guide](./3d.md) for GLB hosting, custom models, performance and lifecycle details.

## 7. Cross-package behaviour summary

| Capability                | Core                                   | React                  | Vue              | Svelte           | WC               | 3D                                                |
| ------------------------- | -------------------------------------- | ---------------------- | ---------------- | ---------------- | ---------------- | ------------------------------------------------- |
| Exports all Core APIs     | ✓                                      | ✓                      | ✓                | ✓                | ✓                | — (import Core separately to share helpers/types) |
| Grid chart                | helpers                                | `TeethGraph`           | `TeethGraph`     | `TeethGraph`     | `<teeth-graph>`  | —                                                 |
| Anatomical chart          | `buildAnatomicalChart`                 | `AnatomicalTeethGraph` | —                | —                | —                | —                                                 |
| `theme` prop              | metadata                               | ✓                      | use class/tokens | use class/tokens | use class/tokens | ✓                                                 |
| Supernumerary badge strip | summary helper                         | ✓                      | ✓                | ✓                | ✓                | meshes in 3D                                      |
| HiDPI Canvas              | `renderFdiCanvas` / `observeFdiCanvas` | ✓                      | ✓                | ✓                | ✓                | WebGL, DPR capped at 2                            |
