# @blueheartsworkshop/teeth-graph-3d

[한국어](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/3d/README.ko.md)

Interactive 3D dental arch viewer (Three.js) with a clean-room, Blender-generated 52-tooth GLB, driven by the same FDI state as the 2D charts.

## Install

```sh
pnpm add @blueheartsworkshop/teeth-graph-3d three
```

| Requirement   | Value                                                 |
| ------------- | ----------------------------------------------------- |
| Peer: `three` | `>=0.160.0` (required)                                |
| Peer: `react` | `^18.0.0 \|\| ^19.0.0` (optional, only for `./react`) |
| Dependency    | `@blueheartsworkshop/teeth-graph`                     |
| Module format | ESM only                                              |
| Runtime       | Browser with WebGL 2 and `ResizeObserver`             |

| Subpath             | Content                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `.`                 | `createTeethGraph3D`, `getDefaultDentalArchModelUrl`, types `TeethGraph3DState`, `TeethGraph3DOptions`, `TeethGraph3DController` |
| `./react`           | `TeethGraph3D`, `TeethGraph3DProps`                                                                                              |
| `./dental-arch.glb` | Bundled model asset (no types; import as an asset URL)                                                                           |

There is no stylesheet entry. The internal `createDentalPbrTextures` helper is not a public export.

## React

```tsx
import { TeethGraph3D, type TeethGraph3DProps } from "@blueheartsworkshop/teeth-graph-3d/react";
import { useState } from "react";

type Selected = NonNullable<TeethGraph3DProps["selected"]>;

export function Dental3D() {
  const [selected, setSelected] = useState<Selected>([11, 21]);

  return (
    <TeethGraph3D
      selected={selected}
      missing={[48]}
      statuses={{ 16: "caries", 26: "crown" }}
      jawOpen={0.3}
      theme="clinical"
      height={400}
      onToothClick={(tooth) =>
        setSelected((prev) => (prev.includes(tooth) ? prev.filter((t) => t !== tooth) : [...prev, tooth]))
      }
    />
  );
}
```

### `TeethGraph3D` props

All [options](#options) plus:

| Prop        | Type               | Default                        |
| ----------- | ------------------ | ------------------------------ |
| `width`     | `number \| string` | `"100%"`                       |
| `height`    | `number \| string` | `360`                          |
| `className` | `string`           | appended to `tg-3d`            |
| `style`     | `CSSProperties`    | overrides container styles     |
| `ariaLabel` | `string`           | `"Interactive 3D dental arch"` |

- State props (`selected`, `missing`, `statuses`, `supernumerary`, `dentition`, `jawOpen`, `theme`, `background`) are applied to the live scene.
- Changing `modelUrl` disposes and recreates the viewer.
- Callbacks may change between renders; the latest one is called.
- `jawOpen` defaults to `0.25`, the same as the factory.

## Vanilla Three.js

```ts
import { createTeethGraph3D } from "@blueheartsworkshop/teeth-graph-3d";

const host = document.getElementById("arch-3d")!; // give it a CSS width and height
const viewer = createTeethGraph3D(host, {
  selected: [11, 21],
  onToothClick: (tooth) => console.log(tooth),
  onError: (error) => console.error(error),
});

viewer.setState({ jawOpen: 0.6, theme: "pediatric" });
viewer.resetCamera();
viewer.dispose(); // call before removing the host
```

`createTeethGraph3D(container: HTMLElement, initial?: TeethGraph3DOptions): TeethGraph3DController`

WebGL initialization errors throw synchronously. GLB load errors go to `onError`.

### Options

State fields (`TeethGraph3DState`):

| Field           | Type                            | Factory default | Notes                                                                                                      |
| --------------- | ------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------- |
| `selected`      | `readonly FdiTooth[]`           | `[]`            | Selection color wins over status color.                                                                    |
| `missing`       | `readonly FdiTooth[]`           | `[]`            | Hides the mesh and removes it from picking.                                                                |
| `statuses`      | `ToothStatusMap`                | `{}`            | Colors visible teeth. `"missing"` here does not hide a tooth.                                              |
| `dentition`     | `Dentition`                     | `"permanent"`   | `"mixed"` shows both and shifts all primary teeth inward consistently, even when a successor is `missing`. |
| `supernumerary` | `readonly SupernumeraryTooth[]` | —               | Pass a new array to update. `status: "missing"` hides the entry.                                           |
| `jawOpen`       | `number`                        | `0.25`          | Clamped to 0–1.                                                                                            |
| `theme`         | `ChartTheme`                    | `"default"`     | Scene background and selection color.                                                                      |
| `background`    | `string`                        | —               | Three.js color string; overrides the theme background.                                                     |

Construction-only fields (`TeethGraph3DOptions`):

| Field                  | Type                                          | Notes                                                        |
| ---------------------- | --------------------------------------------- | ------------------------------------------------------------ |
| `modelUrl`             | `string`                                      | Defaults to the bundled GLB.                                 |
| `onToothClick`         | `(tooth: FdiTooth) => void`                   | Fires when the pointer moved ≤ 5 CSS px between down and up. |
| `onToothHover`         | `(tooth: FdiTooth \| null) => void`           | Fires when the hovered tooth changes.                        |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void`         | Click on a supernumerary tooth.                              |
| `onSupernumeraryHover` | `(tooth: SupernumeraryTooth \| null) => void` | Fires when the hovered supernumerary tooth changes.          |
| `onLoad`               | `() => void`                                  | After the model is added and state applied.                  |
| `onError`              | `(error: unknown) => void`                    | GLB loader failure.                                          |

### Controller

The controller exposes exactly these methods:

| Method                              | Behaviour                                                                                                                                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `setState(next: TeethGraph3DState)` | Shallow merge. Omitted fields are kept; an explicit `undefined` falls back to the scene default (`jawOpen` → `0.25`). Use `setState({ jawOpen })` to move the jaw and `setState({ theme })` to change theme. |
| `resetCamera(): void`               | Restores the initial camera position `(0, 0.42, 3.35)` and orbit target `(0, 0, 0.05)`.                                                                                                                      |
| `dispose(): void`                   | Stops the frame loop, releases listeners, controls and GPU resources, removes the canvas. Safe to call twice.                                                                                                |

`getDefaultDentalArchModelUrl(): string` returns the bundled GLB URL computed from `new URL("../assets/dental-arch.glb", import.meta.url)`.

## Rendering

| Topic            | Details                                                                                                                                                                                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Textures         | Five 512×512 procedural `CanvasTexture` maps (enamel normal and roughness; gingiva albedo, normal and roughness), generated internally. Not a public export. Meshes with UVs receive them; unavailable when `document` or Canvas 2D is unavailable (SSR or headless). |
| Materials        | `MeshPhysicalMaterial` with clearcoat and sheen for enamel (normal scale `0.28`, clearcoat `0.65`, IOR `1.62`) and gingiva (albedo map, normal scale `0.85`, clearcoat `0.42`, IOR `1.38`); vertex colors are used when present.                                      |
| Lighting         | `RoomEnvironment` PMREM image-based lighting, a hemisphere light (`0.42`), and key (`1.45`, 2048² shadows), fill (`0.45`) and rim (`0.55`) directional lights.                                                                                                        |
| Output           | ACES filmic tone mapping, PCF soft shadows, device pixel ratio capped at 2                                                                                                                                                                                            |
| Camera & picking | Perspective camera (`30°` FOV) with damped `OrbitControls` (distance `1.5`–`6.5`); picking uses visible tooth and supernumerary meshes only and treats pointer travel ≤ 5 CSS px as a click.                                                                          |

See [Architecture §4](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.md) for exact values.

## Hosting the GLB

The default URL works where the bundler understands `new URL(..., import.meta.url)`. Otherwise pass `modelUrl`.

**Vite**

```ts
import modelUrl from "@blueheartsworkshop/teeth-graph-3d/dental-arch.glb?url";
```

**Next.js.** Copy `dental-arch.glb` to `public/models/` and pass `modelUrl="/models/dental-arch.glb"` (include your `basePath` if set).

**Webpack 5**

```js
// webpack.config.js
export default {
  module: { rules: [{ test: /\.glb$/i, type: "asset/resource" }] },
};
```

```ts
import modelUrl from "@blueheartsworkshop/teeth-graph-3d/dental-arch.glb";
```

TypeScript may need `declare module "*.glb" { const url: string; export default url; }`.

## SSR

The scene is client-only. `TeethGraph3D` renders an empty container on the server and creates the scene after mount. Call `createTeethGraph3D` only after the host exists in the browser. In the Next.js App Router, load it from a Client Component:

```tsx
"use client";
import dynamic from "next/dynamic";

export const Arch = dynamic(() => import("@blueheartsworkshop/teeth-graph-3d/react").then((m) => m.TeethGraph3D), {
  ssr: false,
});
```

## Custom models

| Node          | Requirement                                                                 |
| ------------- | --------------------------------------------------------------------------- |
| `tooth_<FDI>` | One mesh per tooth, e.g. `tooth_11`. Other meshes get the gingiva material. |
| `lower_jaw`   | Parent of the lower teeth and gingiva, placed at the hinge pivot            |

Meshes with UVs receive the procedural textures; vertex colors are used when present.

## Regenerating the bundled GLB

From `packages/3d` (requires Blender):

```sh
blender --background --python scripts/generate-dental-arch.py -- assets/dental-arch.glb
```

## See also

[Project README](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.md) · [Troubleshooting](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.md) · [Architecture](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.md) · [Accessibility](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.md) · [Docs Site](https://blueheartsworkshop.github.io/teeth-graph/) · [Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) · [Demo](https://blueheartsworkshop.github.io/teeth-graph/demo/) · [API](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.md) · [Frameworks](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.md) · [Theming](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.md) · [Clinical charting](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.md) · [3D](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.md)

## License

MIT
