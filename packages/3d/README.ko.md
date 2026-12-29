# @blueheartsworkshop/teeth-graph-3d

[English](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/3d/README.md)

클린룸 Blender 스크립트로 생성한 52개 치아 GLB를 사용하는 인터랙티브 3D 치열 뷰어(Three.js)입니다. 2D 차트와 같은 FDI 상태로 제어합니다.

## 설치

```sh
pnpm add @blueheartsworkshop/teeth-graph-3d three
```

| 요구 사항     | 값                                                |
| ------------- | ------------------------------------------------- |
| Peer: `three` | `>=0.160.0` (필수)                                |
| Peer: `react` | `^18.0.0 \|\| ^19.0.0` (선택, `./react`에만 필요) |
| 의존성        | `@blueheartsworkshop/teeth-graph`                 |
| 모듈 형식     | ESM 전용                                          |
| 실행 환경     | WebGL 2와 `ResizeObserver`를 지원하는 브라우저    |

| 서브패스            | 내용                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `.`                 | `createTeethGraph3D`, `getDefaultDentalArchModelUrl`, 타입 `TeethGraph3DState`, `TeethGraph3DOptions`, `TeethGraph3DController` |
| `./react`           | `TeethGraph3D`, `TeethGraph3DProps`                                                                                             |
| `./dental-arch.glb` | 번들 모델 에셋(타입 없음, 에셋 URL로 import)                                                                                    |

스타일시트 엔트리는 없습니다. 내부 `createDentalPbrTextures` 헬퍼는 공개 export가 아닙니다.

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

모든 [옵션](#옵션)과 다음 항목:

| Prop        | 타입               | 기본값                         |
| ----------- | ------------------ | ------------------------------ |
| `width`     | `number \| string` | `"100%"`                       |
| `height`    | `number \| string` | `360`                          |
| `className` | `string`           | `tg-3d` 뒤에 추가              |
| `style`     | `CSSProperties`    | 컨테이너 스타일 덮어쓰기       |
| `ariaLabel` | `string`           | `"Interactive 3D dental arch"` |

- 상태 prop(`selected`, `missing`, `statuses`, `supernumerary`, `dentition`, `jawOpen`, `theme`, `background`)은 현재 장면에 반영됩니다.
- `modelUrl`을 바꾸면 뷰어를 해제하고 다시 만듭니다.
- 콜백은 렌더 사이에 바뀌어도 최신 함수가 호출됩니다.
- `jawOpen`의 기본값은 팩토리와 같은 `0.25`입니다.

## Vanilla Three.js

```ts
import { createTeethGraph3D } from "@blueheartsworkshop/teeth-graph-3d";

const host = document.getElementById("arch-3d")!; // CSS 너비와 높이를 지정하세요
const viewer = createTeethGraph3D(host, {
  selected: [11, 21],
  onToothClick: (tooth) => console.log(tooth),
  onError: (error) => console.error(error),
});

viewer.setState({ jawOpen: 0.6, theme: "pediatric" });
viewer.resetCamera();
viewer.dispose(); // 호스트를 제거하기 전에 호출
```

`createTeethGraph3D(container: HTMLElement, initial?: TeethGraph3DOptions): TeethGraph3DController`

WebGL 초기화 오류는 동기 예외로 발생하고, GLB 로드 오류는 `onError`로 전달됩니다.

### 옵션

상태 필드 (`TeethGraph3DState`):

| 필드            | 타입                            | 팩토리 기본값 | 비고                                                                                                         |
| --------------- | ------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------ |
| `selected`      | `readonly FdiTooth[]`           | `[]`          | 선택색이 상태색보다 우선합니다.                                                                              |
| `missing`       | `readonly FdiTooth[]`           | `[]`          | 메시를 숨기고 선택 대상에서 제외합니다.                                                                      |
| `statuses`      | `ToothStatusMap`                | `{}`          | 보이는 치아에 색을 적용합니다. 여기의 `"missing"`은 치아를 숨기지 않습니다.                                  |
| `dentition`     | `Dentition`                     | `"permanent"` | `"mixed"`는 두 치열을 함께 표시하며, 후속 영구치가 `missing`이어도 모든 유치를 일관되게 안쪽으로 이동합니다. |
| `supernumerary` | `readonly SupernumeraryTooth[]` | —             | 갱신하려면 새 배열을 전달합니다. `status: "missing"`인 항목은 숨깁니다.                                      |
| `jawOpen`       | `number`                        | `0.25`        | 0–1로 제한합니다.                                                                                            |
| `theme`         | `ChartTheme`                    | `"default"`   | 장면 배경과 선택색.                                                                                          |
| `background`    | `string`                        | —             | Three.js 색상 문자열. 테마 배경보다 우선합니다.                                                              |

생성 시에만 쓰는 필드 (`TeethGraph3DOptions`):

| 필드                   | 타입                                          | 비고                                                        |
| ---------------------- | --------------------------------------------- | ----------------------------------------------------------- |
| `modelUrl`             | `string`                                      | 생략하면 번들 GLB.                                          |
| `onToothClick`         | `(tooth: FdiTooth) => void`                   | 누른 위치와 뗀 위치의 거리가 5 CSS px 이하일 때 호출합니다. |
| `onToothHover`         | `(tooth: FdiTooth \| null) => void`           | 호버 대상 치아가 바뀌면 호출합니다.                         |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void`         | 과잉치를 클릭하면 호출합니다.                               |
| `onSupernumeraryHover` | `(tooth: SupernumeraryTooth \| null) => void` | 호버 대상 과잉치가 바뀌면 호출합니다.                       |
| `onLoad`               | `() => void`                                  | 모델 추가와 상태 적용 후 호출합니다.                        |
| `onError`              | `(error: unknown) => void`                    | GLB 로더 실패.                                              |

### 컨트롤러

컨트롤러는 정확히 다음 메서드만 노출합니다:

| 메서드                              | 동작                                                                                                                                                                         |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setState(next: TeethGraph3DState)` | 얕은 병합. 생략한 필드는 유지하고, 명시적 `undefined`는 장면 기본값을 사용합니다(`jawOpen` → `0.25`). 턱은 `setState({ jawOpen })`, 테마는 `setState({ theme })`로 바꿉니다. |
| `resetCamera(): void`               | 초기 카메라 위치 `(0, 0.42, 3.35)`와 주시점 `(0, 0, 0.05)`로 되돌립니다.                                                                                                     |
| `dispose(): void`                   | 프레임 루프를 멈추고 리스너·컨트롤·GPU 리소스를 해제한 뒤 canvas를 제거합니다. 반복 호출해도 안전합니다.                                                                     |

`getDefaultDentalArchModelUrl(): string`은 `new URL("../assets/dental-arch.glb", import.meta.url)` 기준으로 계산한 번들 GLB URL을 반환합니다.

## 렌더링

| 항목        | 내용                                                                                                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 텍스처      | 내부에서 512×512 절차적 `CanvasTexture` 다섯 개(법랑질 노멀·거칠기, 잇몸 알베도·노멀·거칠기)를 생성합니다. 공개 export가 아닙니다. UV가 있는 메시에 적용하며 SSR·헤드리스처럼 `document`나 Canvas 2D를 사용할 수 없으면 생성하지 않습니다. |
| 재질        | 법랑질(normal scale `0.28`, clearcoat `0.65`, IOR `1.62`)과 잇몸(알베도 맵, normal scale `0.85`, clearcoat `0.42`, IOR `1.38`)에 clearcoat·sheen을 적용한 `MeshPhysicalMaterial`. 정점 색상이 있으면 사용합니다.                           |
| 조명        | `RoomEnvironment` PMREM 이미지 기반 조명, 반구광(`0.42`), 키(`1.45`, 2048² 섀도)·필(`0.45`)·림(`0.55`) 방향광                                                                                                                              |
| 출력        | ACES filmic 톤 매핑, PCF 소프트 섀도, DPR 최대 2                                                                                                                                                                                           |
| 카메라·피킹 | 원근 카메라(`30°` FOV), 감쇠 `OrbitControls`(거리 `1.5`–`6.5`). 보이는 치아·과잉치 메시만 피킹하며 포인터 이동 ≤ 5 CSS px를 클릭으로 처리합니다.                                                                                           |

정확한 값은 [아키텍처 4절](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.ko.md)을 참조하세요.

## GLB 호스팅

번들러가 `new URL(..., import.meta.url)`을 처리하면 기본 URL이 동작합니다. 그렇지 않으면 `modelUrl`을 전달하세요.

**Vite**

```ts
import modelUrl from "@blueheartsworkshop/teeth-graph-3d/dental-arch.glb?url";
```

**Next.js.** `dental-arch.glb`를 `public/models/`에 복사하고 `modelUrl="/models/dental-arch.glb"`을 전달합니다(`basePath`를 쓰면 포함).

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

TypeScript에서는 `declare module "*.glb" { const url: string; export default url; }` 선언이 필요할 수 있습니다.

## SSR

장면은 클라이언트 전용입니다. `TeethGraph3D`는 서버에서 빈 컨테이너를 렌더링하고 마운트 후 장면을 만듭니다. `createTeethGraph3D`는 브라우저에 호스트가 존재한 뒤에 호출하세요. Next.js App Router에서는 Client Component에서 로드합니다.

```tsx
"use client";
import dynamic from "next/dynamic";

export const Arch = dynamic(() => import("@blueheartsworkshop/teeth-graph-3d/react").then((m) => m.TeethGraph3D), {
  ssr: false,
});
```

## 커스텀 모델

| 노드          | 요구 사항                                                              |
| ------------- | ---------------------------------------------------------------------- |
| `tooth_<FDI>` | 치아당 메시 하나(예: `tooth_11`). 그 외 메시는 잇몸 재질이 적용됩니다. |
| `lower_jaw`   | 하악 치아와 잇몸의 부모. 회전 피벗 위치에 배치                         |

UV가 있는 메시에는 절차적 텍스처를 적용하고, 정점 색상이 있으면 사용합니다.

## 번들 GLB 재생성

`packages/3d`에서 실행합니다(Blender 필요).

```sh
blender --background --python scripts/generate-dental-arch.py -- assets/dental-arch.glb
```

## 관련 문서

[프로젝트 README](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md) · [장애 대응](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.ko.md) · [아키텍처](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.ko.md) · [접근성](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.ko.md) · [문서 사이트](https://blueheartsworkshop.github.io/teeth-graph/) · [Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) · [데모](https://blueheartsworkshop.github.io/teeth-graph/demo/) · [API](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.ko.md) · [프레임워크](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.ko.md) · [테마](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.ko.md) · [임상 차트](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.ko.md) · [3D](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.ko.md)

## 라이선스

MIT
