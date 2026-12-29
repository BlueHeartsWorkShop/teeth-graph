[한국어](./yaml-spec.ko.md)

# Declarative YAML / JSON Spec

**1. Save `src/chart.yaml` next to your component → 2. `<AnatomicalTeethGraph spec={chartYaml} />` (zero extra deps).**

```tsx
import chartYaml from "./chart.yaml?raw";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";

export function Chart() {
  return <AnatomicalTeethGraph spec={chartYaml} />;
}
```

> **Built-in zero-dependency YAML parser.** `@blueheartsworkshop/teeth-graph` parses YAML directly with zero runtime dependencies. You do not need to install any external YAML parser package.

`@blueheartsworkshop/teeth-graph/spec` lets you describe a dental chart as a plain, serializable YAML or JSON document, validate it at runtime, resolve defaults for any framework adapter, and serialize chart state back to a clean `version: 1` spec.

## Exports

Import from the `@blueheartsworkshop/teeth-graph/spec` subpath:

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

## Example YAML

```yaml
# yaml-language-server: $schema=https://blueheartsworkshop.github.io/teeth-graph/schema/teeth-chart-spec.schema.json
version: 1
name: Initial consultation
dentition: permanent
notation: FDI
renderer: svg
theme: clinical
statuses:
  "16": caries
  "26": filled
  "36": crown
  "46": missing
supernumeraries:
  - id: mesiodens-1
    label: M1
    arch: upper
    between: [11, 21]
    side: palatal
    kind: conical
    status: impacted
notes:
  "16": Occlusal restoration planned
```

Quote FDI tooth code keys (`"16"`, `"26"`) in YAML so parsers keep them as string object keys.

## Loading and Validating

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

## Defaults (`createTeethChartFromSpec`)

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

## Serializing Back to a Spec

```ts
import { serializeTeethChartSpec } from "@blueheartsworkshop/teeth-graph/spec";

const spec = serializeTeethChartSpec({
  dentition: "mixed",
  notation: "FDI",
  renderer: "svg",
  theme: "pediatric",
  statuses: { 55: "caries", 16: "healthy" },
  notes: undefined, // stripped before validation
});
// spec.version === 1
```

`serializeTeethChartSpec` removes `undefined` optional spec fields on plain objects, validates the result with `validateTeethChartSpec`, and always sets `version: 1`.

## Schema Reference

The JSON Schema (Draft 2020-12) is shipped in the package at `packages/core/schema/teeth-chart-spec.schema.json` and hosted at:

```
https://blueheartsworkshop.github.io/teeth-graph/schema/teeth-chart-spec.schema.json
```

All top-level fields are optional (`required` is empty) and `additionalProperties` is `false`.

| Key               | Type / Allowed Values                                                                 | Description                                         |
| ----------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `version`         | `1`                                                                                   | Optional schema version literal.                    |
| `name`            | `string`                                                                              | Optional chart label/name.                          |
| `dentition`       | `"permanent" \| "primary" \| "mixed"`                                                 | Dentition mode.                                     |
| `notation`        | `"FDI" \| "UNIVERSAL"`                                                                | Display tooth numbering system.                     |
| `renderer`        | `"svg" \| "canvas"`                                                                   | Preferred renderer.                                 |
| `theme`           | `"default" \| "clinical" \| "radiology" \| "pediatric" \| "high-contrast" \| "paper"` | Built-in chart theme preset.                        |
| `statuses`        | `Record<FdiToothCode, ToothStatus>`                                                   | Map of FDI tooth codes to clinical statuses.        |
| `supernumeraries` | `SupernumeraryTooth[]`                                                                | Optional list of supernumerary teeth.               |
| `notes`           | `Record<FdiToothCode, string>`                                                        | Map of FDI tooth codes to free-text clinical notes. |

### Valid `toothStatus` values

`healthy`, `caries`, `filled`, `crown`, `implant`, `root-canal`, `missing`, `impacted`, `pontic`, `retained-root`.

### Valid FDI tooth codes

- Permanent: `11`–`18`, `21`–`28`, `31`–`38`, `41`–`48`
- Primary: `51`–`55`, `61`–`65`, `71`–`75`, `81`–`85`

### `supernumeraryTooth` fields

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

## Runtime Validation Checks

`validateTeethChartSpec` collects all issues into `TeethChartSpecError.issues` and rejects:

- Non-plain root or nested objects (`invalid-type`, `invalid-statuses`, `invalid-notes`, `invalid-supernumerary`)
- Prototype pollution keys (`__proto__`, `constructor`, `prototype`) (`prototype-pollution`)
- Unknown keys at top level or inside supernumeraries (`unknown-key`)
- Invalid `version`, `name`, `dentition`, `notation`, `renderer`, `theme`
- Invalid or non-canonical FDI tooth keys/codes and non-finite numbers (`invalid-tooth-code`, `non-finite-number`)
- Invalid tooth status values (`invalid-status`)
- Missing/empty or duplicate supernumerary IDs (`missing-required-field`, `invalid-id`, `duplicate-supernumerary-id`)

## IDE Autocomplete

Add the schema directive as the first line of any YAML file (supported by VS Code with the YAML extension):

```yaml
# yaml-language-server: $schema=https://blueheartsworkshop.github.io/teeth-graph/schema/teeth-chart-spec.schema.json
```

For local/offline schemas inside a project with `@blueheartsworkshop/teeth-graph` installed, point to:

```yaml
# yaml-language-server: $schema=./node_modules/@blueheartsworkshop/teeth-graph/schema/teeth-chart-spec.schema.json
```

## Framework Integration

See [Framework integration](./frameworks.md#yaml-spec-integration) for React, Vue 3, Svelte 5, and Web Component examples.
