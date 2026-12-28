# @blueheartsworkshop/teeth-graph-react

[한국어](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/react/README.ko.md)

Dental charts and tooth numbering for React: a compact grid chart (SVG, Canvas or text) and a 2D anatomical odontogram.

## Install

```sh
pnpm add @blueheartsworkshop/teeth-graph-react
```

| Requirement       | Value                             |
| ----------------- | --------------------------------- |
| Peer dependencies | `react >=18`, `react-dom >=18`    |
| Dependency        | `@blueheartsworkshop/teeth-graph` |
| Module format     | ESM only                          |
| Subpaths          | `.`, `./styles.css`               |

Import the stylesheet once in your app entry:

```ts
import "@blueheartsworkshop/teeth-graph-react/styles.css";
```

## Controlled example

The components hold no selection state. You own it and update it in `onToothClick`.

```tsx
import { AnatomicalTeethGraph, TeethGraph, type FdiTooth } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";
import { useState } from "react";

export function DentalChart() {
  const [selected, setSelected] = useState<FdiTooth[]>([11, 21]);
  const toggle = (tooth: FdiTooth) =>
    setSelected((prev) => (prev.includes(tooth) ? prev.filter((t) => t !== tooth) : [...prev, tooth]));

  return (
    <>
      <TeethGraph selected={selected} missing={[48]} width={320} height={80} onToothClick={toggle} />
      <AnatomicalTeethGraph
        theme="clinical"
        selected={selected}
        missing={[18, 48]}
        statuses={{ 16: "caries", 26: "crown", 36: "implant", 46: "filled" }}
        onToothClick={toggle}
      />
    </>
  );
}
```

### Read-only surfaces

```tsx
<TeethGraph renderer="canvas" selected={[11, 21]} width={320} height={80} />
<UniversalTeethGraph selected={[11, 12, 13, 21]} /> {/* renders "#6-8,9" */}
```

## Components

Exports: `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph`, `AnatomicalTeethGraph`, and the prop types `TeethGraphProps`, `FdiTeethGraphProps`, `UniversalTeethGraphProps`, `AnatomicalTeethGraphProps`. Every core export is re-exported as well.

### `TeethGraph`

Props (`TeethGraphProps extends ChartOptions`). All are optional.

| Prop                   | Type                                  | Default                     | Description                                    |
| ---------------------- | ------------------------------------- | --------------------------- | ---------------------------------------------- |
| `notation`             | `"FDI" \| "UNIVERSAL"`                | `"FDI"`                     | Display notation. Data and callbacks stay FDI. |
| `renderer`             | `"svg" \| "canvas"`                   | `"svg"`                     | Canvas is read-only.                           |
| `theme`                | `ChartTheme`                          | —                           | Adds `tg--theme-<id>`.                         |
| `selected`             | `readonly FdiTooth[]`                 | none                        | Selected teeth.                                |
| `missing`              | `readonly FdiTooth[]`                 | none                        | Shown as `×`; wins over `selected` in a cell.  |
| `width`                | `number`                              | `160`                       | Unset on the text surface.                     |
| `height`               | `number`                              | `40`                        | Unset on the text surface.                     |
| `foreground`           | `string`                              | `var(--tg-fg, #171717)`     | CSS color.                                     |
| `background`           | `string`                              | `var(--tg-bg, transparent)` | CSS color.                                     |
| `ariaLabel`            | `string`                              | generated                   | Accessible name.                               |
| `className`            | `string`                              | —                           | Appended to `tg`.                              |
| `style`                | `CSSProperties`                       | —                           | Overrides the built-in inline styles.          |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | —                           | Makes SVG cells interactive.                   |
| `supernumerary`        | `readonly SupernumeraryTooth[]`       | none                        | Listed after the chart, with any renderer.     |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | —                           | Turns each list entry into a button.           |

The grid `TeethGraph` has no `dentition` prop: permanent and primary FDI codes can be passed together. Use `AnatomicalTeethGraph` with `dentition="mixed"` to draw both dentitions separately.

Rendered surface:

| Condition                             | Element                                                                     |
| ------------------------------------- | --------------------------------------------------------------------------- |
| `notation="FDI"`, `renderer="svg"`    | `<svg>`                                                                     |
| `notation="FDI"`, `renderer="canvas"` | `<canvas>`                                                                  |
| `UNIVERSAL`, SVG with `onToothClick`  | `<svg>` with per-tooth codes                                                |
| `UNIVERSAL`, any other case           | `<span>` with the range of `selected` (`missing` appears only in the label) |

### `FdiTeethGraph` / `UniversalTeethGraph`

`FdiTeethGraphProps` and `UniversalTeethGraphProps` are `Omit<TeethGraphProps, "notation">`. Each renders `TeethGraph` with the notation fixed.

### `AnatomicalTeethGraph`

Always renders SVG.

| Prop                   | Type                                  | Default                                | Description                                          |
| ---------------------- | ------------------------------------- | -------------------------------------- | ---------------------------------------------------- |
| `layout`               | `"arch" \| "linear"`                  | `"arch"`                               | Horseshoe or two straight rows.                      |
| `dentition`            | `Dentition`                           | `"permanent"`                          | 32, 20 (`"primary"`) or 52 (`"mixed"`) teeth.        |
| `supernumerary`        | `readonly SupernumeraryTooth[]`       | none                                   | Supernumerary teeth drawn in their arch.             |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | —                                      | Makes each supernumerary tooth a button.             |
| `notation`             | `DentalNotation`                      | `"FDI"`                                | Label notation.                                      |
| `theme`                | `ChartTheme`                          | —                                      | CSS theme preset.                                    |
| `selected`             | `readonly FdiTooth[]`                 | none                                   | Selected teeth.                                      |
| `missing`              | `readonly FdiTooth[]`                 | none                                   | Drawn with `×`; overrides `statuses`.                |
| `statuses`             | `ToothStatusMap`                      | none                                   | Clinical status colors.                              |
| `width`                | `number \| string`                    | `640`                                  | SVG `width`.                                         |
| `height`               | `number \| string`                    | `460` arch, `240` linear (`320` mixed) | SVG `height`.                                        |
| `ariaLabel`            | `string`                              | generated                              | Accessible name.                                     |
| `className`            | `string`                              | —                                      | Appended to `tg tg-anatomical`.                      |
| `style`                | `CSSProperties`                       | —                                      | Root inline style.                                   |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | —                                      | Makes every tooth, including missing ones, a button. |

## Accessibility

| State                     | Behaviour                                                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Without `onToothClick`    | Root `role="img"` with `aria-label`                                                                                     |
| With `onToothClick` (SVG) | Root `role="group"`; each target is `role="button"`, `tabIndex=0`, `aria-pressed`, activated by click, `Enter` or Space |

## SSR

All components render markup on the server. Canvas pixels are painted in an effect after mount. The package ships no `"use client"` directive: in the Next.js App Router, import it from your own Client Component.

```tsx
"use client";
import { TeethGraph } from "@blueheartsworkshop/teeth-graph-react";
```

## Known limitation

A canvas chart repaints when data, size or the `foreground` value changes. Switching only `theme` or a CSS variable does not repaint it until it is resized. Remount with `key={theme}`.

## Core re-exports

Everything from `@blueheartsworkshop/teeth-graph` is re-exported. See the [core API manual](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/core/README.md).

## See also

[Project README](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.md) · [Architecture](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.md) · [Accessibility](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.md) · [Troubleshooting](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.md) · [Docs Site](https://blueheartsworkshop.github.io/teeth-graph/) · [Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) · [Demo](https://blueheartsworkshop.github.io/teeth-graph/demo/) · [API](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.md) · [Frameworks](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.md) · [Theming](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.md) · [Clinical charting](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.md) · [3D](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.md)

## License

MIT
