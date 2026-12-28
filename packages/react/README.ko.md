# @blueheartsworkshop/teeth-graph-react

[English](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/react/README.md)

React용 치아 차트·번호 패키지입니다. 컴팩트한 격자 차트(SVG, Canvas, 텍스트)와 2D 해부학적 오돈토그램을 제공합니다.

## 설치

```sh
pnpm add @blueheartsworkshop/teeth-graph-react
```

| 요구 사항   | 값                                |
| ----------- | --------------------------------- |
| Peer 의존성 | `react >=18`, `react-dom >=18`    |
| 의존성      | `@blueheartsworkshop/teeth-graph` |
| 모듈 형식   | ESM 전용                          |
| 서브패스    | `.`, `./styles.css`               |

앱 진입점에서 스타일시트를 한 번 import합니다.

```ts
import "@blueheartsworkshop/teeth-graph-react/styles.css";
```

## Controlled 예제

컴포넌트는 선택 상태를 보관하지 않습니다. 호출자가 상태를 소유하고 `onToothClick`에서 갱신합니다.

```tsx
import { AnatomicalTeethGraph, TeethGraph, type FdiTooth } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";
import { useState } from "react";

export function DentalChart() {
  const [selected, setSelected] = useState<FdiTooth[]>([11, 21]);
  const toggle = (tooth: FdiTooth) =>
    setSelected((prev) => (prev.includes(tooth) ? prev.filter((t) => t !== tooth) : [...prev, tooth]));

  return (
    <>
      <TeethGraph selected={selected} missing={[48]} width={320} height={80} onToothClick={toggle} />
      <AnatomicalTeethGraph
        theme="clinical"
        selected={selected}
        missing={[18, 48]}
        statuses={{ 16: "caries", 26: "crown", 36: "implant", 46: "filled" }}
        onToothClick={toggle}
      />
    </>
  );
}
```

### 읽기 전용 표시

```tsx
<TeethGraph renderer="canvas" selected={[11, 21]} width={320} height={80} />
<UniversalTeethGraph selected={[11, 12, 13, 21]} /> {/* "#6-8,9" 표시 */}
```

## 컴포넌트

Export: `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph`, `AnatomicalTeethGraph`와 prop 타입 `TeethGraphProps`, `FdiTeethGraphProps`, `UniversalTeethGraphProps`, `AnatomicalTeethGraphProps`. 코어의 모든 export도 다시 내보냅니다.

### `TeethGraph`

Props (`TeethGraphProps extends ChartOptions`). 모두 선택 사항입니다.

| Prop                   | 타입                                  | 기본값                      | 설명                                                |
| ---------------------- | ------------------------------------- | --------------------------- | --------------------------------------------------- |
| `notation`             | `"FDI" \| "UNIVERSAL"`                | `"FDI"`                     | 표시 표기법. 데이터와 콜백은 FDI입니다.             |
| `renderer`             | `"svg" \| "canvas"`                   | `"svg"`                     | Canvas는 읽기 전용입니다.                           |
| `theme`                | `ChartTheme`                          | —                           | `tg--theme-<id>`를 추가합니다.                      |
| `selected`             | `readonly FdiTooth[]`                 | 없음                        | 선택 치아.                                          |
| `missing`              | `readonly FdiTooth[]`                 | 없음                        | `×`로 표시하며 같은 칸의 `selected`보다 우선합니다. |
| `width`                | `number`                              | `160`                       | 텍스트 표시에서는 미지정.                           |
| `height`               | `number`                              | `40`                        | 텍스트 표시에서는 미지정.                           |
| `foreground`           | `string`                              | `var(--tg-fg, #171717)`     | CSS 색상.                                           |
| `background`           | `string`                              | `var(--tg-bg, transparent)` | CSS 색상.                                           |
| `ariaLabel`            | `string`                              | 자동 생성                   | 접근성 이름.                                        |
| `className`            | `string`                              | —                           | `tg` 뒤에 추가합니다.                               |
| `style`                | `CSSProperties`                       | —                           | 기본 인라인 스타일을 덮어씁니다.                    |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | —                           | SVG 칸을 상호작용 대상으로 만듭니다.                |
| `supernumerary`        | `readonly SupernumeraryTooth[]`       | 없음                        | 렌더러와 관계없이 차트 뒤에 목록으로 표시합니다.    |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | —                           | 목록의 각 항목을 버튼으로 만듭니다.                 |

격자 `TeethGraph`에는 `dentition` prop이 없으며 영구치와 유치 FDI 코드를 함께 전달할 수 있습니다. 두 치열을 따로 그리려면 `AnatomicalTeethGraph`에 `dentition="mixed"`를 사용하세요.

렌더링 결과:

| 조건                                   | 요소                                                               |
| -------------------------------------- | ------------------------------------------------------------------ |
| `notation="FDI"`, `renderer="svg"`     | `<svg>`                                                            |
| `notation="FDI"`, `renderer="canvas"`  | `<canvas>`                                                         |
| `UNIVERSAL`, `onToothClick`이 있는 SVG | 치아별 코드를 표시하는 `<svg>`                                     |
| 그 외의 `UNIVERSAL`                    | `selected` 범위를 담은 `<span>` (`missing`은 접근성 이름에만 포함) |

### `FdiTeethGraph` / `UniversalTeethGraph`

`FdiTeethGraphProps`와 `UniversalTeethGraphProps`는 `Omit<TeethGraphProps, "notation">`입니다. 표기법을 고정해 `TeethGraph`를 렌더링합니다.

### `AnatomicalTeethGraph`

항상 SVG를 렌더링합니다.

| Prop                   | 타입                                  | 기본값                               | 설명                                              |
| ---------------------- | ------------------------------------- | ------------------------------------ | ------------------------------------------------- |
| `layout`               | `"arch" \| "linear"`                  | `"arch"`                             | 말굽형 또는 직선 두 행.                           |
| `dentition`            | `Dentition`                           | `"permanent"`                        | 32개, 20개(`"primary"`), 52개(`"mixed"`) 치아.    |
| `supernumerary`        | `readonly SupernumeraryTooth[]`       | 없음                                 | 해당 악궁에 과잉치를 그립니다.                    |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | —                                    | 각 과잉치를 버튼으로 만듭니다.                    |
| `notation`             | `DentalNotation`                      | `"FDI"`                              | 레이블 표기법.                                    |
| `theme`                | `ChartTheme`                          | —                                    | CSS 테마 프리셋.                                  |
| `selected`             | `readonly FdiTooth[]`                 | 없음                                 | 선택 치아.                                        |
| `missing`              | `readonly FdiTooth[]`                 | 없음                                 | `×`로 표시하며 `statuses`보다 우선합니다.         |
| `statuses`             | `ToothStatusMap`                      | 없음                                 | 임상 상태 색.                                     |
| `width`                | `number \| string`                    | `640`                                | SVG `width`.                                      |
| `height`               | `number \| string`                    | arch `460`, linear `240`(혼합 `320`) | SVG `height`.                                     |
| `ariaLabel`            | `string`                              | 자동 생성                            | 접근성 이름.                                      |
| `className`            | `string`                              | —                                    | `tg tg-anatomical` 뒤에 추가합니다.               |
| `style`                | `CSSProperties`                       | —                                    | 루트 인라인 스타일.                               |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | —                                    | 결손 치아를 포함한 모든 치아를 버튼으로 만듭니다. |

## 접근성

| 상태                      | 동작                                                                                                                       |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `onToothClick` 없음       | 루트 `role="img"`와 `aria-label`                                                                                           |
| `onToothClick` 있음 (SVG) | 루트 `role="group"`. 각 대상은 `role="button"`, `tabIndex=0`, `aria-pressed`를 가지며 클릭, `Enter`, Space로 활성화합니다. |

## SSR

모든 컴포넌트는 서버에서 마크업을 렌더링합니다. Canvas 픽셀은 마운트 후 effect에서 그립니다. 패키지에는 `"use client"` 지시문이 없으므로 Next.js App Router에서는 직접 만든 Client Component에서 import하세요.

```tsx
"use client";
import { TeethGraph } from "@blueheartsworkshop/teeth-graph-react";
```

## 알려진 제한

Canvas 차트는 데이터, 크기, `foreground` 값이 바뀔 때 다시 그립니다. `theme`이나 CSS 변수만 바꾸면 크기가 변하기 전까지 다시 그리지 않습니다. `key={theme}`으로 다시 마운트하세요.

## 코어 재내보내기

`@blueheartsworkshop/teeth-graph`의 모든 항목을 다시 내보냅니다. [코어 API 매뉴얼](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/core/README.ko.md)을 참조하세요.

## 관련 문서

[프로젝트 README](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md) · [아키텍처](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.ko.md) · [접근성](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.ko.md) · [장애 대응](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.ko.md) · [문서 사이트](https://blueheartsworkshop.github.io/teeth-graph/) · [Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) · [데모](https://blueheartsworkshop.github.io/teeth-graph/demo/) · [API](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.ko.md) · [프레임워크](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.ko.md) · [테마](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.ko.md) · [임상 차트](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.ko.md) · [3D](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.ko.md)

## 라이선스

MIT
