[한국어](./TROUBLESHOOTING.ko.md)

# Troubleshooting

Record the browser, OS and package versions that reproduce the symptom, plus the first console error. For 3D failures, check WebGL initialization, then GLB transfer, then model interpretation.

## 1. WebGL and lifecycle

| Symptom                                                                                 | Cause                                                                             | Check                                                                                                                 | Action                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The 3D area is empty and initialization throws                                          | WebGL 2 unavailable, browser policy or GPU initialization failure                 | Run `document.createElement("canvas").getContext("webgl2")` on a new canvas and inspect `chrome://gpu` in Chromium    | Run in a GPU-capable browser. Direct integrations should catch errors from `createTeethGraph3D` and show a 2D view. `onError` is the GLB load error callback.                             |
| A working view suddenly turns black                                                     | WebGL context loss or GPU resource shortage                                       | Check the `webglcontextlost` event on the renderer canvas and the console                                             | Switch to the 2D view to keep input working. To retry, dispose the old view, remount, and confirm `onLoad` and rendering.                                                                 |
| WebGL fails only in headless CI Chromium                                                | No virtual GPU, software rendering disabled, or different Chromium launch options | Check WebGL 2 with the same executable. Check the Chromium settings in `vitest.config.ts` and the `CHROMIUM` variable | If the test-only Chromium supports SwiftShader, pass `--use-angle=swiftshader --enable-unsafe-swiftshader` through Playwright `launchOptions.args`. These flags are not project defaults. |
| Repeatedly opening and closing the view accumulates GPU memory, canvases and frame work | Missing controller cleanup or double mount                                        | After closing, confirm the canvas is removed from the DOM and frame work stops in a Performance recording             | Direct integrations call `controller.dispose()` on every unmount and replacement path. React `TeethGraph3D` calls it in effect cleanup. Apply state changes with `controller.setState()`. |

Verify repeated mounting by closing the view both before and after the model loads and reopening the 3D screen. `dispose()` is safe to call repeatedly. An already started GLTFLoader request is not cancelled, and loader callbacks after dispose do not update the scene. [3D controller](../packages/3d/src/index.ts) · [React wrapper](../packages/3d/src/react.tsx)

<a id="2-glb-전송-및-호스팅"></a>

## 2. GLB transfer and hosting

| Symptom                                                         | Cause                                                                  | Check                                                                                              | Action                                                                                                                                                                                                     |
| --------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GLB 404 or an HTML parse error                                  | The asset is not in the build output, or an SPA fallback returned HTML | In DevTools Network check the final URL, status and body. The first 4 bytes of a GLB are `glTF`.   | Include the asset in the build output and pass the real URL to `modelUrl`.                                                                                                                                 |
| A cross-origin GLB request is blocked by CORS                   | The asset host does not allow the app origin                           | Compare the app Origin with the final response's `Access-Control-Allow-Origin`                     | Host on the same origin or configure the asset host to allow the app origin.                                                                                                                               |
| A `connect-src` CSP violation in the console                    | CSP blocks the model origin                                            | Check the page's CSP header and the final origin after redirects                                   | Allow the real model origin in `connect-src`. Without `connect-src`, `default-src` applies. [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src) |
| `onLoad` fires but tooth selection or jaw rotation does nothing | Node names, mesh names or the lower jaw pivot contract are broken      | Compare GLB nodes and parents with [Architecture](ARCHITECTURE.md#4-3d-dentition-and-pbr-pipeline) | Restore FDI names, UVs, parents and pivot, then run the GLB audit below.                                                                                                                                   |

By default `getDefaultDentalArchModelUrl()` computes the URL with `new URL("../assets/dental-arch.glb", import.meta.url)`. To make asset handling explicit in your build tool, use the matching approach.

| Environment | What to do                                                                                                                                                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Vite        | `import modelUrl from "@blueheartsworkshop/teeth-graph-3d/dental-arch.glb?url"`. [Vite asset guide](https://vite.dev/guide/assets.html) · [Demo](../apps/demo/src/App.tsx)                                                                                                                       |
| Next.js     | Copy the bundled GLB to `public/models/dental-arch.glb` and pass `modelUrl="/models/dental-arch.glb"`. Include the base path for sub-path deployments. [Next.js public folder](https://nextjs.org/docs/app/api-reference/file-conventions/public-folder)                                         |
| Webpack 5   | Add `{ test: /\.glb$/i, type: "asset/resource" }` to `module.rules` and import `@blueheartsworkshop/teeth-graph-3d/dental-arch.glb`. If TypeScript requires it, declare the default export of `*.glb` modules as `string`. [Webpack Asset Modules](https://webpack.js.org/guides/asset-modules/) |

## 3. SSR and browser APIs

| Symptom                                                                    | Cause                                                                 | Check                                                                              | Action                                                                                                                                            |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `window` / `document` errors or WebGL initialization failure on the server | A DOM renderer was called during SSR                                  | Find top-level module code and controller calls in render functions from the stack | Pure core utilities and 2D SVG are safe for SSR. Move 3D initialization to client mount with a real container.                                    |
| `ResizeObserver is not defined`                                            | 3D creates an observer directly, or host code used browser APIs early | Check `typeof ResizeObserver` at mount time                                        | Run in a supported browser or provide an observer before initialization. 2D `observeFdiCanvas` falls back to the initial draw plus window resize. |
| Canvas 2D is empty                                                         | The canvas is not mounted yet or a 2D context is unavailable          | Check the actual canvas and `getContext("2d")`                                     | Draw after mount. Use SVG or text where canvas is unavailable.                                                                                    |
| `customElements` error or unregistered tag                                 | Registration attempted on the server or skipped in the browser        | Check `customElements.get("teeth-graph")` in the browser                           | Call `defineTeethGraph()` on the client. It checks for a missing registry and duplicate registration.                                             |

- **Next.js App Router.** Inside a `"use client"` wrapper load with `dynamic(() => import("@blueheartsworkshop/teeth-graph-3d/react").then(m => m.TeethGraph3D), { ssr: false })`. Keep direct DOM API use in effects. [Next.js lazy loading](https://nextjs.org/docs/app/guides/lazy-loading)
- **Nuxt 3.** Put the 3D DOM host in `<ClientOnly>` or a `.client.vue` file and import and initialize in `onMounted`. Register the Web Component from a `.client.ts` plugin. [Nuxt ClientOnly](https://nuxt.com/docs/3.x/api/components/client-only)
- **SvelteKit.** Dynamically import 3D inside `onMount`. For browser-only branches outside mount hooks use `browser` from `$app/environment`. Skip initialization if unmounted before the async import finishes, and return the cleanup synchronously from the mount hook. [SvelteKit environment flags](https://svelte.dev/docs/kit/$app-environment)

## 4. Styles and Retina

| Symptom                                                      | Cause                                                                     | Check                                                                            | Action                                                                                                                                                                            |
| ------------------------------------------------------------ | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SVG uses default colors and focus and gum styles are missing | The public style entry is not imported                                    | Check `.tg` rules and the computed `--tg-fg` in DevTools                         | Import `<package>/styles.css` of your 2D package at the app entry, e.g. `import "@blueheartsworkshop/teeth-graph-react/styles.css"`. The Core style entry also works directly.    |
| Canvas is blurry on Retina                                   | The backing store matches the CSS size, or it is not redrawn after resize | For CSS 200×50 at DPR 2, `canvas.width=400` and `canvas.height=100` are expected | Set the display size in CSS and use `observeFdiCanvas`. When calling `renderFdiCanvas` yourself, pass CSS pixel sizes and the DPR if needed, and redraw when size or DPR changes. |

<a id="5-blender-5x-헤드리스-glb-재생성"></a>

## 5. Regenerating the GLB headlessly with Blender 5.x

1. From the root, confirm Blender 5.x with `blender --version`. To replace the reference asset run `pnpm --filter @blueheartsworkshop/teeth-graph-3d build:glb`. It runs `blender --background --python scripts/generate-dental-arch.py -- assets/dental-arch.glb` in the package directory and overwrites the existing file.
2. To generate a candidate only, export to another location as below. Compare the size with the current 2,037,784 bytes (about 1.94 MiB). When judging an increase, check mesh and attribute counts and added images.

   ```sh
   artifact_dir=$(mktemp -d)
   blender --background --python-exit-code 1 \
     --python packages/3d/scripts/generate-dental-arch.py -- "$artifact_dir/dental-arch.glb"
   wc -c "$artifact_dir/dental-arch.glb" packages/3d/assets/dental-arch.glb
   ```

3. Save the code below as a temporary `audit.py` and run `blender --background --python-exit-code 1 --python "$artifact_dir/audit.py" -- "$artifact_dir/dental-arch.glb"`. Vertices split at UV seams and color boundaries are merged only in the inspection copy.

   ```python
   import sys

   import bmesh
   import bpy

   bpy.ops.wm.read_factory_settings(use_empty=True)
   bpy.ops.import_scene.gltf(
       filepath=sys.argv[sys.argv.index("--") + 1], merge_vertices=True
   )
   objects = {obj.name: obj for obj in bpy.context.scene.objects}
   root = objects["dental_arch_root"]
   assert root.type == "EMPTY" and root.parent is None
   assert {obj.name for obj in root.children} == {"upper_jaw", "lower_jaw"}
   for jaw, quadrants in {"upper": (1, 2, 5, 6), "lower": (3, 4, 7, 8)}.items():
       parent = objects[f"{jaw}_jaw"]
       assert parent.type == "EMPTY"
       expected = {
           f"tooth_{quadrant * 10 + position}"
           for quadrant in quadrants
           for position in range(1, 9 if quadrant < 5 else 6)
       }
       assert {obj.name for obj in parent.children} == expected | {f"gingiva_{jaw}"}

   meshes = [obj for obj in objects.values() if obj.type == "MESH"]
   assert len(objects) == 57 and len(meshes) == 54
   for obj in meshes:
       assert obj.data.uv_layers and obj.data.color_attributes, obj.name
       mesh = bmesh.new()
       mesh.from_mesh(obj.data)
       bmesh.ops.remove_doubles(mesh, verts=list(mesh.verts), dist=1e-6)
       assert mesh.edges and all(
           edge.is_manifold and edge.is_contiguous for edge in mesh.edges
       ), obj.name
       assert mesh.calc_volume(signed=True) > 0, obj.name
       mesh.free()
   print("PASS: 57 nodes, 54 closed outward-facing meshes")
   ```

4. Confirm the generator's `finish_mesh` calls `bmesh.ops.recalc_face_normals`. In Storybook or the demo, zoom into the upper palate and lower lingual floor with back-face culling. If outer faces disappear when opening the mouth or rotating, fix face orientation in the generation step and audit again. The generator location and UV/pivot contract are in [Architecture](ARCHITECTURE.md#4-3d-dentition-and-pbr-pipeline).

## 6. Tests and CI

| Symptom                                                        | Cause                                                                        | Check                                                                                    | Action                                                                                                                   |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Playwright executable missing or Linux shared libraries absent | Chromium or OS dependencies for the current Playwright version not installed | Check the executable path in the error and the `CHROMIUM` value                          | Locally run `pnpm exec playwright install chromium`. Ubuntu CI runs `pnpm exec playwright install --with-deps chromium`. |
| `listen EPERM` or `EADDRINUSE`                                 | The Vitest browser server cannot bind loopback or the port is taken          | Check the address and port in the error and loopback permissions                         | Rerun `pnpm test:browser` where loopback is allowed and the port is free. `pnpm test:unit` can run separately.           |
| CI fails on Biome diagnostics                                  | Format, lint or import order violations                                      | Reproduce with `pnpm lint` (`biome check .`)                                             | Fix the diagnostics in the affected files and check again.                                                               |
| Browser tests fail waiting for the model                       | WebGL or GLB load failed                                                     | Check the `onLoad` wait in `packages/3d/src/3d.browser.test.tsx` and the browser console | Apply sections 1 and 2, then rerun `pnpm test:browser`.                                                                  |

Run the same coverage check as CI with `pnpm test:coverage`. [CI workflow](../.github/workflows/ci.yml) · [Vitest configuration](../vitest.config.ts)

## 7. Non-standard dentition

### 7.1 3D supernumerary meshes are rebuilt repeatedly or not updated

| Symptom                                                           | Cause                                                                   | Check                                                             | Action                                                                  |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Meshes are released and rebuilt on every parent re-render         | An inline array or `filter` / `map` result is passed as `supernumerary` | Check whether `===` between renders is `false`                    | Keep the reference with a module constant, `useState` or `useMemo`      |
| A hovered tooth is dropped and `onSupernumeraryHover(null)` fires | The new array lacks the previous tooth **object**                       | Check whether the hover callback's state update recreates objects | Reuse the same objects for unchanged items and keep the array reference |
| The array was modified but position and shape stay                | The existing array was mutated with `push` or property assignment       | Check whether `setState` receives the same reference              | Pass a new array with new objects for changed items                     |

```tsx
// Module constant: a list that never changes
const EXTRA: readonly SupernumeraryTooth[] = [{ id: "mesiodens", arch: "upper", between: [11, 21] }];

// State inside the component: a list that changes
const [extra, setExtra] = useState(EXTRA);
const select = (id: string) =>
  setExtra((list) => list.map((tooth) => (tooth.id === id ? { ...tooth, selected: !tooth.selected } : tooth)));

<TeethGraph3D supernumerary={extra} onSupernumeraryClick={(tooth) => select(tooth.id)} />;
```

Changing only `selected`, `missing`, `statuses`, `jawOpen` or `theme` does not rebuild supernumerary meshes. With the controller, omitting `supernumerary` in `setState` keeps the current list and passing `undefined` explicitly removes it.

### 7.2 A supernumerary tooth does not appear next to the given tooth

| Symptom                                             | Cause                                                                        | Action                                                                                |
| --------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| It appears on the midline in 2D                     | `between` / `near` is in the other arch or not in the current `dentition`    | Match `arch` with the reference code; use `primary` or `mixed` for primary references |
| 2D and 3D positions differ                          | 3D finds reference teeth regardless of dentition, 2D only in the current one | Align `dentition` as above                                                            |
| Missing only in 3D                                  | The tooth's `status` is `"missing"` or the GLB is not loaded yet             | Check `status` and the `onLoad` call                                                  |
| Placement and shape are not visible in a grid chart | The grid shows only a label badge list                                       | Use `AnatomicalTeethGraph` or the 3D view                                             |

### 7.3 Do FDI codes collide in mixed dentition?

No. The tens digit is the quadrant: permanent teeth use 1–4 (11–48) and primary teeth 5–8 (51–85). The ranges do not overlap, so both can be given in `selected`, `missing` and `statuses`. Not every integer in a range is valid: permanent positions are 1–8 and primary 1–5. Check external input with `isFdiTooth`.

Screen position is a separate matter. In grid charts codes at the same position, such as 11 and 51, share a cell. When selections overlap the primary glyph remains, and `missing` beats selection. To show both, use `AnatomicalTeethGraph dentition="mixed"` or 3D.

## 8. Storybook docs and themes

### 8.1 MDX tables render as literal `|` characters

| Symptom                                                 | Cause                                                                                                                                 | Check                                          | Action                                                                              |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| A table in `Introduction.mdx` becomes a plain paragraph | MDX 3 does not include GFM by default and the [Storybook config](../apps/storybook/.storybook/main.ts) does not register `remark-gfm` | Look for `\| --- \|` pipe tables in the `.mdx` | Write HTML `<table>`, `<thead>`, `<tbody>`. This does not apply to `.md` documents. |

### 8.2 Status and supernumerary color overrides do not apply

The library declares tokens directly on the `.tg` element, so values of the same name on `:root` or an ancestor do not apply. Precedence from low to high:

1. Default tokens on `.tg`
2. Preset tokens on `.tg--theme-<id>` (presets have no `--tg-status-*`)
3. `.tg` rules loaded after the library CSS, or more specific rules such as `.my-chart.tg`
4. Inline `style` on the chart element

```css
/* Load after the library styles.css */
.my-chart.tg {
  --tg-status-pontic: #6d28d9;
  --tg-primary: #0f766e;
}
```

| Symptom                                                          | Cause                                                                                                                  | Action                                                                                                |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Changing `--tg-primary` leaves a supernumerary outline unchanged | A `data-status` rule is more specific than the `.tg-anatomical__supernumerary` outline                                 | Change the matching `--tg-status-*`. `--tg-primary` is used for `healthy` supernumerary outlines      |
| Selection color shows instead of status color                    | The later `data-selected` rule overrides fill and outline                                                              | Deselect or adjust `--tg-selected-*`                                                                  |
| No status or selection color on a missing tooth                  | The final `data-missing` rule sets a transparent fill and `--tg-missing` outline                                       | Change the missing color with `--tg-missing`                                                          |
| Vue, Svelte and WC badges do not get the chart theme             | The badge container is a sibling without `.tg` or a theme class and uses inline `var()` for color, background and font | Select both the chart and `.tg__supernumerary` and set the same tokens                                |
| 3D status colors ignore CSS overrides                            | 3D does not read CSS variables                                                                                         | `theme` changes only background and selection color. Status colors are fixed to `TOOTH_STATUS_COLORS` |

State rules are declared after hover and focus rules. With a status fill the hover background is not visible, and with a status outline color the outline color remains instead of the focus color. [styles.css](../packages/core/src/styles.css)
