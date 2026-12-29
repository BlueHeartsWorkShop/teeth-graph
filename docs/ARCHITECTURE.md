[한국어](./ARCHITECTURE.ko.md)

# Architecture

![Package architecture](./images/architecture-en.svg)

<a id="1-워크스페이스-의존성"></a>

## 1. Workspace dependencies

Arrows point from a consumer to the workspace package it depends on. There are six published packages; the two apps in this table are private.

```mermaid
flowchart LR
  React --> Core
  Vue --> Core
  Svelte --> Core
  WC["Web Component"] --> Core
  ThreeD["3D"] --> Core
  Demo --> Core & React & ThreeD
  Storybook --> Core & React & ThreeD
```

| Path              | Package name                             | Role and external runtime peers                                                                                        |
| ----------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `packages/core`   | `@blueheartsworkshop/teeth-graph`        | Numbering conversion, ranges, 2D models, Canvas, CSS. Zero runtime dependencies                                        |
| `packages/react`  | `@blueheartsworkshop/teeth-graph-react`  | Grid and anatomical SVG UI. React, React DOM `>=18`                                                                    |
| `packages/vue`    | `@blueheartsworkshop/teeth-graph-vue`    | Vue grid UI. Vue `^3.5.0`                                                                                              |
| `packages/svelte` | `@blueheartsworkshop/teeth-graph-svelte` | Svelte grid UI and server entry. Svelte `^5.20.0`                                                                      |
| `packages/wc`     | `@blueheartsworkshop/teeth-graph-wc`     | Light DOM `<teeth-graph>`. No external peers                                                                           |
| `packages/3d`     | `@blueheartsworkshop/teeth-graph-3d`     | 3D controller, `/react` wrapper, `/dental-arch.glb` asset. Three.js `>=0.160.0`, optional React `^18.0.0 \|\| ^19.0.0` |
| `apps/demo`       | `demo`                                   | Vite 2D/3D integration demo                                                                                            |
| `apps/storybook`  | `storybook`                              | Component, theme and utility scenarios                                                                                 |

## 2. ISO 3950 FDI ↔ ADA Universal

![FDI and Universal tooth map](./images/fdi-universal-map-en.svg)

FDI codes are two digits. The tens digit is the quadrant from the patient's point of view and the units digit is the position counted outward from the midline. Permanent quadrants 1, 2, 3 and 4 are upper right, upper left, lower left and lower right with positions 1–8. Primary teeth use quadrants 5, 6, 7 and 8 in the same order with positions 1–5. `getToothQuadrant` subtracts 4 from primary quadrants and returns `1 | 2 | 3 | 4`.

| `DENTAL_ARCHES` key | FDI array order (patient right → left) | Universal codes in the same order |
| ------------------- | -------------------------------------- | --------------------------------- |
| `upperPermanent`    | 18 → 11, 21 → 28                       | `"1"` → `"8"`, `"9"` → `"16"`     |
| `lowerPermanent`    | 48 → 41, 31 → 38                       | `"32"` → `"25"`, `"24"` → `"17"`  |
| `upperPrimary`      | 55 → 51, 61 → 65                       | `"A"` → `"E"`, `"F"` → `"J"`      |
| `lowerPrimary`      | 85 → 81, 71 → 75                       | `"T"` → `"P"`, `"O"` → `"K"`      |

This is a one-to-one mapping of 32 permanent and 20 primary teeth. Universal starts at the patient's right on the upper arch and at the left on the lower arch, so [constants.ts](../packages/core/src/constants.ts) reverses only the lower arrays when combining them with `UNIVERSAL_CODES`. `FDI_TO_UNIVERSAL` and `UNIVERSAL_TO_FDI` are frozen lookup tables.

- `isFdiTooth` accepts only numbers in the table and `isUniversalTooth` only strings in the table. FDI `19`, `50`, `86` and the string `"11"` are not valid FDI values. `isPrimaryTooth` validates FDI first, then checks the quadrant.
- `fdiToUniversal` converts type-checked `FdiTooth` values or arrays; guard external input first. `universalToFdi` upper-cases input and does not trim whitespace. A single invalid code yields `undefined`; invalid codes in an array are dropped. So `isUniversalTooth("a")` is `false` while `universalToFdi("a")` is `55`.
- `groupContiguousTeeth` de-duplicates input with a `Set` and walks the four arches separately, closing a run at each unselected position. `minLength` (default 1), `maxLength` (default `Infinity`) and optional `exactLength` all apply to completed runs. Runs crossing the midline are kept at this stage.
- `formatToothRange` splits each run at the first quadrant boundary, then applies the notation. Codes within a run and run start codes are sorted with `Intl.Collator("en", { numeric: true })`. A single tooth is its code, several are the two end codes joined by a hyphen, and the whole result has one `#` and commas. For example `[22, 11, 21, 12, 11]` is `#11-12,21-22` in FDI and `#7-8,9-10` in Universal. `[11, 13]` is `#11,13` and an empty array is an empty string. Runs never join across arches or dentitions. [ranges.ts](../packages/core/src/ranges.ts)

## 3. 2D rendering

### Grid and hit testing

The logical origin in [grid.ts](../packages/core/src/grid.ts) is top left. `CHART_WIDTH=320`, `CHART_HEIGHT=80`, 16 columns and 2 rows, `CELL_WIDTH=20`, `CELL_HEIGHT=40`. The vertical axis is `x=160`, the horizontal axis `y=40`, stroke `AXIS_STROKE=1.5`. Upper is row 0, lower is row 1. For position `p`, the patient-right column is `8-p` and the left column `7+p`. The cell center is `((col+0.5)*20, (row+0.5)*40)`.

- `buildFdiGridCells` applies valid selections first and missing teeth second. On overlap a primary selection beats a permanent one, and a missing entry in the same cell is overwritten by the last input. Results are ordered by row, then column. FDI glyphs are the units digit for permanent teeth, `A–E` by position for primary teeth and `×` for missing. Primary glyphs are grid position symbols; Universal tooth codes follow the table above.
- `getToothAtPoint(x, y, dentition)` handles only finite `0 ≤ x < 320`, `0 ≤ y < 80`. The column is `floor(x/20)` and the lower arch starts at `y=40`. The default is permanent; primary teeth are returned only for columns 3–12. Consumers using CSS or pointer coordinates must convert to logical coordinates with the actual display area and SVG transform.
- `chartCells` provides a transparent button area per cell for interactive SVG. A displayed tooth takes precedence; empty cells are filled by the permanent hit test. The default non-text size of `chartPresentation` is CSS 160×40. Universal draws full codes in cells only for interactive SVG; otherwise `universalChartText` shows the selected ranges. [chart.ts](../packages/core/src/chart.ts)

### Canvas lifecycle

`renderFdiCanvas` sizes the backing store as CSS pixels × DPR, rounded. The default DPR is read from the owner document's window and an invalid DPR becomes 1. After resetting the backing store it maps 320×80 logical coordinates to device pixels. Drawing is skipped when the context is `null` or a size is 0. Canvas axes and glyphs use the `foreground` passed in.

`observeFdiCanvas` draws immediately from computed `width`, `height` and `color`, observes the canvas with `ResizeObserver` when available, and also redraws on the owner window's `resize`. The returned function removes the observer and listener. [canvas.ts](../packages/core/src/canvas.ts)

### Anatomical SVG

`buildAnatomicalChart` defaults to `arch`, `permanent`, `FDI`. It returns every tooth of the selected dentition in both arches (32 `permanent`, 20 `primary`, 52 `mixed`). Mixed placement is described in [section 7.1](#71-mixed-dentition-placement). Each cell's `crownPath` and `detailPath` are SVG templates per tooth kind. Permanent positions 1–2 are incisors, 3 canine, 4–5 premolars, 6–8 molars. Primary positions 4–5 are molars.

| Layout   | Coordinates and SVG paths                                                                                                                                                                                                                                                                                                                                                                                |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `arch`   | `0 0 640 460`. Center X=320, upper/lower center Y=210/250. Permanent radii X/Y=225/162, primary 175/132. `theta = ((idx+0.5-half)/half)*PI*0.47`, `x=320+rx*sin(theta)`, `y=cy+dir*ry*cos(theta)`, upper `dir=-1`, lower `dir=1`. The occlusal crown and detail paths in `ARCH_CROWN_PATHS` are rotated and scaled. Gums are elliptical arcs at X=`320±(rx+14)`, Y=212/248 with radii `rx+14` / `ry+16`. |
| `linear` | `0 0 640 240`. Tooth Y=64/176, label Y=106/134. Side margins 28 permanent, 110 primary. X is the center of each equal slot. `LINEAR_CROWN_PATHS` provides front-facing crown and root outlines and details. Rotation 0, negative Y scale for the lower arch. Gums are horizontal lines at Y=54/186 from `marginX-10` to `640-marginX+10`.                                                                |

`AnatomicalTeethGraph` renders the model's `upperGumPath`, `lowerGumPath` and tooth paths. The `missing` array takes precedence over the status map, and `statuses[tooth]="missing"` is also missing in this model. A missing outline is dashed with an added cross path `M -6,-6 L 6,6 M 6,-6 L -6,6`. [anatomical.ts](../packages/core/src/anatomical.ts) · [AnatomicalTeethGraph.tsx](../packages/react/src/AnatomicalTeethGraph.tsx)

## 4. 3D dentition and PBR pipeline

[generate-dental-arch.py](../packages/3d/scripts/generate-dental-arch.py) is an MIT-licensed clean-room procedural generator that builds teeth and gums in Blender 5.x. It models crowns and short cervical roots with BMesh and places teeth by arc length. It exports the `Col` vertex colors and `UVMap` as GLB `COLOR_0` and `TEXCOORD_0`. The GLB is Y-up.

| Node               | Parent             | Contract                                                                                                                                                     |
| ------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `dental_arch_root` | GLB scene          | Root Empty                                                                                                                                                   |
| `upper_jaw`        | `dental_arch_root` | Upper jaw Empty                                                                                                                                              |
| `lower_jaw`        | `dental_arch_root` | Lower jaw TMJ pivot. Blender position `(0, 1.15, 0.32)`, about `(0, 0.32, -1.15)` in the GLB                                                                 |
| `tooth_<FDI>`      | matching jaw       | 32 valid permanent (`tooth_11`–`tooth_48`) and 20 primary (`tooth_51`–`tooth_85`). Identifiers follow the list in section 2, not a contiguous integer range. |
| `gingiva_upper`    | `upper_jaw`        | Scalloped gum, hard palate vault, palatal rugae and incisive papilla                                                                                         |
| `gingiva_lower`    | `lower_jaw`        | Scalloped gum and lingual alveolar floor                                                                                                                     |

There are 57 nodes and 54 meshes in total. The gums are generated from the permanent layout and the same meshes are used in every dentition mode. `createTeethGraph3D` sets the X rotation of `lower_jaw` to `clamp(jawOpen, 0, 1)*0.42` radians. The factory default `jawOpen` is 0.25. `parseToothFromName` uses `/^tooth_(\d{2})$/` and `isFdiTooth`. Meshes whose names do not match get the gum material. Verify the whole hierarchy yourself before shipping a custom GLB; the loader does not.

### Anatomical UVs

V values below are in the Blender `UVMap`. The glTF exporter writes `1-v`, and the canvas textures use `flipY=true` so the first canvas row is Blender V=0.

| Surface | U                                                                                                               | V                                                                                                                                                                                                        |
| ------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tooth   | Cylindrical coordinate `atan2(x, -y)/(2π)+0.5`. Loops with `u<0.5` on faces crossing the lingual seam use `u+1` | 0 at the cervical/root side to 1 at the incisal/occlusal surface. `clamp((z+0.62)/1.12, 0, 1)`                                                                                                           |
| Gum     | 0–6 along the arch length. `6*i/128`                                                                            | 0 sulcus, 0.14 free gingival margin, 0.18–0.58 attached gingiva, about 0.62–0.92 alveolar mucosa after the transition (first mucosa sample of the outer profile is 0.66), 0.94–1.0 palatal/lingual floor |

### Runtime materials and lighting

`createDentalPbrTextures` in [textures.ts](../packages/3d/src/textures.ts) generates five 512×512 `CanvasTexture`s with fixed seeds. `enamelNormalMap`, `enamelRoughnessMap`, `gingivaNormalMap` and `gingivaRoughnessMap` use `NoColorSpace`; `gingivaAlbedoMap` uses `SRGBColorSpace`. Both S and T are `RepeatWrapping`, and roughness is the green channel. They are created on the first mesh with UVs and shared within the controller. If `document` is absent or a Canvas 2D context cannot be obtained, the maps are `null` and material constants are used.

| `MeshPhysicalMaterial` property                | Enamel                                    | Gingiva                                   |
| ---------------------------------------------- | ----------------------------------------- | ----------------------------------------- |
| initial `color` / `vertexColors` / `metalness` | white / when a color attribute exists / 0 | white / when a color attribute exists / 0 |
| `map` / `normalScale` XY                       | none / 0.28, 0.28                         | gingiva albedo / 0.85, 0.85               |
| `roughness` with map / constant fallback       | 1.0 / 0.18                                | 1.0 / 0.34                                |
| `clearcoat` / `clearcoatRoughness` / `ior`     | 0.65 / 0.14 / 1.62                        | 0.42 / 0.24 / 1.38                        |
| `sheen` / `sheenColor` / `sheenRoughness`      | 0.15 / `#fff8ee` / 0.5                    | 0.35 / `#ffb8c2` / 0.55                   |
| `envMapIntensity`                              | 0.72                                      | 0.62                                      |

`RoomEnvironment` is converted with `PMREMGenerator.fromScene(room, 0.04)` for environment lighting. `ACESFilmicToneMapping` exposure is 0.98. The hemisphere light intensity is 0.42 and the key, fill and rim directional lights are 1.45, 0.45 and 0.55. Only the key light creates a 2048×2048 `PCFSoftShadowMap`. All model meshes cast and receive shadows. [3D controller](../packages/3d/src/index.ts)

Teeth in the `missing` array and teeth outside the current dentition are hidden. Setting only `"missing"` in the 3D status map does not hide a tooth. A visible tooth is colored by selection color, then non-default status color, then the base vertex color, with emissive intensity adjusted on hover. Raycasting targets only visible teeth, and a click is ignored if the pointer moved more than 5 CSS px.

The controller owner calls `dispose()` on unmount. It releases the frame loop, resize and pointer observers, OrbitControls, environment render target, PMREM, shadow, tracked mesh materials and geometries, the five shared textures and the renderer, and removes the canvas. The React wrapper does this on unmount and `modelUrl` change. [react.tsx](../packages/3d/src/react.tsx)

## 5. Style tokens and status colors

`.tg` in [styles.css](../packages/core/src/styles.css) declares the defaults. `default` follows the system color scheme and has no theme class. `getThemeClassName` returns `tg--theme-<id>` for the five presets. To override tokens, apply them to the target `.tg` after importing the stylesheet. See [theming.md](./theming.md) for the full token values.

| Category        | CSS custom properties                                                                                            |
| --------------- | ---------------------------------------------------------------------------------------------------------------- |
| Grid            | `--tg-fg`, `--tg-bg`, `--tg-axis`, `--tg-primary`, `--tg-missing`, `--tg-font-family`                            |
| Interaction     | `--tg-hover-bg`, `--tg-focus-ring`, `--tg-selected-fill`, `--tg-selected-stroke`                                 |
| Anatomical SVG  | `--tg-tooth-fill`, `--tg-tooth-stroke`, `--tg-gum-stroke`                                                        |
| Status fills    | `--tg-status-caries`, `--tg-status-filled`, `--tg-status-crown`, `--tg-status-implant`, `--tg-status-root-canal` |
| Status outlines | `--tg-status-impacted`, `--tg-status-pontic`                                                                     |
| Status fill     | `--tg-status-retained-root`                                                                                      |

| Theme           | Color scheme | SVG foreground / background / selected fill |
| --------------- | ------------ | ------------------------------------------- |
| `clinical`      | light        | `#0f2942` / `#f0f7ff` / `#0284c7`           |
| `radiology`     | dark         | `#e2f1ff` / `#090f18` / `#0ea5e9`           |
| `pediatric`     | light        | `#3b2f2f` / `#fffaf2` / `#f97316`           |
| `high-contrast` | dark         | `#ffffff` / `#000000` / `#fde047`           |
| `paper`         | light        | `#1c1917` / `#faf8f3` / `#44403c`           |

`TOOTH_STATUS_COLORS` defines `healthy #f4f1ea`, `caries #dc2626`, `filled #2563eb`, `crown #d97706`, `implant #7c3aed`, `root-canal #db2777`, `missing #94a3b8`, `impacted #0891b2`, `pontic #4f46e5`, `retained-root #92400e`. In the anatomical SVG, healthy uses the tooth token and missing uses the missing token. Status colors are controlled by CSS; 3D theme background and selection colors by `THEME_SCENE_BG` and `THEME_SELECTED_COLOR`. [themes.ts](../packages/core/src/themes.ts)

## 6. Performance and asset budget

- Core has zero runtime dependencies. Numbering conversion and model calculation work without a DOM.
- The bundled [dental-arch.glb](../packages/3d/assets/dental-arch.glb) is 2,037,784 bytes (about 1.94 MiB, 2.04 MB). No texture images are embedded. Compare against this size when regenerating.
- Render 2D first and dynamically import and mount the 3D viewer when needed. 3D caps DPR at 2 and renders every frame while mounted. Dispose the controller when closing the view.

## 7. Non-standard dentition

### 7.1 Mixed dentition placement

`Dentition` is `"permanent" | "primary" | "mixed"`. Tooth data is indexed by FDI code, so there is no separate structure for mixed dentition. The `teeth` of `buildAnatomicalChart` are 52 items: upper permanent (16), upper primary (10), lower permanent (16), lower primary (10).

| Item        | `arch` permanent row | `arch` inner primary row | `linear` permanent row | `linear` inner primary row |
| ----------- | -------------------- | ------------------------ | ---------------------- | -------------------------- |
| Position    | radii 225 / 162      | radii 165 / 100          | Y=50 / 270             | Y=121 / 199                |
| Label       | 30 inward            | 26 inward                | Y=84 / 236             | Y=151 / 169                |
| Side margin | n/a                  | n/a                      | 28                     | 122                        |
| Base scale  | 1                    | 0.78                     | 1                      | 0.78                       |

In `a / b`, `arch` radii are X / Y and `linear` Y is upper / lower. Both `arch` rows share the arch center (Y=210/250) and `theta` formula with view box `0 0 640 460`. `arch` `scaleX` / `scaleY` are multiplied by a tooth kind correction (molar 1.08, incisor 0.92). The `linear` mixed view box is `0 0 640 320` with gum lines at Y=40/280.

3D shows all 52 teeth of the same GLB (except `missing`). On load, `captureArchLayout` computes for each primary tooth an offset of 0.1 toward the arch center and Y -0.06 (upper) / +0.06 (lower). In `dentition="mixed"`, this inward/vertical offset applies consistently to all primary teeth, regardless of whether their permanent successor (`primary code - 40`, e.g. 55 → 15) is present or in `missing`, matching 2D placement. `impacted` offsets are also transformed into parent-local space. Gum meshes do not change with dentition.

Grid charts (`TeethGraph`, `<teeth-graph>`) have no `dentition` option. Permanent and primary teeth at the same position (e.g. 11 and 51) share a cell.

### 7.2 Supernumerary data model and rendering

`SupernumeraryTooth` is data separate from `FdiTooth`. Chart `selected`, `missing` and `statuses` do not apply to it; each object carries its own selection and status.

| Field      | Type                                                                     | Default and rule                                     |
| ---------- | ------------------------------------------------------------------------ | ---------------------------------------------------- |
| `id`       | `string` (required)                                                      | Unique within the list                               |
| `arch`     | `"upper" \| "lower"` (required)                                          |                                                      |
| `label`    | `string`                                                                 | `id`                                                 |
| `between`  | `[FdiTooth, FdiTooth]`                                                   | Midpoint of two teeth of the same arch. Beats `near` |
| `near`     | `FdiTooth`                                                               | Reference tooth of the same arch                     |
| `side`     | `"center" \| "buccal" \| "palatal" \| "lingual" \| "mesial" \| "distal"` | See below                                            |
| `kind`     | `"conical" \| "tuberculate" \| "supplemental" \| "odontoma"`             | `"conical"`                                          |
| `status`   | `ToothStatus`                                                            | `"healthy"`                                          |
| `selected` | `boolean`                                                                | `false`                                              |

Without `side`: `between` goes lingually (upper `palatal`, lower `lingual`), a terminal `near` (permanent position 8, primary position 5) goes `distal`, any other `near` goes lingually, and no reference means `center`. 3D treats the lingual default as `lingual` on both arches; the direction is the same inward one.

**Grid badge list.** When `supernumerary` is not empty, a sibling element is added after the SVG, Canvas or text chart. Placement fields, `kind` and status colors are not applied.

| Package       | Container                                              | Button condition and notification                      | `selected` display                      |
| ------------- | ------------------------------------------------------ | ------------------------------------------------------ | --------------------------------------- |
| React         | `<section class="tg tg__supernumerary">` + theme class | `onSupernumeraryClick`                                 | `aria-pressed` background on the button |
| Vue           | `<span class="tg__supernumerary">`                     | `@supernumerary-click` listener                        | underline                               |
| Svelte        | `<span class="tg__supernumerary">`                     | `onSupernumeraryClick`                                 | underline                               |
| Web Component | `<span class="tg__supernumerary">`                     | `interactive` → `supernumerary-click` (`detail.tooth`) | underline                               |

**2D anatomical SVG.** `model.supernumerary` is an `AnatomicalSupernumeraryCell[]` in input order with the original object in `source`. React sets `data-supernumerary-id`, `data-supernumerary-kind` and `data-status` on `g.tg-anatomical__tooth.tg-anatomical__supernumerary`.

- Reference teeth are looked up in the cells of the current `dentition`. `between` averages coordinates and rotation.
- If no reference is found, X=320 and Y is 115 (upper) / 345 (lower) in `arch`, or the Y of the first row of that arch in `linear`. The same applies when only one side of `between` is missing.
- `side` moves by 28 SVG units. `mesial` does not cross the midline, and at X=320 there is no `mesial` / `distal` movement. `buccal` goes outward, `palatal` / `lingual` inward.
- Scale is 0.72 with negative `scaleY` on the lower arch. `status="missing"` shows the missing outline and ×.

**3D mesh.** `syncSupernumeraryMeshes` revolves the `SUPERNUMERARY_PROFILES` of each `kind` with `LatheGeometry` (32 segments) and creates an enamel material. The mesh name is `supernumerary_<id>`.

- References are found among all GLB teeth regardless of dentition mode. Without a reference, the arch center X/Y and the front of the arch bounds in Z are used.
- `mesial` / `distal` move 0.19 tangentially, `buccal` 0.15 outward, `palatal` / `lingual` 0.15 inward.
- Upper meshes are rotated 180° about Z. Lower meshes are added to `lower_jaw` and move with the jaw.
- `status="missing"` creates no mesh. See 7.3 for `impacted` and `retained-root` deformation.
- Supernumerary teeth that reference primary teeth follow the mixed-dentition primary-tooth offset. Existing meshes, geometries and materials are released and rebuilt when the `supernumerary` array reference changes in `setState`, or when `dentition` changes while `supernumerary` is non-empty. `dispose()` releases them too.
- They are raycast targets, and `onSupernumeraryClick` / `onSupernumeraryHover` receive the original object.

**Accessibility.** `describeTeethGraph` appends ` Supernumerary: <labels>.` to the summary.

### 7.3 Extended tooth statuses

`impacted`, `pontic` and `retained-root` are `ToothStatus` values, set with `statuses` for FDI teeth and the `status` field for supernumerary teeth. Grid charts draw no status colors.

| Status          | 2D anatomical SVG (`.tg-anatomical__crown`)                                        | 3D color  | 3D shape                     |
| --------------- | ---------------------------------------------------------------------------------- | --------- | ---------------------------- |
| `impacted`      | `--tg-status-impacted` outline, `stroke-dasharray: 3 2`, `opacity: 0.8`. Fill kept | `#0891b2` | upper Y +0.18, lower Y -0.18 |
| `pontic`        | `--tg-status-pontic` outline, `stroke-width: 2.5`. Fill kept                       | `#4f46e5` | none                         |
| `retained-root` | `--tg-status-retained-root` fill, outline `light-dark(#451a03, #fbbf24)`           | `#92400e` | Y scale 0.55                 |

2D does not change position or size by status. 3D does not read CSS variables; it uses `TOOTH_STATUS_COLORS`. In 3D the selection color beats the status color but the status deformation stays. The CSS tokens for these three statuses are declared only on `.tg`; the five presets do not override them.
