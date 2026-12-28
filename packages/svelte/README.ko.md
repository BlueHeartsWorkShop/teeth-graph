# @blueheartsworkshop/teeth-graph-svelte

[English](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/svelte/README.md)

Svelte 5에서 FDI 또는 ADA Universal 치아 격자를 렌더링합니다. 선택과 결손 데이터는 애플리케이션이 관리합니다. 표시 표기법과 관계없이 숫자 FDI 코드를 전달합니다.

## 설치

```sh
pnpm add @blueheartsworkshop/teeth-graph-svelte
```

ESM 패키지이며 피어 의존성은 `svelte@^5.20.0`입니다. `@blueheartsworkshop/teeth-graph`는 일반 의존성으로 설치됩니다. 테마, 글리프 색상, 키보드 포커스 표시를 적용하려면 공통 스타일시트를 한 번 가져옵니다.

```ts
import "@blueheartsworkshop/teeth-graph-svelte/styles.css";
```

## 공개 API 및 엔트리

| Export            | 동작                                                                                                                                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TeethGraph`      | Svelte 5 격자 컴포넌트의 named export입니다.                                                                                                                                                   |
| `TeethGraphProps` | `ChartOptions`를 확장하는 타입 전용 export입니다.                                                                                                                                              |
| 코어 재내보내기   | `@blueheartsworkshop/teeth-graph`의 공개 named export와 타입 전체를 제공합니다. `ChartOptions`, `DentalNotation`, `ChartRenderer`, `ChartTheme`, `FdiTooth`, `getThemeClassName`을 포함합니다. |
| `./styles.css`    | 공통 스타일시트 서브패스입니다.                                                                                                                                                                |

컴포넌트는 패키지 루트에서 가져옵니다. 배포 패키지의 조건부 exports는 다음 파일을 가리킵니다.

| 조건      | 파일                   | 용도                                                                 |
| --------- | ---------------------- | -------------------------------------------------------------------- |
| `types`   | `dist/index.d.ts`      | TypeScript 선언입니다.                                               |
| `svelte`  | `dist/index.svelte.js` | 소비자 빌드에서 컴파일할 `.svelte` 컴포넌트를 제공하는 엔트리입니다. |
| `node`    | `dist/index.server.js` | 사전 컴파일된 서버 컴포넌트 엔트리입니다.                            |
| `default` | `dist/index.js`        | 사전 컴파일된 클라이언트 컴포넌트의 기본 엔트리입니다.               |

워크스페이스에서는 소스 파일을 해석하는 `teeth-graph-source` 조건도 정의합니다.

## Props

모든 prop은 선택 사항입니다.

| Prop            | 타입                            | 적용 기본값                       | 동작                                                                             |
| --------------- | ------------------------------- | --------------------------------- | -------------------------------------------------------------------------------- |
| `notation`      | `DentalNotation`                | `"FDI"`                           | `"FDI"` 또는 `"UNIVERSAL"`을 지정합니다.                                         |
| `renderer`      | `ChartRenderer`                 | `"svg"`                           | `"svg"` 또는 `"canvas"`를 요청합니다. 실제 출력은 아래 렌더링 표를 따릅니다.     |
| `theme`         | `ChartTheme`                    | 렌더링에 영향 없음                | `ChartOptions`에서 상속됩니다. 이 어댑터에서 테마 클래스는 `class`로 전달합니다. |
| `selected`      | `readonly FdiTooth[]`           | 빈 목록                           | 선택 셀을 표시하고 Universal 범위 텍스트를 구성합니다.                           |
| `missing`       | `readonly FdiTooth[]`           | 빈 목록                           | 결손 치아를 표시합니다. 같은 셀에서는 결손 글리프가 선택 글리프보다 우선합니다.  |
| `supernumerary` | `readonly SupernumeraryTooth[]` | 빈 목록                           | 차트 뒤에 과잉치 목록을 표시합니다.                                              |
| `width`         | `number`                        | SVG·Canvas 160px, 텍스트 미지정   | CSS 픽셀 단위 표시 너비입니다.                                                   |
| `height`        | `number`                        | SVG·Canvas 40px, 텍스트 미지정    | CSS 픽셀 단위 표시 높이입니다.                                                   |
| `foreground`    | `string`                        | `var(--tg-fg, #171717)`           | CSS 전경색을 재정의합니다.                                                       |
| `background`    | `string`                        | `var(--tg-bg, transparent)`       | CSS 배경색을 재정의합니다.                                                       |
| `ariaLabel`     | `string`                        | 자동 생성된 표기법·선택·결손 요약 | 차트의 접근성 이름을 재정의합니다.                                               |
| `class`         | `string`                        | 추가 클래스 없음                  | 차트 루트의 `tg` 클래스 뒤에 클래스를 추가합니다.                                |
| `style`         | `string`                        | 추가 선언 없음                    | 기본 인라인 색상·글꼴 뒤에 CSS 선언을 추가합니다.                                |

## 콜백 및 렌더링

| 콜백 prop              | 타입                                  | 기본값      | 호출 조건                                                                                                                       |
| ---------------------- | ------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `onToothClick`         | `(tooth: FdiTooth) => void`           | `undefined` | 인터랙티브 SVG의 치아에서 클릭하거나 Enter 또는 Space를 누를 때 호출됩니다. Universal 표시에서도 숫자 FDI 코드 하나를 받습니다. |
| `onSupernumeraryClick` | `(tooth: SupernumeraryTooth) => void` | `undefined` | 과잉치 버튼을 활성화할 때 호출됩니다. 생략하면 목록은 읽기 전용입니다.                                                          |

콜백을 전달하면 SVG 상호작용이 활성화됩니다. 선택을 변경하려면 호출 측에서 `selected`를 갱신합니다. 결손 셀도 활성화할 수 있습니다.

| 표시 표기법 | 요청한 렌더러                 | 출력                                                                        |
| ----------- | ----------------------------- | --------------------------------------------------------------------------- |
| FDI         | `svg`                         | SVG. 콜백을 전달하면 치아별 활성화 대상이 생성됩니다.                       |
| FDI         | `canvas`                      | 읽기 전용 Canvas입니다.                                                     |
| Universal   | 콜백을 전달한 `svg`           | Universal 글리프를 쓰는 인터랙티브 SVG입니다.                               |
| Universal   | 콜백 없는 `svg` 또는 `canvas` | `span`에 선택 범위 텍스트를 표시합니다. 선택이 비어 있으면 빈 문자열입니다. |

## Svelte 5 runes로 제어하는 선택

`$state`로 선택한 FDI 코드를 관리하고 `class`로 테마 프리셋을 전달합니다.

```svelte
<script lang="ts">
  import { TeethGraph, getThemeClassName, type FdiTooth } from "@blueheartsworkshop/teeth-graph-svelte";
  import "@blueheartsworkshop/teeth-graph-svelte/styles.css";

  let selected = $state<FdiTooth[]>([11, 21]);
  const missing: readonly FdiTooth[] = [48];

  function toggleTooth(tooth: FdiTooth) {
    if (missing.includes(tooth)) return;
    selected = selected.includes(tooth)
      ? selected.filter((code) => code !== tooth)
      : [...selected, tooth];
  }
</script>

<TeethGraph
  class={getThemeClassName("clinical")}
  notation="UNIVERSAL"
  {selected}
  {missing}
  width={320}
  height={80}
  ariaLabel="치아 선택 차트"
  onToothClick={toggleTooth}
/>
```

## SvelteKit 및 SSR

`+page.svelte`나 다른 컴포넌트에서 동일한 패키지 루트 import를 사용합니다. 여러 라우트에서 스타일을 공유하려면 루트 `+layout.svelte`에서 스타일시트를 가져옵니다. Svelte를 지원하는 번들러는 `svelte` 조건으로 각 대상에 맞게 컴포넌트를 컴파일할 수 있습니다. 이 조건을 사용하지 않는 Node resolver는 `node` 조건으로 사전 컴파일된 서버 엔트리를 선택합니다.

서버에서는 SVG 또는 Universal 범위 마크업을 렌더링합니다. Canvas는 접근성 이름을 대체 콘텐츠로 포함하고 클라이언트 effect가 실행될 때 픽셀을 그립니다. SSR과 hydration에서 초기 prop 및 콜백 전달 여부를 일치시킵니다. 애플리케이션의 브라우저 전용 초기화는 `onMount`에서 수행합니다. [Svelte 생명주기 문서](https://svelte.dev/docs/svelte/lifecycle-hooks)

## 관련 문서

- [프로젝트 README](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md)
- [아키텍처](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.ko.md)
- [접근성](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.ko.md)
- [문제 해결](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.ko.md) · [문서 사이트](https://blueheartsworkshop.github.io/teeth-graph/) · [Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) · [데모](https://blueheartsworkshop.github.io/teeth-graph/demo-svelte/) · [API](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.ko.md) · [프레임워크](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.ko.md) · [테마](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.ko.md) · [임상 차트](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.ko.md) · [3D](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.ko.md)

## 라이선스

[MIT](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/svelte/LICENSE)
