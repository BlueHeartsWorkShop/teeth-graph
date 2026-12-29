[한국어](./yaml-spec.ko.md)

# YAML and JSON for dental charts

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

## Developer Reference

### Exports

Import these exports from `@blueheartsworkshop/teeth-graph/spec` or the root package.

```ts
import {
  createTeethChartFromSpec,
  parseTeethChartYaml,
  serializeTeethChartSpec,
  type SpecValidationIssue,
  type TeethChartSpec,
  TeethChartSpecError,
  type TeethChartState,
  validateTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph/spec";
```

| Export                     | Signature                                                                      | Purpose                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `parseTeethChartYaml`      | `(yaml: string) => TeethChartSpec`                                             | Parses raw YAML with the built-in zero-dep parser and validates it, or throws `TeethChartSpecError`.   |
| `validateTeethChartSpec`   | `(input: unknown) => TeethChartSpec`                                           | Validates a raw YAML string or parsed object and returns a safe normalized copy.                       |
| `createTeethChartFromSpec` | `(spec: TeethChartSpec \| string \| unknown) => TeethChartState`               | Parses/validates the spec and fills defaults (`permanent`, `FDI`, `svg`, `default`, `{}`, `[]`, `{}`). |
| `serializeTeethChartSpec`  | `(state: Omit<TeethChartSpec, "version"> & { version?: 1 }) => TeethChartSpec` | Strips `undefined` optional fields, validates the input, and returns a clean object with `version: 1`. |
| `TeethChartSpecError`      | `class extends Error { readonly issues: readonly SpecValidationIssue[] }`      | Thrown on validation failure with every detected problem listed in `issues`.                           |
| `TeethChartSpec`           | `interface`                                                                    | Serializable chart specification type.                                                                 |
| `TeethChartState`          | `interface`                                                                    | Normalized chart state with all defaults populated for framework adapters.                             |
| `SpecValidationIssue`      | `{ readonly path: string; readonly code: string; readonly message: string }`   | Individual validation issue entry.                                                                     |

### Loading and Validating

Pass a raw YAML string directly to `parseTeethChartYaml`, `validateTeethChartSpec`, or `createTeethChartFromSpec`:

```ts
import { createTeethChartFromSpec, TeethChartSpecError } from "@blueheartsworkshop/teeth-graph/spec";

try {
  const state = createTeethChartFromSpec(yamlText);
  // state: { dentition, notation, renderer, theme, statuses, supernumeraries, notes }
  console.log(state.dentition, state.statuses);
} catch (error) {
  if (error instanceof TeethChartSpecError) {
    for (const issue of error.issues) {
      console.error(`${issue.path} [${issue.code}]: ${issue.message}`);
    }
  }
}
```

### Defaults (`createTeethChartFromSpec`)

When optional fields are omitted, `createTeethChartFromSpec` fills them with:

| Field             | Default       |
| ----------------- | ------------- |
| `dentition`       | `"permanent"` |
| `notation`        | `"FDI"`       |
| `renderer`        | `"svg"`       |
| `theme`           | `"default"`   |
| `statuses`        | `{}`          |
| `supernumeraries` | `[]`          |
| `notes`           | `{}`          |

Note that `TeethChartState` does not include `version` or `name`.

### Schema Reference

The JSON Schema (Draft 2020-12) is shipped in the package at `packages/core/schema/teeth-chart-spec.schema.json` and hosted at:

```
https://blueheartsworkshop.github.io/teeth-graph/schema/teeth-chart-spec.schema.json
```

All top-level fields are optional and `additionalProperties` is `false`.

| Key               | Type / Allowed Values                                                                 | Description                                         |
| ----------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `version`         | `1`                                                                                   | Optional schema version literal.                    |
| `name`            | `string`                                                                              | Optional chart label/name.                          |
| `dentition`       | `"permanent" \| "primary" \| "mixed"`                                                 | Dentition mode.                                     |
| `notation`        | `"FDI" \| "UNIVERSAL"`                                                                | Display tooth numbering system.                     |
| `renderer`        | `"svg" \| "canvas"`                                                                   | Preferred renderer.                                 |
| `theme`           | `"default" \| "clinical" \| "radiology" \| "pediatric" \| "high-contrast" \| "paper"` | Built-in chart theme preset.                        |
| `statuses`        | `ToothStatusMap`                                                                      | Map of FDI tooth codes to clinical statuses.        |
| `supernumeraries` | `readonly SupernumeraryTooth[]`                                                       | Optional list of supernumerary teeth.               |
| `notes`           | `Record<string, string>`                                                              | Map of FDI tooth codes to free-text clinical notes. |

#### Valid `toothStatus` values

`healthy`, `caries`, `filled`, `crown`, `implant`, `root-canal`, `missing`, `impacted`, `pontic`, `retained-root`.

#### Valid FDI tooth codes

- Permanent: `11`–`18`, `21`–`28`, `31`–`38`, `41`–`48`
- Primary: `51`–`55`, `61`–`65`, `71`–`75`, `81`–`85`

#### `supernumeraryTooth` fields

| Key        | Required | Type / Allowed Values                                                    |
| ---------- | -------- | ------------------------------------------------------------------------ |
| `id`       | Yes      | Non-empty `string` (must be unique across `supernumeraries`)             |
| `arch`     | Yes      | `"upper" \| "lower"`                                                     |
| `label`    | No       | `string`                                                                 |
| `between`  | No       | 2-element tuple of FDI tooth codes (e.g. `[11, 21]`)                     |
| `near`     | No       | Single FDI tooth code (e.g. `11`)                                        |
| `side`     | No       | `"center" \| "buccal" \| "palatal" \| "lingual" \| "mesial" \| "distal"` |
| `kind`     | No       | `"conical" \| "tuberculate" \| "supplemental" \| "odontoma"`             |
| `status`   | No       | Any valid `toothStatus`                                                  |
| `selected` | No       | `boolean`                                                                |

> **Runtime note on `between` and `near`:** `validateTeethChartSpec` checks `typeof value === "number"` (finite integer FDI codes such as `[11, 21]` and `11`), while `teeth-chart-spec.schema.json` currently declares `#/$defs/fdiToothCode` as `"type": "string"`. For `statuses` and `notes`, object keys are always strings (`"16"`, `"26"`). Pass numeric FDI codes for `between` and `near` at runtime.

### Runtime Validation Checks

Each entry in `TeethChartSpecError.issues` has a `path`, `code`, and `message`. YAML syntax errors stop parsing. Once the input has been parsed, the validator reports the field issues it finds together.

- YAML syntax, indentation, scalars, duplicate keys, and empty documents (`invalid_syntax`, `invalid_indentation`, `invalid_scalar`, `duplicate_key`, `empty_document`)
- Root, status map, note map, or supernumerary list or item types (`invalid-type`, `invalid-statuses`, `invalid-notes`, `invalid-supernumeraries`, `invalid-supernumerary`)
- Forbidden keys and unknown keys at the top level or in a supernumerary entry (`prototype-pollution`, `unknown-key`)
- Invalid top-level settings (`invalid-version`, `invalid-name`, `invalid-dentition`, `invalid-notation`, `invalid-renderer`, `invalid-theme`)
- Invalid FDI codes, statuses, or notes (`invalid-tooth-code`, `non-finite-number`, `invalid-status`, `invalid-note`)
- Missing required fields, duplicate IDs, or invalid fields on supernumerary teeth (`missing-required-field`, `duplicate-supernumerary-id`, `invalid-id`, `invalid-arch`, `invalid-label`, `invalid-between`, `invalid-side`, `invalid-kind`, `invalid-selected`)

### IDE Autocomplete

Add the schema directive as the first line of any YAML file (supported by VS Code with the YAML extension):

```yaml
# yaml-language-server: $schema=https://blueheartsworkshop.github.io/teeth-graph/schema/teeth-chart-spec.schema.json
```

For local/offline schemas inside a project with `@blueheartsworkshop/teeth-graph` installed, point to:

```yaml
# yaml-language-server: $schema=./node_modules/@blueheartsworkshop/teeth-graph/schema/teeth-chart-spec.schema.json
```

### Framework Integration

Explicit props override the corresponding spec values supported by each component. See [Framework integration](./frameworks.md#yaml-spec-integration) for React, Vue 3, Svelte 5, and Web Component examples.
