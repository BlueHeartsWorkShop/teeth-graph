# @blueheartsworkshop/teeth-graph-3d

Three.js와 클린룸 Blender 스크립트로 생성한 GLB 모델(`tooth_11`–`tooth_85`) 기반의 인터랙티브 3D 치열 뷰어입니다. `@blueheartsworkshop/teeth-graph`의 FDI 상태와 100% 동기화됩니다.

## 설치

```sh
pnpm add @blueheartsworkshop/teeth-graph-3d three
```

## 사용법 (React)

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

## Blender GLB 재생성

```sh
blender --background --python scripts/generate-dental-arch.py -- assets/dental-arch.glb
```

전체 문서: <https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md>
