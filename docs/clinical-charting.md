[한국어](./clinical-charting.ko.md)

# Clinical charting

This guide covers how teeth are identified, laid out and annotated. Exact signatures are in the [API reference](./api.md).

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

## Anatomical chart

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

## Tooth status

`ToothStatus` has ten values: the `healthy` baseline and nine clinical states.

| Status          | Meaning                | 2D anatomical        | 3D                              |
| --------------- | ---------------------- | -------------------- | ------------------------------- |
| `healthy`       | no finding (default)   | tooth fill           | enamel                          |
| `caries`        | decay                  | red fill             | red tint                        |
| `filled`        | restoration            | blue fill            | blue tint                       |
| `crown`         | prosthetic crown       | amber fill           | amber tint                      |
| `implant`       | implant                | violet fill          | violet tint                     |
| `root-canal`    | endodontically treated | pink fill            | pink tint                       |
| `missing`       | absent                 | dashed outline and × | enamel; use `missing[]` to hide |
| `impacted`      | impacted               | dashed outline       | tint, shifted toward the gum    |
| `pontic`        | bridge pontic          | thick outline        | tint                            |
| `retained-root` | retained root          | brown fill           | tint, 55% height                |

Rules:

- Each tooth has one status.
- `missing[]` overrides `statuses`. Prefer `missing[]` because every renderer honors it.
- `selected` is independent of status; in 2D and 3D the selection color covers the status color.
- Grid charts show only `selected` and `missing`, not statuses.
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

Placement:

1. `between: [a, b]` uses the midpoint of two teeth of the same arch and beats `near`.
2. `near` uses one reference tooth of the same arch.
3. `side`: `center`, `buccal` (outward), `palatal` / `lingual` (inward), `mesial` / `distal`.
4. Without `side`: `between` → inward; `near` on a last tooth (position 8, or 5 for primary) → `distal`; other `near` → inward; neither → `center`.

`selected` and `status` are fields of each object; chart-level `selected`, `missing` and `statuses` do not apply. Grid charts show only a labelled badge list. Rendering details are in [Architecture §7.2](./ARCHITECTURE.md#72-supernumerary-data-model-and-rendering).

## Summaries and ranges

```ts
formatToothRange([12, 11, 21, 22]); // "#11-12,21-22"
formatToothRange([12, 11, 21, 22], "UNIVERSAL"); // "#7-8,9-10"
groupContiguousTeeth([11, 12, 13, 16], { minLength: 3 }); // [[13, 12, 11]]
```

`groupContiguousTeeth` orders each run from the patient's right to left.

## YAML/JSON Dental Chart Spec and Round-trip Serialization

This section documents the declarative chart specification and serialization helpers introduced in `0.2.0`.

### Spec file structure

The declarative chart spec is defined in `packages/core/src/spec/` and follows the JSON Schema Draft 2020-12 at `packages/core/schema/teeth-chart-spec.schema.json`. A minimal spec:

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

### Core functions

- **`validateTeethChartSpec(spec: unknown):` validates the spec against the JSON Schema, returning a typed spec or throwing `TeethChartSpecError`.**
- **`createTeethChartFromSpec(spec: ChartSpec):` builds an `AnatomicalChartModel` from a validated spec, applying `notation`, `dentition`, `selected`, `missing`, `statuses`, and `supernumerary`.**
- **`serializeTeethChartSpec(model: AnatomicalChartModel):` converts a chart model back into a plain JS object for storage or transmission.**
- **`TeethChartSpecError`: thrown on validation failure. Contains `path`, `message`, and `validation` properties.**

### JSON Schema Draft 2020-12

The schema defines valid fields: `notation` (`"FDI"` or `"UNIVERSAL"`), `dentition` (`"permanent"`, `"primary"`, `"mixed"`), `selected`, `missing`, `statuses` (partial FDI→`ToothStatus` map), and `supernumerary` array (requiring `id` and `arch`; `kind` must be `conical`\|`tuberculate`\|`supplemental`\|`odontoma`). At least one of `selected`/`missing` must be present.

### `./spec` export and root re-exports

```ts
import {
  validateTeethChartSpec,
  createTeethChartFromSpec,
  serializeTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph/spec";
import type { ChartSpec, TeethChartSpecError } from "@blueheartsworkshop/teeth-graph/spec";
```

The root package re-exports for convenience:

```ts
import {
  validateTeethChartSpec,
  createTeethChartFromSpec,
  serializeTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph";
```
