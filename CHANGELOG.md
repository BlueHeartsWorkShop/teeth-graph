# Changelog

[한국어](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/CHANGELOG.ko.md)

All six packages share one version number.

## [0.3.0] - 2026-12-29

- **Core (`@blueheartsworkshop/teeth-graph`)**: Add built-in zero-dependency YAML parser (`parseTeethChartYaml`) in `packages/core/src/spec/yaml.ts`; allow passing raw YAML strings directly to `validateTeethChartSpec` and `createTeethChartFromSpec`.
- **Adapters (`react`, `vue`, `svelte`, `wc`)**: Add 1-prop `spec?: string | TeethChartSpec` support across `AnatomicalTeethGraph`, `TeethGraph` (React, Vue, Svelte), and `<teeth-graph>` Web Component (attribute and property `spec`), with memoized parsing and explicit prop/attribute overrides.
- **Docs & Site**: Update `docs/yaml-spec(.ko).md`, `docs/frameworks(.ko).md`, `README(.ko).md`, and homepage examples to lead with zero-dependency YAML-first usage.

## [0.2.0] - 2026-12-29

- **Core (`@blueheartsworkshop/teeth-graph`)**: declarative YAML/JSON dental chart spec (`packages/core/src/spec/`), `validateTeethChartSpec`, `createTeethChartFromSpec`, `serializeTeethChartSpec`, `TeethChartSpecError`, JSON Schema Draft 2020-12 (`packages/core/schema/teeth-chart-spec.schema.json`), and `./spec` export + root re-exports.
- **3D (`@blueheartsworkshop/teeth-graph-3d`)**: Shift all primary teeth consistently inward in `dentition="mixed"` even when their permanent successor is `missing` or absent (fixes #1); extract pure 3D layout helpers (`layout.ts`) with unit tests; transform `impacted` offsets into parent-local space for nested GLB nodes; track shifted primary tooth references for supernumerary meshes and rebuild them when `dentition` changes; clear stale supernumerary hover state using active rendered meshes.
- **Docs & examples**: Add `MixedMissingSuccessors3D` Storybook example and update EN/KO 3D, API, architecture, and package README guides.

## 0.1.3 - 2026-12-29

- **3D (`@blueheartsworkshop/teeth-graph-3d`)**: Shift all primary teeth consistently inward in `dentition="mixed"` even when their permanent successor is `missing` or absent (fixes #1); extract pure 3D layout helpers (`layout.ts`) with unit tests; transform `impacted` offsets into parent-local space for nested GLB nodes; track shifted primary tooth references for supernumerary meshes and rebuild them when `dentition` changes; clear stale supernumerary hover state using active rendered meshes.
- **Docs & examples**: Add `MixedMissingSuccessors3D` Storybook example and update EN/KO 3D, API, architecture, and package README guides.

## 0.1.2 - 2026-12-28

- **3D (`@blueheartsworkshop/teeth-graph-3d`)**: Dispose parsed GLB geometries and single/array materials when `dispose()` is called before loading finishes; add `disposed` guard to `resetCamera()`, `Number.isFinite` guard for `jawOpen`, `Object.hasOwn` map fallbacks, `isFdiTooth` checks for supernumerary references, and `ResizeObserver` existence guard.
- **Core (`@blueheartsworkshop/teeth-graph`)**: Whitelist theme IDs in `getThemeClassName()`, guard `resolveStatus()` and supernumerary `kind`/`status` lookups with `Object.hasOwn` fallbacks (`healthy`/`conical`), and fix the `.tg-anatomical__supernumerary + .tg-anatomical__label` sibling selector in `styles.css`.
- **Adapters (`react`, `vue`, `svelte`, `wc`)**: Unify `theme` preset support across Vue, Svelte, and Web Component (including supernumerary strips), switch Svelte inline styling to CSSOM `style:*` directives to prevent CSS injection, replace Web Component focus restore selector interpolation with data comparison and add `Array.isArray` setter guards, and add `aria-hidden="true"` to React grid glyphs.
- **Docs & scripts**: Convert changelog language links to absolute GitHub URLs, sync `docs/theming*.md` and `docs/ACCESSIBILITY*.md`, and extend `scripts/smoke-dist.mjs` with Node SSR import checks for `@blueheartsworkshop/teeth-graph-3d` and `/react`.

## 0.1.1 - 2026-12-28

- Completed red-team & EGM verification across all 6 packages (`core`, `react`, `vue`, `svelte`, `wc`, `3d`), documentation site, and Storybook with zero actionable findings.

## 0.1.0

Initial release.

- `@blueheartsworkshop/teeth-graph`: ISO 3950 (FDI) and ADA Universal conversion for 32 permanent and 20 primary teeth,
  contiguous grouping, range formatting, grid layout, 2D anatomical odontogram layout (`buildAnatomicalChart` for `arch`
  and `linear`), 5 built-in theme presets (`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`), clinical
  `ToothStatus` coloring (`caries`, `filled`, `crown`, `implant`, `root-canal`, `missing`, `impacted`, `pontic`,
  `retained-root`), and HiDPI Canvas rendering.
- `@blueheartsworkshop/teeth-graph-react`, `-vue`, `-svelte` and `-wc`: SVG, Canvas and Universal text charts with optional
  pointer and keyboard selection, plus `AnatomicalTeethGraph` in React.
- `@blueheartsworkshop/teeth-graph-3d`: Interactive Three.js 3D dental arch viewer (`createTeethGraph3D` and React
  `TeethGraph3D`) with a clean-room MIT procedural 52-tooth + gingiva + articulated jaw GLB (`dental-arch.glb`) synced
  with FDI selection, tooth statuses, jaw opening, and themes.
- Light, dark, and preset themes through CSS custom properties.
- Mixed dentition (`dentition="mixed"`): the 32 permanent and 20 primary teeth shown together by `buildAnatomicalChart`
  (`arch` and `linear`), React `AnatomicalTeethGraph`, and the 3D viewer. The grid charts have no `dentition` option.
- Supernumerary teeth (`SupernumeraryTooth[]` through `supernumerary`), identified by their own `id` rather than an FDI
  code, with `conical`, `tuberculate`, `supplemental` and `odontoma` kinds and `between` / `near` / `side` placement:
  - Core: `buildAnatomicalChart` cells and the accessible summary (`describeTeethGraph`,
    `formatSupernumerarySummary`).
  - React, Vue, Svelte and Web Component grid charts: a labelled badge strip after the chart (placement fields are not
    used). Badges become buttons with `onSupernumeraryClick` (React, Svelte), `@supernumerary-click` (Vue), or the
    `interactive` attribute and `supernumerary-click` event (Web Component).
  - React `AnatomicalTeethGraph`: positioned SVG outlines per kind.
  - 3D: procedural meshes per kind, with `onSupernumeraryClick` and `onSupernumeraryHover`.
- Extended clinical statuses `impacted`, `pontic` and `retained-root`, with matching `TOOTH_STATUS_COLORS` entries and
  `--tg-status-*` CSS custom properties. In 3D, `impacted` also offsets the tooth toward the gum and `retained-root`
  shortens it.
