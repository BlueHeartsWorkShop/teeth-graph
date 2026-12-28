[한국어](./ACCESSIBILITY.ko.md)

# Accessibility

The target is WCAG 2.1 AA. The 2D charts provide keyboard operation and ARIA roles, names and pressed states, and the Playwright browser tests run by `pnpm test:browser` check that `axe-core` reports no violations. Automated checks do not guarantee full WCAG 2.1 AA conformance, so apply them together with the manual checklist in section 7.

## 1. WCAG 2.1 AA coverage

| Success criterion                         | Implementation and automated checks                                                                                                                                                | Consumer responsibility and limits                                                                                                                                                    |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1.1 Non-text content                    | Every 2D root has `role="img"` or `role="group"` and an `aria-label`. Tooth buttons in interactive grid and anatomical SVGs have an `aria-label`.                                  | The automatic summary covers only `selected`, `missing` and supernumerary labels. Override it with `ariaLabel` or `aria-label` to describe `statuses`, dentition, layout or renderer. |
| 1.3.1 Info and relationships              | Grid targets use `role="button"`, `tabindex="0"` and `aria-pressed`. Vue, Svelte and Web Component grid glyphs are `aria-hidden="true"`.                                           | React grid glyphs and anatomical SVG labels have no `aria-hidden`. See section 4 for screen reader output.                                                                            |
| 1.4.1 Use of color                        | Missing teeth carry `data-missing`; anatomical missing teeth also use a dashed crown and a cross mark (`×`). Interactive anatomical button names include any non-`healthy` status. | The default summary of a read-only chart has no `statuses`. Provide a textual status list in the app so status is not conveyed by color alone.                                        |
| 1.4.3 Contrast / 1.4.11 Non-text contrast | Use the tokens and themes in section 5. The `axe-core` tests check violations in the rendered default state.                                                                       | Measure the actual contrast of final backgrounds, overlays and theme/status combinations in your app. Automated checks alone do not guarantee contrast.                               |
| 2.1.1 Keyboard                            | Tooth targets in interactive SVGs are reached with `Tab` / `Shift+Tab` and activated with `Enter` / `Space`.                                                                       | There is no arrow key, `Home`, `End` or `Escape` handling. The 3D view has no keyboard tooth control, so offer a 2D view as well.                                                     |
| 2.4.7 Focus visible                       | The `:focus-visible` rules in the public `styles.css` draw focus on grid targets and anatomical teeth.                                                                             | They apply only when the stylesheet is imported, and status, selection and missing rules can override the anatomical focus stroke. See section 5.                                     |
| 4.1.2 Name, role, value                   | Tooth buttons expose the `button` role, an accessible name and `aria-pressed`.                                                                                                     | The caller owns selection state. If the callback does not update it, `aria-pressed` does not change.                                                                                  |

## 2. Renderer and ARIA contract

| Surface                                     | Root role      | Name and interaction contract                                                                                                                                      |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Read-only grid SVG                          | `role="img"`   | Root `aria-label`. No tooth targets, `tabindex` or button role.                                                                                                    |
| Interactive grid SVG                        | `role="group"` | Root `aria-label`. A transparent `<rect>` per cell with `role="button"`, `tabindex="0"`, `aria-label`, `aria-pressed`.                                             |
| Read-only anatomical SVG                    | `role="img"`   | Root `aria-label`. Tooth `<g>` elements have no role or `tabindex`.                                                                                                |
| Interactive anatomical SVG                  | `role="group"` | Root `aria-label`. Each tooth `<g>` has `role="button"`, `tabindex="0"`, `aria-label`, `aria-pressed`. The cross path of a missing tooth is inside the same group. |
| FDI Canvas or Universal range text `<span>` | `role="img"`   | Root `aria-label`. No focus, keyboard or tooth buttons. Canvas is read-only and its glyphs are not exposed as separate accessibility nodes.                        |

The default grid renderer is SVG. Universal notation is shown as a selected-range text `<span>` regardless of the requested renderer unless the chart is an interactive SVG. Section 3 lists how each integration enables interaction. Canvas is always read-only. [chart.ts](../packages/core/src/chart.ts)

`describeTeethGraph` builds the default accessible name. For example, with `selected` `[11]` and an empty `missing` it is `FDI dental chart. Selected: #11. Missing: none.` Universal notation uses the prefix `Universal dental chart.` and Universal codes in the ranges. An empty range is `none`; supernumerary teeth append ` Supernumerary: <labels>.`. `statuses`, `dentition`, `layout` and `renderer` are not part of the summary. Override it with `ariaLabel` in React, Vue and Svelte, or the host `aria-label` attribute on the Web Component. [ranges.ts](../packages/core/src/ranges.ts)

- **Grid button names.** `Tooth <code>`, with the FDI code in FDI notation and the Universal code in Universal notation. Missing cells append `, missing` (for example `Tooth 21, missing`) and have `aria-pressed="false"`. Selected cells have `aria-pressed="true"`. A cell with nothing displayed is named after the permanent tooth at that position and has `aria-pressed="false"`. Primary cells use their FDI code in FDI notation, for example `Tooth 55`. [chart.ts](../packages/core/src/chart.ts) · [grid.ts](../packages/core/src/grid.ts)
- **Anatomical button names.** `Tooth <code>`, followed by the status when it is not `healthy` (`, caries`, `, missing`, and so on). `aria-pressed` reflects membership in `selected`, so a missing tooth that is also selected can be a pressed button. [AnatomicalTeethGraph.tsx](../packages/react/src/AnatomicalTeethGraph.tsx) · [anatomical.ts](../packages/core/src/anatomical.ts)
- **Glyph and label text.** Vue, Svelte and Web Component grid glyphs have `aria-hidden="true"`. React grid glyphs and the tooth number `<text>` of the anatomical SVG do not. [React](../packages/react/src/TeethGraph.tsx) · [Vue](../packages/vue/src/TeethGraph.ts) · [Svelte](../packages/svelte/src/TeethGraph.svelte) · [Web Component](../packages/wc/src/TeethGraphElement.ts)
- **Web Component host.** The light DOM child root gets the role and `aria-label` from the table above. When the host has an `aria-label` attribute and no `role`, it also gets `role="group"`. That automatically added `role` stays even if `aria-label` is removed later. [TeethGraphElement.ts](../packages/wc/src/TeethGraphElement.ts)
- **Framework differences.** The Svelte canvas renders `{view.label}` as canvas child text; React, Vue and Web Component canvases have no children. All four set `role="img"` and `aria-label` on the canvas.

## 3. Keyboard operation and focus

| Integration                                | Enabled when                                                  | Value delivered                                                |
| ------------------------------------------ | ------------------------------------------------------------- | -------------------------------------------------------------- |
| React grid and anatomical SVG, Svelte grid | `onToothClick` is provided                                    | FDI code to the callback                                       |
| Vue grid                                   | A `@tooth-click` listener is attached                         | FDI code on the `toothClick` event                             |
| Web Component grid                         | The `interactive` attribute is set, or the property is `true` | FDI code in `detail.tooth` of the bubbling `tooth-click` event |

`Tab` and `Shift+Tab` follow the browser's sequential focus order. The grid moves left to right through the upper row, then the lower row. The anatomical SVG follows the DOM order of the model, upper then lower. Pressing `Enter` or `Space` on a focused tooth cancels the default `keydown` action and runs the same callback or event as a click. There is no arrow key navigation, roving `tabindex`, `Home`, `End` or `Escape` handling; every tooth target has `tabindex="0"`. The delivered value is an FDI code even when the display notation is Universal. The caller owns selection: update it in the callback and the re-render reflects it in `aria-pressed` and the root summary. The Web Component reads the focused `data-tooth` before redrawing and restores focus if the same target exists. [chart.ts](../packages/core/src/chart.ts) · [TeethGraphElement.ts](../packages/wc/src/TeethGraphElement.ts)

## 4. Expected screen reader output

Actual speech order and wording depend on the browser and screen reader, but the library exposes the following names and states. There is no `aria-live` region, so selection changes are not announced automatically. To announce them, add a `role="status"` or `aria-live="polite"` message in your app.

| Element                                        | Example accessible name                             | Role, state and behavior                                                                        |
| ---------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Read-only root SVG, Canvas or text             | `FDI dental chart. Selected: #11. Missing: none.`   | Read once as `img`. Individual teeth are not navigable.                                         |
| Interactive grid root                          | `FDI dental chart. Selected: #11. Missing: #21.`    | Read as `group`; inner buttons are navigable.                                                   |
| Selected grid cell                             | `Tooth 11`                                          | `button`, `aria-pressed="true"`. Universal notation uses the Universal code, e.g. `Tooth 8`.    |
| Missing grid cell                              | `Tooth 21, missing`                                 | `button`, `aria-pressed="false"`, even if the tooth is also selected.                           |
| Empty grid cell                                | `Tooth 18`                                          | `button`, `aria-pressed="false"`. Every grid cell has a target.                                 |
| Anatomical tooth button                        | `Tooth 11`, `Tooth 16, caries`, `Tooth 48, missing` | `button`. `aria-pressed="true"` when in `selected`. Universal notation uses Universal codes.    |
| Vue, Svelte, Web Component glyphs              | none                                                | `aria-hidden="true"`, not read separately.                                                      |
| React grid glyphs and anatomical number labels | Glyph character or number                           | No `aria-hidden`, so they may be exposed as extra text depending on the reader and browse mode. |

## 5. Focus indication, contrast and user preferences

Import the public `styles.css` of the 2D package you use. `.tg__target:focus-visible` on the grid removes the default outline and applies a `--tg-hover-bg` fill with a `2px` `--tg-focus-ring` SVG stroke. The anatomical SVG removes the outline of the tooth group and applies the same focus color with a `2.5` stroke to the crown. Status, selection and missing rules declared later can override the crown focus color, and the selection rule also changes the width to `2.2`. Check focus on those states in your app and strengthen the crown focus rule if needed. [styles.css](../packages/core/src/styles.css)

| Purpose                             | Tokens and behavior                                                                                                                     |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Foreground, background, axes        | `--tg-fg`, `--tg-bg`, `--tg-axis`. Grid `foreground` and `background` take precedence. Canvas axes and glyphs use the computed `color`. |
| Primary and missing                 | `--tg-primary`, `--tg-missing`. The grid shows missing teeth as `×`; the anatomical SVG uses a dashed crown and cross.                  |
| Focus and hover                     | `--tg-focus-ring`, `--tg-hover-bg`. The default focus color is `#164bad` (light) and `#a7c7ff` (dark).                                  |
| Anatomical teeth, selection, status | `--tg-tooth-fill`, `--tg-tooth-stroke`, `--tg-selected-fill`, `--tg-selected-stroke`, `--tg-status-*`.                                  |

- **System color scheme.** `.tg` declares `color-scheme: light dark` with `light-dark()` tokens. There is no `@media (prefers-color-scheme)` rule. `.tg--light` and `.tg--dark` force a scheme, and each of the five presets (`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`) sets its own `color-scheme`. The 3D scene does not use CSS; it applies `THEME_SCENE_BG`, so its default theme does not follow the system scheme. [styles.css](../packages/core/src/styles.css) · [themes.ts](../packages/core/src/themes.ts) · [3D controller](../packages/3d/src/index.ts)
- **High contrast.** The `high-contrast` preset uses a black background, white foreground and a yellow (`#fde047`) focus ring and selection fill. There are no `forced-colors` or `prefers-contrast` media rules, so high contrast is available only through the theme. To support forced colors, define `@media (forced-colors: active)` rules in your app CSS.
- **Reduced motion.** The anatomical SVG declares `120ms ease` transitions on tooth group `transform` / `opacity` and crown `fill` / `stroke`. The shared CSS has no `prefers-reduced-motion` rule; disable the transitions in your app with the rule below. The grid has no transitions. The 3D controller does not query motion settings and keeps OrbitControls damping and `requestAnimationFrame` rendering, so make the 2D view the default when reduced motion is needed.

```css
@media (prefers-reduced-motion: reduce) {
  .tg-anatomical__tooth,
  .tg-anatomical__crown {
    transition: none;
  }
}
```

Verify contrast against your app's final backgrounds and state combinations. WCAG 2.1 AA requires 4.5:1 for normal text, 3:1 for large text, and 3:1 against adjacent colors for non-text indicators needed to identify controls and states. When status is shown with color, also provide per-tooth status as text. [Text contrast](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html) · [Non-text contrast](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html)

## 6. 3D WebGL and the 2D fallback

`createTeethGraph3D` called directly only inserts a canvas into the container: no ARIA role, name, `tabindex` or keyboard tooth control. OrbitControls handles pointer, wheel and touch gestures; keyboard listening is not enabled. Tooth selection and hover work only through pointer raycasting. The React wrapper `TeethGraph3D` sets `role="img"` and `aria-label` on the container `<div>`, defaulting to `Interactive 3D dental arch` and overridable with `ariaLabel`. That name describes the scene; it does not provide per-tooth information or a keyboard selection path. [React 3D wrapper](../packages/3d/src/react.tsx) · [3D controller](../packages/3d/src/index.ts)

A WebGL initialization failure is thrown from `createTeethGraph3D`, and the React wrapper does not catch it either. `onError` is the GLB load error callback; it does not receive initialization exceptions or rendering failures. There is no automatic 2D fallback. In your app:

- Place an interactive 2D view beside the 3D view, or show it when 3D fails, sharing the same `selected`, `missing`, `statuses` and `dentition` state. The demo shows the 2D anatomical chart and the 3D view side by side.
- Wrap `createTeethGraph3D` in error handling and switch to the 2D fallback from `onError`. When switching views, move focus to the 2D toggle button or the relevant tooth.
- Release the 3D controller with `dispose()` on unmount, `modelUrl` change and fallback. The React wrapper cleans up on unmount and `modelUrl` change. [Demo](../apps/demo/src/App.tsx) · [Troubleshooting](TROUBLESHOOTING.md)

## 7. Browser verification and manual checklist

`pnpm test:browser` runs the Vitest `browser` project on headless Playwright Chromium (1280×900 viewport). The shared setup file imports Core `styles.css`, and the `CHROMIUM` environment variable selects the executable when set. The 2D browser tests import `axe-core`, run `axe.run(container)` and expect an empty `violations` array. No `runOnly` tag filter is used, so the default axe-core rule set runs. The 3D browser test does not call `axe.run`. [Vitest configuration](../vitest.config.ts) · [Browser setup](../vitest.browser-setup.ts)

| Test file                                                      | axe-core targets                                                                                       | Interaction and other checks                                                                                                                           |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [React](../packages/react/src/TeethGraph.browser.test.tsx)     | Read-only grid SVG, FDI Canvas, Universal range text, interactive grid, interactive anatomical SVG     | Grid click / `Enter` / `Space`, anatomical click / `Enter`, roles, classes and data attributes. The last static anatomical view is not checked by axe. |
| [Vue](../packages/vue/src/TeethGraph.browser.test.ts)          | Read-only grid SVG, FDI Canvas, Universal range text, interactive `TeethGraph` / `FdiTeethGraph` grids | Grid click / `Enter` / `Space`, read-only SVG role                                                                                                     |
| [Svelte](../packages/svelte/src/TeethGraph.browser.test.ts)    | Read-only grid SVG, FDI Canvas, Universal range text, interactive grid                                 | Grid click / `Enter` / `Space`, class and glyph counts                                                                                                 |
| [Web Component](../packages/wc/src/TeethGraph.browser.test.ts) | Grid SVG, FDI Canvas, Universal range text, interactive grid                                           | Click / `Enter` / `Space`, `aria-pressed`, focus restore after update, attribute parsing. Upgrade and custom tag name tests are not checked by axe.    |
| [3D](../packages/3d/src/3d.browser.test.tsx)                   | none                                                                                                   | WebGL canvas mount, GLB load, re-render on prop update, canvas removal on unmount                                                                      |

| Check                               | How to verify                                                                                                                                 | Pass criteria                                                                                                   |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| [ ] No `axe-core` violations        | Run `pnpm test:browser` for changed 2D renderers and states and confirm new states are covered.                                               | `violations` is empty in the relevant browser tests.                                                            |
| [ ] Role, name, pressed state       | Check root name, tooth button names and `aria-pressed` updates with tests and a screen reader.                                                | Matches the tables in sections 2 and 4; pressed state and summary update after selection.                       |
| [ ] Keyboard order and activation   | Traverse every tooth with `Tab` / `Shift+Tab` and activate with `Enter` / `Space`. Confirm FDI codes are delivered in Universal notation too. | Focus follows grid row order or anatomical DOM order; click and keyboard each deliver the same code once.       |
| [ ] Focus visibility                | Check the keyboard focus indicator in each theme and state (`healthy`, `caries`, selected, missing).                                          | The focus stroke is distinct from the background and not overridden by state rules, or strengthened by app CSS. |
| [ ] Contrast and color independence | Measure contrast of real background/state combinations and provide status as text.                                                            | Meets WCAG 2.1 AA contrast and status is not identified by color alone.                                         |
| [ ] Color scheme and high contrast  | Check system light/dark, `.tg--light` / `.tg--dark`, the `high-contrast` preset and `forced-colors`.                                          | The intended theme applies and focus and status remain identifiable.                                            |
| [ ] Reduced motion                  | Check 2D transitions and the 3D scene with the OS reduce-motion setting.                                                                      | The app's `prefers-reduced-motion` rule disables transitions, or 2D is shown instead of 3D.                     |
| [ ] 2D fallback on 3D failure       | Block WebGL or use a wrong `modelUrl` and handle `onError` and initialization exceptions.                                                     | The 2D view appears with keyboard selection, and the 3D controller is disposed on switch.                       |

In your app, separately verify the real theme's contrast, focus indication and order, screen reader output, reduced motion and the 2D switch. [3D browser test](../packages/3d/src/3d.browser.test.tsx)
