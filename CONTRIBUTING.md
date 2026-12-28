# Contributing

## 1. Prerequisites

- Node.js `>=22` and `pnpm@12.29.0`. Enable Corepack (`corepack enable`) and let it provision the `packageManager` pinned in the root [package.json](package.json). Use the same versions locally and in CI.
- Chromium for browser tests. Install the Playwright build with `pnpm exec playwright install chromium`. On Ubuntu CI, use `pnpm exec playwright install --with-deps chromium`.
- Blender 5.x is required only to regenerate the GLB. Follow the [headless GLB workflow](docs/TROUBLESHOOTING.md#5-blender-5x-헤드리스-glb-재생성) for generation and validation.

From the repository root, install the workspace dependencies with `pnpm install`. CI uses `pnpm install --frozen-lockfile`; do not commit a lockfile change unrelated to a dependency change.

## 2. Monorepo structure

The workspace contains `packages/*`, `apps/*`, and `scripts/*`:

| Path               | Package / name                           | Contents                                                                                                                                             |
| ------------------ | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core`    | `@blueheartsworkshop/teeth-graph`        | Tooth numbering, ranges, 2D chart models, Canvas rendering, and shared CSS. Zero runtime dependencies                                                |
| `packages/react`   | `@blueheartsworkshop/teeth-graph-react`  | React grid and anatomical SVG charts; peer React and React DOM `>=18`                                                                                |
| `packages/vue`     | `@blueheartsworkshop/teeth-graph-vue`    | Vue grid chart; peer Vue `^3.5.0`                                                                                                                    |
| `packages/svelte`  | `@blueheartsworkshop/teeth-graph-svelte` | Svelte grid chart and server entry; peer Svelte `^5.20.0`                                                                                            |
| `packages/wc`      | `@blueheartsworkshop/teeth-graph-wc`     | `<teeth-graph>` custom element in light DOM; no external framework peers                                                                             |
| `packages/3d`      | `@blueheartsworkshop/teeth-graph-3d`     | Three.js controller, `/react` wrapper, bundled `dental-arch.glb`, and Blender generator; peer Three.js `>=0.160.0` and optional React `^18 \|\| ^19` |
| `apps/demo`        | `demo` (private)                         | Vite integration demo for the 2D and 3D views                                                                                                        |
| `apps/storybook`   | `storybook` (private)                    | Component, theme, and utility stories                                                                                                                |
| `apps/site`        | `site` (private)                         | Documentation site                                                                                                                                   |
| `apps/demo-vue`    | `demo-vue` (private)                     | Vue integration demo                                                                                                                                 |
| `apps/demo-svelte` | `demo-svelte` (private)                  | Svelte integration demo                                                                                                                              |
| `apps/demo-wc`     | `demo-wc` (private)                      | Web Component integration demo                                                                                                                       |
| `scripts/*`        | Node scripts                             | `check-packages.mjs`, `check-release.mjs`, `copy-styles.mjs`, `smoke-dist.mjs`, and `coverage-summary.mjs`                                           |
| `docs`             | Korean manuals                           | [Architecture](docs/ARCHITECTURE.md), [accessibility](docs/ACCESSIBILITY.md), and [troubleshooting](docs/TROUBLESHOOTING.md)                         |

## 3. Root scripts

Run these commands from the repository root. The definitions below match [package.json](package.json).

| Command                   | Script definition                       |
| ------------------------- | --------------------------------------- |
| `pnpm build`              | `pnpm -r --filter "./packages/*" build` |
| `pnpm typecheck`          | `pnpm -r typecheck`                     |
| `pnpm lint`               | `biome check .`                         |
| `pnpm format`             | `biome check --write .`                 |
| `pnpm test`               | `vitest run`                            |
| `pnpm test:unit`          | `vitest run --project unit`             |
| `pnpm test:browser`       | `vitest run --project browser`          |
| `pnpm test:coverage`      | `vitest run --coverage`                 |
| `pnpm test:mutation:core` | `stryker run`                           |
| `pnpm check:packages`     | `node scripts/check-packages.mjs`       |
| `pnpm check:release`      | `node scripts/check-release.mjs`        |
| `pnpm dev`                | `pnpm --filter demo dev`                |
| `pnpm dev:site`           | `pnpm --filter site dev`                |
| `pnpm build:site`         | `pnpm --filter site build`              |
| `pnpm dev:demo-vue`       | `pnpm --filter demo-vue dev`            |
| `pnpm dev:demo-svelte`    | `pnpm --filter demo-svelte dev`         |
| `pnpm dev:demo-wc`        | `pnpm --filter demo-wc dev`             |
| `pnpm storybook`          | `pnpm --filter storybook storybook`     |

Run `pnpm install` once after checkout. Run `pnpm build` before `pnpm check:packages` so the tarballs contain the current build. `pnpm check:release` verifies that all six packages share a version and both changelogs contain its heading. On a tag build, it also checks the tag against that version. `pnpm test` runs all Vitest projects (both `unit` and `browser`) once; `pnpm test:unit` and `pnpm test:browser` run one project each. [Package check](scripts/check-packages.mjs) · [Release check](scripts/check-release.mjs) · [Vitest configuration](vitest.config.ts)

Typical verification before a pull request:

1. `pnpm format` and `pnpm lint`, then review the diff.
2. `pnpm typecheck`.
3. `pnpm test:coverage` (includes unit and browser projects; requires the Playwright Chromium build).
4. For package output or release metadata changes: `pnpm build`, `pnpm check:packages`, `pnpm check:release`.
5. For Core logic covered by Stryker: `pnpm test:mutation:core`.
6. For 3D/GLB or browser API changes: follow the [troubleshooting manual](docs/TROUBLESHOOTING.md) and run `pnpm test:browser`.

## 4. Code and documentation

- Follow [Biome configuration](biome.json) for formatting, lint, and import organization. The formatter uses two-space indentation and a 120-column line width. JavaScript and TypeScript use double quotes, trailing commas, and semicolons. The linter uses the `recommended` preset and organizes imports. `**/*.vue`, `**/*.svelte`, `**/dist`, `**/node_modules`, `**/coverage`, `**/reports`, `**/.stryker-tmp`, and `**/.codegraph` are excluded from Biome's file set, so format Svelte/Vue files and review them manually. Review the diff after `pnpm format`, which writes fixes across its configured scope.
- Keep TSDoc on exported APIs aligned with the implementation and public types. Document actual defaults, accepted inputs, return values, and errors where applicable. Keep `@param` names and examples aligned with the signature. A documentation-only edit must preserve runtime behavior and type signatures.
- Update the English and Korean versions of paired documentation in the same PR: root `README.md` / `README.ko.md`, `CHANGELOG.md` / `CHANGELOG.ko.md`, and each `packages/*/README.md` / `README.ko.md`. Keep API examples, defaults, commands, and version notes aligned. [English README](README.md) · [Korean README](README.ko.md) · [English changelog](CHANGELOG.md) · [Korean changelog](CHANGELOG.ko.md)
- Never commit `.stryker-tmp/`. Stryker uses it as a temporary workspace and it is excluded from Biome. [Stryker configuration](stryker.config.mjs) · [`.gitignore`](.gitignore)

## 5. Pull request checklist

- [ ] Describe the change, affected packages, and verification results.
- [ ] Run `pnpm lint`, `pnpm typecheck`, and `pnpm test:coverage`. Verify keyboard interaction and accessible output in the browser when changing chart behavior. [CI workflow](.github/workflows/ci.yml) · [Accessibility](docs/ACCESSIBILITY.md)
- [ ] Run `pnpm build`, `pnpm check:packages`, and `pnpm check:release` for changes affecting package output or release metadata.
- [ ] Run `pnpm test:mutation:core` when changing logic covered by the Core mutation configuration. Keep generated test artifacts out of the diff. [Mutation workflow](.github/workflows/mutation.yml)
- [ ] Update affected English and Korean documentation and verify relative links. If the GLB changed, include the checks from the [GLB workflow](docs/TROUBLESHOOTING.md#5-blender-5x-헤드리스-glb-재생성).
