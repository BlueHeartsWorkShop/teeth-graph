# @blueheartsworkshop/teeth-graph-vue

[English](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/vue/README.md)

Vue 3에서 FDI 또는 ADA Universal 치아 격자를 렌더링합니다. 선택과 결손 데이터는 애플리케이션이 관리합니다. Universal로 표시할 때도 숫자 FDI 코드를 전달합니다.

## 설치

```sh
pnpm add @blueheartsworkshop/teeth-graph-vue
```

ESM 패키지이며 피어 의존성은 `vue@^3.5.0`입니다. `@blueheartsworkshop/teeth-graph`는 일반 의존성으로 설치됩니다. 테마, 글리프 색상, 키보드 포커스 표시를 적용하려면 앱 진입점, 레이아웃 또는 컴포넌트에서 공통 스타일을 한 번 가져옵니다.

```ts
import "@blueheartsworkshop/teeth-graph-vue/styles.css";
```

## 공개 API

| 엔트리 또는 export    | 동작                                                                                                                                                                                                                        |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TeethGraph`          | `notation`으로 표기법을 지정하는 격자 컴포넌트입니다. `:supernumerary` prop을 받으며 `toothClick`과 `supernumeraryClick` 이벤트를 발생시킵니다.                                                                             |
| `FdiTeethGraph`       | FDI 표기로 고정된 격자 컴포넌트입니다. 공통 prop 전체를 받으며 `toothClick`과 `supernumeraryClick` 이벤트를 발생시킵니다.                                                                                                   |
| `UniversalTeethGraph` | Universal 표기로 고정된 격자 컴포넌트입니다. 공통 prop 전체를 받으며 `toothClick`과 `supernumeraryClick` 이벤트를 발생시킵니다.                                                                                             |
| 코어 재내보내기       | `@blueheartsworkshop/teeth-graph`의 공개 named export와 타입 전체를 제공합니다. `fdiToUniversal`, `universalToFdi`, `formatToothRange`, `getThemeClassName`, `ChartOptions`, `FdiTooth`, `SupernumeraryTooth`를 포함합니다. |
| `./styles.css`        | 공통 스타일시트 서브패스입니다.                                                                                                                                                                                             |

패키지 루트는 배포 JavaScript `dist/index.js`와 TypeScript 선언 `dist/index.d.ts`를 제공합니다. 워크스페이스의 `teeth-graph-source` 조건은 두 공개 엔트리(패키지 루트와 스타일시트)를 소스 파일로 해석합니다.

## Props

모든 prop은 선택 사항입니다. 표기법 고정 컴포넌트 두 개에는 아래 표의 공통 prop을 전달할 수 있습니다. Vue 템플릿에서 `ariaLabel`을 개별 prop으로 전달할 때는 `aria-label`로 작성합니다.

| Prop            | 타입                            | 적용 기본값                       | 동작                                                                            |
| --------------- | ------------------------------- | --------------------------------- | ------------------------------------------------------------------------------- |
| `notation`      | `DentalNotation`                | `"FDI"`                           | `TeethGraph`에서 `"FDI"` 또는 `"UNIVERSAL"`을 지정합니다.                       |
| `renderer`      | `ChartRenderer`                 | `"svg"`                           | `"svg"` 또는 `"canvas"`를 요청합니다. 실제 출력은 아래 렌더링 표를 따릅니다.    |
| `selected`      | `readonly FdiTooth[]`           | 빈 목록                           | 선택 셀을 표시하고 Universal 범위 텍스트를 구성합니다.                          |
| `missing`       | `readonly FdiTooth[]`           | 빈 목록                           | 결손 치아를 표시합니다. 같은 셀에서는 결손 글리프가 선택 글리프보다 우선합니다. |
| `supernumerary` | `readonly SupernumeraryTooth[]` | 빈 목록                           | 차트 뒤에 과잉치 목록을 표시합니다.                                             |
| `width`         | `number`                        | SVG·Canvas 160px, 텍스트 미지정   | CSS 픽셀 단위 표시 너비입니다.                                                  |
| `height`        | `number`                        | SVG·Canvas 40px, 텍스트 미지정    | CSS 픽셀 단위 표시 높이입니다.                                                  |
| `foreground`    | `string`                        | `var(--tg-fg, #171717)`           | CSS 전경색을 재정의합니다.                                                      |
| `background`    | `string`                        | `var(--tg-bg, transparent)`       | CSS 배경색을 재정의합니다.                                                      |
| `ariaLabel`     | `string`                        | 자동 생성된 표기법·선택·결손 요약 | 차트의 접근성 이름을 재정의합니다.                                              |

## Emits 및 렌더링

| Emit                 | 템플릿 리스너          | 전달값                    | 발생 조건                                                                   |
| -------------------- | ---------------------- | ------------------------- | --------------------------------------------------------------------------- |
| `toothClick`         | `@tooth-click`         | 숫자 `FdiTooth` 인수 하나 | 인터랙티브 SVG의 치아에서 클릭하거나 Enter 또는 Space를 누를 때 발생합니다. |
| `supernumeraryClick` | `@supernumerary-click` | `SupernumeraryTooth` 하나 | 과잉치 버튼을 활성화할 때 발생합니다. 리스너가 있을 때만 버튼이 됩니다.     |

리스너를 연결하면 SVG 상호작용이 활성화됩니다. 치아 활성화에 따라 선택을 변경하려면 갱신한 배열을 `selected`로 다시 전달합니다. 결손 셀도 활성화할 수 있습니다.

| 표시 표기법 | 요청한 렌더러                   | 출력                                                                        |
| ----------- | ------------------------------- | --------------------------------------------------------------------------- |
| FDI         | `svg`                           | SVG. 리스너를 연결하면 치아별 활성화 대상이 생성됩니다.                     |
| FDI         | `canvas`                        | 읽기 전용 Canvas입니다.                                                     |
| Universal   | 리스너를 연결한 `svg`           | Universal 글리프를 쓰는 인터랙티브 SVG입니다.                               |
| Universal   | 리스너 없는 `svg` 또는 `canvas` | `span`에 선택 범위 텍스트를 표시합니다. 선택이 비어 있으면 빈 문자열입니다. |

## 테마를 적용한 제어형 선택

Vue의 fallthrough `class` 속성으로 차트 루트에 테마 프리셋을 적용합니다. 공통 스타일시트에서 `tg--light`와 `tg--dark`도 사용할 수 있습니다.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { TeethGraph, getThemeClassName, type FdiTooth } from "@blueheartsworkshop/teeth-graph-vue";
import "@blueheartsworkshop/teeth-graph-vue/styles.css";

const selected = ref<FdiTooth[]>([11, 21]);
const missing: readonly FdiTooth[] = [48];

function toggleTooth(tooth: FdiTooth) {
  if (missing.includes(tooth)) return;
  selected.value = selected.value.includes(tooth)
    ? selected.value.filter((code) => code !== tooth)
    : [...selected.value, tooth];
}
</script>

<template>
  <TeethGraph
    :class="getThemeClassName('clinical')"
    notation="UNIVERSAL"
    :selected="selected"
    :missing="missing"
    :width="320"
    :height="80"
    aria-label="치아 선택 차트"
    @tooth-click="toggleTooth"
  />
</template>
```

## Nuxt 3 및 SSR

페이지나 컴포넌트에서 패키지 루트의 컴포넌트를 가져옵니다. SVG와 Universal 범위 텍스트는 서버에서 렌더링할 수 있습니다. Canvas는 서버에서 마크업을 출력하고 클라이언트 마운트 후 픽셀을 그립니다. 서버와 클라이언트의 초기 표기법, 렌더러, 선택·결손 데이터, 리스너 연결 여부를 일치시킵니다.

스타일시트를 전역에 적용하려면 `nuxt.config.ts`에 스타일 서브패스를 등록합니다. [Nuxt 3 스타일 문서](https://nuxt.com/docs/3.x/getting-started/styling)

```ts
export default defineNuxtConfig({
  css: ["@blueheartsworkshop/teeth-graph-vue/styles.css"],
});
```

## 관련 문서

- [프로젝트 README](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md)
- [아키텍처](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.ko.md)
- [접근성](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.ko.md)
- [문제 해결](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.ko.md) · [문서 사이트](https://blueheartsworkshop.github.io/teeth-graph/) · [Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) · [데모](https://blueheartsworkshop.github.io/teeth-graph/demo-vue/) · [API](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.ko.md) · [프레임워크](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.ko.md) · [테마](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.ko.md) · [임상 차트](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.ko.md) · [3D](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.ko.md)

## 라이선스

[MIT](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/vue/LICENSE)
