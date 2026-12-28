# @blueheartsworkshop/teeth-graph-wc

[English](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/wc/README.md)

`<teeth-graph>`는 FDI 또는 ADA Universal 치아 격자를 HTML에 렌더링합니다. 외부 프레임워크 피어 의존성이 없는 ESM 패키지입니다. 런타임 의존성은 `@blueheartsworkshop/teeth-graph`입니다.

## 설치 및 등록

```sh
pnpm add @blueheartsworkshop/teeth-graph-wc
```

공통 스타일시트를 한 번 가져오고 브라우저 진입 모듈에서 엘리먼트를 등록합니다.

```js
import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
import "@blueheartsworkshop/teeth-graph-wc/styles.css";

defineTeethGraph();
```

| 엔트리 또는 export                         | 동작                                                                                                                                                                                        |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineTeethGraph(tagName?: string): void` | 기본 이름 `teeth-graph`를 등록합니다. `clinic-teeth-graph` 같은 유효한 커스텀 엘리먼트 이름을 전달하면 해당 이름에 별도 서브클래스를 등록합니다. 이미 등록된 이름은 기존 등록을 유지합니다. |
| `TeethGraphElement`                        | 기본 이름에 등록하는 커스텀 엘리먼트 클래스입니다.                                                                                                                                          |
| 코어 재내보내기                            | `@blueheartsworkshop/teeth-graph`의 공개 named export와 타입 전체를 제공합니다. `FdiTooth`, `ChartRenderer`, `DentalNotation`과 치아 번호 변환 함수를 포함합니다.                           |
| `./styles.css`                             | 테마 토큰, 글리프, 키보드 포커스 표시를 위한 공통 스타일시트 서브패스입니다.                                                                                                                |

패키지 루트는 배포 JavaScript `dist/index.js`와 TypeScript 선언 `dist/index.d.ts`를 제공합니다. 워크스페이스의 `teeth-graph-source` 조건은 두 공개 엔트리(패키지 루트와 스타일시트)를 소스 파일로 해석합니다.

## Light DOM 및 렌더링

호스트가 DOM에 연결되거나 차트 데이터가 변경되면 호스트의 자식이 `tg` 클래스가 붙은 차트 루트로 교체되며, 과잉치가 있으면 뒤에 `.tg__supernumerary` 목록이 붙습니다. 애플리케이션 콘텐츠는 호스트 바깥에 배치합니다. 페이지 CSS에서 생성된 자식을 직접 선택할 수 있습니다. 예를 들어 `#chart > .tg`에 CSS 사용자 정의 속성을 지정할 수 있습니다. 호스트의 `id` 또는 `class`로 규칙의 적용 범위를 지정합니다.

| 표시 표기법 | 요청한 렌더러                          | 출력                                                                        |
| ----------- | -------------------------------------- | --------------------------------------------------------------------------- |
| FDI         | `svg`                                  | SVG. `interactive`가 있으면 치아별 활성화 대상이 생성됩니다.                |
| FDI         | `canvas`                               | 읽기 전용 Canvas입니다.                                                     |
| Universal   | `interactive`가 있는 `svg`             | Universal 글리프를 쓰는 인터랙티브 SVG입니다.                               |
| Universal   | `interactive` 없는 `svg` 또는 `canvas` | `span`에 선택 범위 텍스트를 표시합니다. 선택이 비어 있으면 빈 문자열입니다. |

파싱한 선택 및 결손 값은 항상 숫자 FDI 코드입니다. 격자의 같은 셀에서는 결손 글리프가 선택 글리프보다 우선합니다. 결손 셀도 활성화할 수 있습니다.

## HTML 속성

모든 속성은 선택 사항입니다. 아래 속성은 변경 시 관찰되며, DOM에 연결된 차트를 다시 그립니다.

| 속성            | 허용 값                                  | 기본값 또는 대체값                | 동작                                                                                                                   |
| --------------- | ---------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `notation`      | `FDI` 또는 `UNIVERSAL`                   | `FDI`                             | 속성값을 대문자로 변환했을 때 `UNIVERSAL`과 일치하면 Universal을 선택합니다.                                           |
| `renderer`      | `svg` 또는 `canvas`                      | `svg`                             | 속성값이 정확히 `canvas`이면 Canvas를 요청합니다.                                                                      |
| `selected`      | 쉼표 또는 공백으로 구분한 FDI 코드       | 빈 목록                           | 각 항목을 숫자로 변환하고 유효하지 않은 FDI 코드를 제외합니다. Universal 범위 텍스트에도 사용합니다.                   |
| `missing`       | 쉼표 또는 공백으로 구분한 FDI 코드       | 빈 목록                           | `selected`와 같은 방식으로 파싱하고 결손 셀을 표시합니다.                                                              |
| `supernumerary` | `SupernumeraryTooth`의 JSON 배열         | 빈 목록                           | 차트 뒤에 목록을 표시합니다. 문자열 `id`와 `upper`/`lower` `arch`가 없는 항목은 제외하며, 잘못된 JSON은 빈 목록입니다. |
| `width`         | `Number.parseFloat`으로 읽는 CSS 픽셀 수 | SVG·Canvas 160px, 텍스트 미지정   | 속성이 없거나 파싱 결과가 유한하지 않으면 기본값을 적용합니다.                                                         |
| `height`        | `Number.parseFloat`으로 읽는 CSS 픽셀 수 | SVG·Canvas 40px, 텍스트 미지정    | 속성이 없거나 파싱 결과가 유한하지 않으면 기본값을 적용합니다.                                                         |
| `foreground`    | CSS 색상                                 | `var(--tg-fg, #171717)`           | 차트 전경색을 재정의합니다.                                                                                            |
| `background`    | CSS 색상                                 | `var(--tg-bg, transparent)`       | 차트 배경색을 재정의합니다.                                                                                            |
| `interactive`   | 불리언 속성                              | 속성 생략 시 꺼짐                 | `interactive="false"`를 포함해 속성이 존재하면 SVG 상호작용이 활성화됩니다. 비활성화하려면 속성을 제거합니다.          |
| `aria-label`    | 문자열                                   | 자동 생성된 표기법·선택·결손 요약 | 생성된 자식의 접근성 이름을 재정의합니다. 라벨이 있고 호스트에 역할이 없으면 호스트에 `role="group"`을 설정합니다.     |

## JavaScript 프로퍼티

차트에서 제공하는 인스턴스 프로퍼티는 모두 읽고 쓸 수 있습니다.

| 프로퍼티        | 타입                            | 할당 동작                                                                 |
| --------------- | ------------------------------- | ------------------------------------------------------------------------- |
| `notation`      | `DentalNotation`                | `notation` 속성에 반영합니다.                                             |
| `renderer`      | `ChartRenderer`                 | `renderer` 속성에 반영합니다.                                             |
| `selected`      | `readonly FdiTooth[]`           | 배열을 프로퍼티에 저장하고 차트를 다시 그립니다.                          |
| `missing`       | `readonly FdiTooth[]`           | 배열을 프로퍼티에 저장하고 차트를 다시 그립니다.                          |
| `supernumerary` | `readonly SupernumeraryTooth[]` | 배열을 프로퍼티에 저장하고 차트를 다시 그립니다.                          |
| `width`         | `number \| undefined`           | `width` 속성에 반영합니다. `undefined`를 할당하면 속성이 제거됩니다.      |
| `height`        | `number \| undefined`           | `height` 속성에 반영합니다. `undefined`를 할당하면 속성이 제거됩니다.     |
| `foreground`    | `string \| undefined`           | `foreground` 속성에 반영합니다. `undefined`를 할당하면 속성이 제거됩니다. |
| `background`    | `string \| undefined`           | `background` 속성에 반영합니다. `undefined`를 할당하면 속성이 제거됩니다. |
| `interactive`   | `boolean`                       | `interactive` 속성을 추가하거나 제거합니다.                               |

치수 getter는 대응하는 속성에서 유한한 값을 읽을 수 없으면 `undefined`를 반환합니다. 표시 기본값은 렌더링 시 적용됩니다.

배열 프로퍼티를 할당하면 기존 HTML 속성값은 그대로 유지됩니다. 다시 그리려면 새 배열을 할당합니다. 대응하는 HTML 속성을 설정하거나 제거하면 프로퍼티에 저장한 배열을 지우고 속성에서 데이터를 다시 읽습니다. `aria-label`은 표준 `setAttribute` API로 설정합니다.

## CustomEvent

| 이벤트                | Detail                          | 발생 조건                                                                                | DOM 플래그                                             |
| --------------------- | ------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `tooth-click`         | `{ tooth: FdiTooth }`           | 인터랙티브 SVG의 치아에서 클릭하거나 Enter 또는 Space를 누르면 호스트에서 발생합니다.    | `bubbles: true`, `composed: true`, `cancelable: false` |
| `supernumerary-click` | `{ tooth: SupernumeraryTooth }` | 과잉치 버튼을 활성화하면 호스트에서 발생합니다. `interactive`가 있을 때만 버튼이 됩니다. | `bubbles: true`, `composed: true`, `cancelable: false` |

Universal 표시에서도 `event.detail.tooth`는 숫자 FDI 코드입니다. 이벤트는 치아 활성화를 알립니다. 애플리케이션에서 선택을 갱신하려면 `element.selected`에 새 값을 설정합니다.

## HTML과 JavaScript 예제

Vite처럼 npm import와 CSS를 해석하는 ESM 번들러 프로젝트에 다음 파일을 배치합니다.

```html
<!-- index.html -->
<teeth-graph id="chart" notation="UNIVERSAL" selected="11,21" missing="48"
  width="320" height="80" interactive aria-label="치아 선택 차트">
</teeth-graph>
<script type="module" src="./main.js"></script>
```

```js
// main.js
import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
import "@blueheartsworkshop/teeth-graph-wc/styles.css";

defineTeethGraph();

const chart = document.querySelector("#chart");
chart.addEventListener("tooth-click", ({ detail: { tooth } }) => {
  if (chart.missing.includes(tooth)) return;
  const selected = chart.selected;
  chart.selected = selected.includes(tooth) ? selected.filter((code) => code !== tooth) : [...selected, tooth];
});
```

## SSR 및 클라이언트 등록

Node에서도 모듈을 가져올 수 있습니다. 커스텀 엘리먼트 레지스트리가 없는 환경에서는 `defineTeethGraph()`가 즉시 반환합니다. 서버는 호스트와 초기 속성을 출력할 수 있습니다. 차트 자식은 등록된 엘리먼트가 브라우저 DOM에 연결되거나 기존 호스트가 업그레이드될 때 생성됩니다.

브라우저 진입점 또는 클라이언트 마운트 훅에서 `defineTeethGraph()`를 호출합니다. 프레임워크가 호스트를 hydration하는 경우, 자식 삽입이 hydration 이후에 일어나도록 호스트의 hydration이 끝난 뒤 등록합니다. 호스트가 연결되면 업그레이드 전에 할당한 차트 프로퍼티가 해당 setter를 통해 적용됩니다.

## 관련 문서

- [프로젝트 README](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md)
- [아키텍처](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ARCHITECTURE.ko.md)
- [접근성](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/ACCESSIBILITY.ko.md)
- [문제 해결](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/TROUBLESHOOTING.ko.md) · [문서 사이트](https://blueheartsworkshop.github.io/teeth-graph/) · [Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/) · [데모](https://blueheartsworkshop.github.io/teeth-graph/demo-wc/) · [API](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/api.ko.md) · [프레임워크](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/frameworks.ko.md) · [테마](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/theming.ko.md) · [임상 차트](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/clinical-charting.ko.md) · [3D](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/docs/3d.ko.md)

## 라이선스

[MIT](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/packages/wc/LICENSE)
