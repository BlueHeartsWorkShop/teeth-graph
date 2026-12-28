[한국어](./storybook.ko.md)

# Storybook

[Open the live Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) to explore interactive dental charts, clinical examples, theming, and core utilities.

## Run locally

From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm storybook          # http://localhost:6006
pnpm build-storybook    # apps/storybook/storybook-static/
```

Storybook uses React and Vite and resolves workspace package sources via the `teeth-graph-source` condition. Open a story in **Canvas** to interact with the chart and use **Controls** where the story exposes arguments.

Use the globe icon in the toolbar to select **English (EN)** or **한국어 (KO)**. English is the default. The switch changes supported story labels and descriptions. MDX guides display English and Korean together. Use **Color scheme** to preview System, Light, or Dark.

## Story map

The story files are in `apps/storybook/src/`. The first column matches the sidebar group names.

| Sidebar group                              | Story file                          | What to try                                                                                                                      |
| ------------------------------------------ | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Components/TeethGraph                      | `TeethGraph.stories.tsx`            | FDI SVG, HiDPI Canvas, Universal notation, missing teeth, interactive selection, and fixed-notation wrappers                     |
| Components/AnatomicalTeethGraph            | `AnatomicalTeethGraph.stories.tsx`  | Arch and linear layouts, primary and mixed dentition, supernumerary teeth, and clinical status legends                           |
| Components/TeethGraph3D                    | `TeethGraph3D.stories.tsx`          | Interactive 3D arch, dark radiology theme, mixed dentition, clinical statuses, and synchronized 2D/3D selection                  |
| Clinical/Playground                        | `Playground.stories.tsx`            | Edit a chart and review tooth range summaries in Charting Workbench                                                              |
| Clinical/Showcases                         | `Showcases.stories.tsx`             | Restorative and implant planning, pediatric mixed dentition, orthodontics with supernumerary teeth, radiology, and a paper chart |
| Clinical/Supernumerary and Mixed Dentition | `SupernumeraryAndMixed.stories.tsx` | Compare arch and linear layouts and inspect placement and click results                                                          |
| Design System/Theming                      | `Theming.stories.tsx`               | Compare theme presets and light/dark variants, override CSS tokens, and inspect the clinical status palette                      |
| Core/Utilities                             | `Utilities.stories.tsx`             | Convert FDI and Universal codes, group contiguous teeth, format ranges, and generate accessible chart summaries                  |

## MDX guides

`apps/storybook/src/Introduction.mdx` covers installation, the package lineup, and links to the stories. The remaining MDX files are in `apps/storybook/src/guides/`.

| Sidebar guide                     | MDX file                    | Topics                                                                        |
| --------------------------------- | --------------------------- | ----------------------------------------------------------------------------- |
| Clinical Charting                 | `ClinicalCharting.mdx`      | Numbering, dentition modes, status precedence, and supernumerary teeth        |
| Theming & CSS Tokens              | `ThemingAndTokens.mdx`      | Presets, `--tg-*` tokens, dark mode, and contrast                             |
| Framework Integration             | `FrameworkIntegration.mdx`  | Integration examples for Core, React, Vue, Svelte, Web Components, and 3D     |
| Accessibility                     | `Accessibility.mdx`         | Keyboard navigation, accessible names and summaries, and high-contrast checks |
| Supernumerary and Mixed Dentition | `SupernumeraryAndMixed.mdx` | Shared data and placement examples across adapters and the 3D controller      |
| 3D Viewer                         | `ThreeDViewer.mdx`          | WebGL setup, jaw and camera controls, state synchronization, and cleanup      |

When an API or example changes, update the affected stories, their explicit `argTypes`, and the corresponding MDX and site docs. Verify the static build with `pnpm build-storybook`.

See also [Clinical charting](./clinical-charting.md), [Theming](./theming.md), and the [3D viewer guide](./3d.md).
