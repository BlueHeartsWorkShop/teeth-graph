# @blueheartsworkshop/teeth-graph-3d

Interactive 3D dental arch viewer powered by Three.js and a clean-room Blender-generated GLB model (`tooth_11`–`tooth_85`), synced with `@blueheartsworkshop/teeth-graph` FDI state.

## Install

```sh
pnpm add @blueheartsworkshop/teeth-graph-3d three
```

## Usage (React)

```tsx
import { TeethGraph3D } from "@blueheartsworkshop/teeth-graph-3d/react";

export function Dental3D() {
  return (
    <TeethGraph3D
      selected={[11, 21]}
      missing={[48]}
      statuses={{ 16: "caries", 26: "crown" }}
      jawOpen={0.3}
      theme="clinical"
      onToothClick={(tooth) => console.log(tooth)}
    />
  );
}
```

## Regenerating the Blender GLB

```sh
blender --background --python scripts/generate-dental-arch.py -- assets/dental-arch.glb
```

Full documentation: <https://github.com/BlueHeartsWorkShop/teeth-graph#readme>
