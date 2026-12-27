# Contributing

## 1. Prerequisites

- Node.js `>=22` and `pnpm@12.29.0`. Use the versions declared in the root [package.json](package.json).
- Chromium for browser tests. Install the Playwright build with `pnpm exec playwright install chromium`.
- Blender 5.x is required only to regenerate the GLB. Follow the [headless GLB workflow](docs/TROUBLESHOOTING.md#5-blender-5x-헤드리스-glb-재생성) for generation and validation.

From the repository root, install the workspace dependencies with `pnpm install --frozen-lockfile`.

## 2. Monorepo layout

| Path                                             | Contents                                                                                      |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `packages/core`                                  | Tooth numbering, ranges, 2D chart models, Canvas rendering, and shared CSS                    |
| `packages/react`                                 | React grid and anatomical SVG charts                                                          |
| `packages/vue`, `packages/svelte`, `packages/wc` | Vue, Svelte, and Web Component grid charts                                                    |
| `packages/3d`                                    | Three.js controller, React wrapper, bundled GLB, and Blender generator                        |
| `apps/demo`                                      | Vite integration demo for the 2D and 3D views                                                 |
| `apps/storybook`                                 | Component, theme, and utility stories                                                         |
| `scripts/*`                                      | Package and release checks, distribution smoke test, coverage summary, and stylesheet copying |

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
| `pnpm storybook`          | `pnpm --filter storybook storybook`     |

Run `pnpm build` before `pnpm check:packages` so the tarballs contain the current build. `pnpm check:release` verifies that all six packages share a version and both changelogs contain its heading. On a tag build, it also checks the tag against that version. [Package check](scripts/check-packages.mjs) · [Release check](scripts/check-release.mjs)

## 4. Code and documentation

- Follow [Biome configuration](biome.json) for formatting, lint, and import organization. The formatter uses two-space indentation and a 120-column line width. JavaScript and TypeScript use double quotes, trailing commas, and semicolons. Review the diff after `pnpm format`, which writes fixes across its configured scope.
- Keep TSDoc on exported APIs aligned with the implementation and public types. Document actual defaults, accepted inputs, return values, and errors where applicable. Keep `@param` names and examples aligned with the signature. A documentation-only edit must preserve runtime behavior and type signatures.
- Update the English and Korean versions of paired READMEs and changelogs in the same PR. Keep API examples, defaults, commands, and version notes aligned. [English README](README.md) · [Korean README](README.ko.md) · [English changelog](CHANGELOG.md) · [Korean changelog](CHANGELOG.ko.md)
- Never commit `.stryker-tmp/`. Stryker uses it as a temporary workspace. [Stryker configuration](stryker.config.mjs)

## 5. Pull request checklist

- [ ] Describe the change, affected packages, and verification results.
- [ ] Run `pnpm lint`, `pnpm typecheck`, and `pnpm test:coverage`. Verify keyboard interaction and accessible output in the browser when changing chart behavior. [CI workflow](.github/workflows/ci.yml) · [Accessibility](docs/ACCESSIBILITY.md)
- [ ] Run `pnpm build`, `pnpm check:packages`, and `pnpm check:release` for changes affecting package output or release metadata.
- [ ] Run `pnpm test:mutation:core` when changing logic covered by the Core mutation configuration. Keep generated test artifacts out of the diff. [Mutation workflow](.github/workflows/mutation.yml)
- [ ] Update affected English and Korean documentation and verify relative links. If the GLB changed, include the checks from the [GLB workflow](docs/TROUBLESHOOTING.md#5-blender-5x-헤드리스-glb-재생성).
