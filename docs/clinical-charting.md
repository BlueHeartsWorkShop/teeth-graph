[한국어](./clinical-charting.ko.md)

# Clinical charting

## Example 1. Paste a YAML string into the component

In a React app with Teeth Graph installed, paste this into `Chart.tsx` and render `<Chart />`. The YAML is an ordinary string, so it needs no parser install or bundler configuration. Import the stylesheet once per app.

```tsx
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";

const chartYaml = `
statuses:
  "16": caries
  "26": filled
`;

export function Chart() {
  return <AnatomicalTeethGraph spec={chartYaml} />;
}
```

## Example 2. Import a separate YAML file

In Vite, save the text inside the backticks in Example 1 as `chart.yaml` next to `Chart.tsx`. Vite’s `?raw` imports the file as text.

```tsx
import chartYaml from "./chart.yaml?raw";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";

export function Chart() {
  return <AnatomicalTeethGraph spec={chartYaml} />;
}
```

## Recipes for common charting tasks

Use the YAML below in the string from Example 1 or in the file from Example 2. Use FDI tooth numbers as the keys in `statuses` and `notes`, and quote them in YAML, for example `"16"`.

### 1. Initial examination or checkup

This checkup chart marks caries on 16, a filling on 26, a crown on 36, and 46 as missing. The note on 16 records the site of the caries. Notes stay in the chart data. To show them to the reader, render them separately in your app.

```yaml
version: 1
dentition: permanent
theme: clinical
statuses:
  "16": caries
  "26": filled
  "36": crown
  "46": missing
notes:
  "16": "Occlusal caries recorded at checkup"
```

### 2. Pediatric mixed dentition and a mesiodens

`dentition: mixed` shows permanent and primary teeth together. Permanent tooth 16 has a filling and primary tooth 55 has caries. The chart places a conical, impacted mesiodens palatally between 11 and 21. Give the supernumerary tooth its own `id` and use numeric FDI codes in `between`.

```yaml
version: 1
dentition: mixed
theme: pediatric
statuses:
  "16": filled
  "55": caries
supernumeraries:
  - id: mesiodens-1
    label: Md
    arch: upper
    between: [11, 21]
    side: palatal
    kind: conical
    status: impacted
```

### 3. Prosthodontics, implants, and endodontics

Record crowns on 14 and 16, a bridge pontic at 15, an implant at 36, and completed root canal treatment on 46. Each tooth or site has one display status. Use `notes` for additional findings, such as the crown supported by the implant.

```yaml
version: 1
dentition: permanent
theme: clinical
statuses:
  "14": crown
  "15": pontic
  "16": crown
  "36": implant
  "46": root-canal
notes:
  "36": "Implant-supported crown in place"
  "46": "Root canal treatment completed"
```

### 4. Save and reload a chart in an EMR or database

Pass the chart state your app is editing to `serializeTeethChartSpec` to get an object with `version: 1`. This example stores a JSON string, then parses the retrieved string and uses `createTeethChartFromSpec` to validate it and fill in defaults.

```ts
import { createTeethChartFromSpec, serializeTeethChartSpec } from "@blueheartsworkshop/teeth-graph/spec";

const state = createTeethChartFromSpec({
  dentition: "permanent",
  statuses: { 16: "caries", 46: "missing" },
  notes: { "16": "Occlusal caries" },
});

const spec = serializeTeethChartSpec(state);
const savedJson = JSON.stringify(spec);

// This example uses the same string where your app would read the stored value.
const restored = createTeethChartFromSpec(JSON.parse(savedJson));

console.log(restored.statuses[16], restored.notes["16"]);
```

To store YAML, write the same object with a YAML writer that emits simple mappings, lists, and scalar values like those above. Then pass the retrieved YAML text directly to `createTeethChartFromSpec(yamlText)`. The built-in YAML parser handles reading. To keep `name`, store it with the source spec or EMR record. The normalized chart state omits `name` and `version`. If your app keeps tooth selections in a separate `selected` prop, save that separately when needed.

## Numbering

![FDI and Universal tooth map](./images/fdi-universal-map-en.svg)

- **FDI (ISO 3950)**: two digits, quadrant then position from the midline. Quadrants 1–4 are permanent (upper right, upper left, lower left, lower right from the patient's view), 5–8 primary.
- **Universal (ADA)**: permanent `1`–`32` and primary `A`–`T`, starting at the patient's upper right and running clockwise on the chart to the lower right.

|                     | Upper right → upper left | Lower left → lower right |
| ------------------- | ------------------------ | ------------------------ |
| Permanent FDI       | 18…11, 21…28             | 38…31, 41…48             |
| Permanent Universal | 1…16                     | 17…32                    |
| Primary FDI         | 55…51, 61…65             | 75…71, 81…85             |
| Primary Universal   | A…J                      | K…T                      |

`notation="UNIVERSAL"` changes labels only. `selected`, `missing`, `statuses` and callbacks stay in FDI. Convert external Universal input first:

```ts
import { universalToFdi } from "@blueheartsworkshop/teeth-graph";

const selected = universalToFdi(["8", "9", "A"]); // [11, 21, 55]
```

## Dentition

| `dentition`           | Teeth                             | Universal labels |
| --------------------- | --------------------------------- | ---------------- |
| `permanent` (default) | 32                                | 1–32             |
| `primary`             | 20                                | A–T              |
| `mixed`               | 52; primary teeth in an inner row | both             |

`dentition` exists on `buildAnatomicalChart`, React `AnatomicalTeethGraph` and the 3D viewer. Grid charts have no such option: they show permanent and primary teeth at the same position in one cell (primary glyphs are `A`–`E` in FDI notation).

## Tooth status

`ToothStatus` has ten values: the `healthy` baseline and nine clinical states.

| Status          | Meaning                        | 2D anatomical        | 3D                              |
| --------------- | ------------------------------ | -------------------- | ------------------------------- |
| `healthy`       | default display state          | tooth fill           | enamel                          |
| `caries`        | decay                          | red fill             | red tint                        |
| `filled`        | filling                        | blue fill            | blue tint                       |
| `crown`         | prosthetic crown               | amber fill           | amber tint                      |
| `implant`       | implant                        | violet fill          | violet tint                     |
| `root-canal`    | root canal treatment completed | pink fill            | pink tint                       |
| `missing`       | absent                         | dashed outline and × | enamel; use `missing[]` to hide |
| `impacted`      | impacted                       | dashed outline       | tint, shifted toward the gum    |
| `pontic`        | bridge pontic                  | thick outline        | tint                            |
| `retained-root` | retained root                  | brown fill           | tint, 55% height                |

- Each tooth has one status.
- `missing[]` overrides `statuses`. Prefer `missing[]` because every renderer honors it.
- `selected` is independent of status; in 2D and 3D the selection color covers the status color.
- Grid charts use `selected` and `missing` for tooth markings. Use the anatomical chart to show the YAML statuses in these recipes.
- Status is shown by color in several cases, so also provide a text list ([accessibility](./ACCESSIBILITY.md)).

## Supernumerary teeth

Extra teeth have their own `id` instead of an FDI code.

```ts
const supernumerary = [
  { id: "mesiodens", label: "Md", arch: "upper", between: [11, 21], kind: "conical" },
  { id: "paramolar", arch: "upper", near: 16, side: "buccal", kind: "tuberculate" },
  { id: "distomolar", arch: "lower", near: 48, kind: "supplemental", status: "impacted" },
  { id: "odontoma-1", arch: "lower", near: 33, side: "lingual", kind: "odontoma" },
] as const;
```

| Kind                | Shape                    |
| ------------------- | ------------------------ |
| `conical` (default) | cone                     |
| `tuberculate`       | multiple tubercles       |
| `supplemental`      | resembles a normal tooth |
| `odontoma`          | irregular mass           |

Use the following fields to place an extra tooth.

1. `between: [a, b]` uses the midpoint of two teeth of the same arch and beats `near`.
2. `near` uses one reference tooth of the same arch.
3. `side`: `center`, `buccal` (outward), `palatal` / `lingual` (inward), `mesial` / `distal`.
4. Without `side`: `between` → inward; `near` on a last tooth (position 8, or 5 for primary) → `distal`; other `near` → inward; neither → `center`.

`selected` and `status` are fields of each object; chart-level `selected`, `missing` and `statuses` do not apply. Grid charts show only a labelled badge list. Rendering details are in [Architecture §7.2](./ARCHITECTURE.md#72-supernumerary-data-model-and-rendering).

## Developer Reference

See the [YAML and JSON spec](./yaml-spec.md#developer-reference) for fields, TypeScript exports, and validation codes. See the [API reference](./api.md) for chart model and numbering function signatures.

### Anatomical chart

```ts
import { buildAnatomicalChart } from "@blueheartsworkshop/teeth-graph";

const chart = buildAnatomicalChart({
  layout: "arch", // or "linear"
  dentition: "mixed",
  notation: "FDI",
  selected: [11],
  missing: [18, 28],
  statuses: { 16: "caries", 26: "crown", 36: "root-canal" },
  supernumerary: [{ id: "mesiodens", arch: "upper", between: [11, 21] }],
});
```

| Layout   | View                        | Size (`viewBox`)            | Tooth shape    |
| -------- | --------------------------- | --------------------------- | -------------- |
| `arch`   | Occlusal, two curved arches | 640 × 460                   | crown outline  |
| `linear` | Front-facing rows           | 640 × 240 (mixed 640 × 320) | crown and root |

The model is DOM-free: render `teeth[].crownPath` and `detailPath` with `translate(x y) rotate(rotation) scale(scaleX scaleY)`. In React, use `<AnatomicalTeethGraph />` with the same options.

The patient's right is drawn on the viewer's left.

### Summaries and ranges

```ts
formatToothRange([12, 11, 21, 22]); // "#11-12,21-22"
formatToothRange([12, 11, 21, 22], "UNIVERSAL"); // "#7-8,9-10"
groupContiguousTeeth([11, 12, 13, 16], { minLength: 3 }); // [[13, 12, 11]]
```

`groupContiguousTeeth` orders each run from the patient's right to left.
