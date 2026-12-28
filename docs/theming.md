[한국어](./theming.ko.md)

# Theming

![Theming tokens](./images/theming-tokens-en.svg)

2D charts are themed with CSS custom properties declared on the `.tg` element by [styles.css](../packages/core/src/styles.css). The 3D viewer does not read CSS; it takes `theme` and `background` options.

```ts
import "@blueheartsworkshop/teeth-graph-react/styles.css"; // or -vue, -svelte, -wc, or the core package
```

## Light and dark

The default theme declares `color-scheme: light dark` and uses `light-dark()`, so it follows the system setting. Force one with a class:

```tsx
<AnatomicalTeethGraph className="tg--dark" />;
```

`.tg` sets `color-scheme` itself, so setting it on an ancestor has no effect. The presets fix their own scheme and literal colors, and override `.tg--light` / `.tg--dark`.

## Presets

| `ChartTheme`    | Label            | Scheme | Class                     |
| --------------- | ---------------- | ------ | ------------------------- |
| `default`       | Default          | system | (none)                    |
| `clinical`      | Clinical EMR     | light  | `tg--theme-clinical`      |
| `radiology`     | Radiology Dark   | dark   | `tg--theme-radiology`     |
| `pediatric`     | Pediatric Pastel | light  | `tg--theme-pediatric`     |
| `high-contrast` | High Contrast    | dark   | `tg--theme-high-contrast` |
| `paper`         | Paper Print      | light  | `tg--theme-paper`         |

`CHART_THEMES` provides `id`, `label`, `colorScheme`, `previewBg`, `previewFg` and `previewAccent` for a theme picker. `getThemeClassName(id)` returns the class.

How each integration applies a preset:

| Integration   | Usage                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| React         | `theme="radiology"`                                                                                                      |
| Vue           | `class="tg--theme-radiology"`                                                                                            |
| Svelte        | `class="tg--theme-radiology"`                                                                                            |
| Web Component | No theme attribute, and the inner element's class is reset on every render. Override tokens with `teeth-graph .tg { … }` |
| Vanilla       | `element.classList.add("tg", getThemeClassName("radiology"))`                                                            |

## Token reference

`default` values are `light-dark(light, dark)` pairs.

| Token                  | default light / dark  | clinical  | radiology | pediatric | high-contrast | paper     |
| ---------------------- | --------------------- | --------- | --------- | --------- | ------------- | --------- |
| `--tg-fg`              | `#171717` / `#f5f5f5` | `#0f2942` | `#e2f1ff` | `#3b2f2f` | `#ffffff`     | `#1c1917` |
| `--tg-bg`              | `#fff` / `#151515`    | `#f0f7ff` | `#090f18` | `#fffaf2` | `#000000`     | `#faf8f3` |
| `--tg-axis`            | `currentcolor`        | `#0284c7` | `#38bdf8` | `#fb923c` | `#fde047`     | `#57534e` |
| `--tg-missing`         | `#a12832` / `#ff9b9d` | `#be123c` | `#fb7185` | `#e11d48` | `#ff4d6d`     | `#991b1b` |
| `--tg-primary`         | `#16576c` / `#9ddded` | `#0d9488` | `#2dd4bf` | `#0ea5e9` | `#22d3ee`     | `#3f6212` |
| `--tg-hover-bg`        | `#dbeafe` / `#243b58` | `#bae6fd` | `#16304c` | `#fed7aa` | `#333300`     | `#e7e5e4` |
| `--tg-focus-ring`      | `#164bad` / `#a7c7ff` | `#0369a1` | `#7dd3fc` | `#ea580c` | `#fde047`     | `#292524` |
| `--tg-tooth-fill`      | `#faf8f3` / `#2b313a` | `#ffffff` | `#172436` | `#fffefb` | `#111111`     | `#ffffff` |
| `--tg-tooth-stroke`    | `#64748b` / `#94a3b8` | `#38bdf8` | `#38bdf8` | `#f59e0b` | `#ffffff`     | `#44403c` |
| `--tg-gum-stroke`      | `#f3c6cc` / `#5b343c` | `#cbd5e1` | `#1e293b` | `#fecdd3` | `#52525b`     | `#d6d3d1` |
| `--tg-selected-fill`   | `#2563eb` / `#3b82f6` | `#0284c7` | `#0ea5e9` | `#f97316` | `#fde047`     | `#44403c` |
| `--tg-selected-stroke` | `#1d4ed8` / `#93c5fd` | `#0369a1` | `#bae6fd` | `#c2410c` | `#ffffff`     | `#1c1917` |

`--tg-font-family` (`ui-monospace, monospace`) is not overridden by any preset.

### Status tokens

Declared only on `.tg`; presets do not change them.

| Token                       | Value     | Applied to     |
| --------------------------- | --------- | -------------- |
| `--tg-status-caries`        | `#dc2626` | crown fill     |
| `--tg-status-filled`        | `#2563eb` | crown fill     |
| `--tg-status-crown`         | `#d97706` | crown fill     |
| `--tg-status-implant`       | `#7c3aed` | crown fill     |
| `--tg-status-root-canal`    | `#db2777` | crown fill     |
| `--tg-status-impacted`      | `#0891b2` | dashed outline |
| `--tg-status-pontic`        | `#4f46e5` | thick outline  |
| `--tg-status-retained-root` | `#92400e` | crown fill     |

There is no `--tg-status-healthy` or `--tg-status-missing`: healthy teeth use `--tg-tooth-fill`, missing teeth use `--tg-missing`. The outline colors of the filled statuses (caries, filled, crown, implant, root-canal, retained-root) are fixed in the stylesheet. Grid charts draw no status colors.

## Overriding tokens

Tokens are declared on `.tg` itself, so `:root` or ancestor values do not apply. Use a rule of higher specificity loaded after the library CSS:

```css
.my-chart.tg {
  --tg-selected-fill: #6d28d9;
  --tg-status-caries: #b91c1c;
}

/* Web Component */
teeth-graph .tg {
  --tg-fg: #e2f1ff;
  --tg-bg: #090f18;
}
```

The grid `foreground` / `background` options set inline colors that win over `--tg-fg` / `--tg-bg`. In Vue, Svelte and the Web Component the supernumerary badge strip is a sibling without `.tg`, so set the tokens on `.tg__supernumerary` too.

## TOOTH_STATUS_COLORS

| Status          | Color     |
| --------------- | --------- |
| `healthy`       | `#f4f1ea` |
| `caries`        | `#dc2626` |
| `filled`        | `#2563eb` |
| `crown`         | `#d97706` |
| `implant`       | `#7c3aed` |
| `root-canal`    | `#db2777` |
| `missing`       | `#94a3b8` |
| `impacted`      | `#0891b2` |
| `pontic`        | `#4f46e5` |
| `retained-root` | `#92400e` |

The object is frozen. It is the palette of the 3D viewer and a convenient source for legends; changing CSS tokens does not change it.

## Canvas theming

- `observeFdiCanvas` (used by the components) draws axes and all glyphs, including primary and missing ones, in the element's computed `color`. The background is the element's CSS background.
- `renderFdiCanvas` takes `foreground` (default `#000000`) and `background` (default `transparent`) directly.
- The font is fixed at `bold 24px ui-monospace, monospace` in the 320 × 80 space; `--tg-font-family` does not affect canvas glyphs.
- A theme or color scheme change alone does not repaint the canvas. Remount it (for example `key={theme}` in React) or trigger a redraw.

## 3D theming

| `theme`         | Scene background | Selection color |
| --------------- | ---------------- | --------------- |
| `default`       | `#f8fafc`        | `#2563eb`       |
| `clinical`      | `#eef6ff`        | `#0284c7`       |
| `radiology`     | `#070c14`        | `#38bdf8`       |
| `pediatric`     | `#fff8ee`        | `#f97316`       |
| `high-contrast` | `#000000`        | `#fde047`       |
| `paper`         | `#f5f2eb`        | `#44403c`       |

These values differ slightly from the CSS presets. `background` (a Three.js color string) replaces the scene background. The default theme does not follow the system color scheme.

Accessibility considerations are in [ACCESSIBILITY.md](./ACCESSIBILITY.md).
