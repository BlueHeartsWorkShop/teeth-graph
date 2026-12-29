[English](./ACCESSIBILITY.md)

# 접근성

목표 기준은 WCAG 2.1 AA입니다. 2D 차트는 키보드 조작과 ARIA 역할·이름·눌림 상태를 제공하며, `pnpm test:browser`의 Playwright 브라우저 테스트에서 `axe-core` 위반이 없는지 확인합니다. 자동 검사는 WCAG 2.1 AA 전체를 보증하지 않으므로 7절의 수동 체크리스트와 함께 적용합니다.

## 1. WCAG 2.1 AA 적용 범위

| 성공 기준                         | 구현 및 자동 검증                                                                                                                                          | 소비자 책임 및 한계                                                                                                                                    |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1.1.1 비텍스트 콘텐츠             | 모든 2D 루트는 `role="img"` 또는 `role="group"`과 `aria-label`을 가집니다. 인터랙티브 격자·해부학적 SVG의 치아 버튼은 `aria-label`을 가집니다.             | 자동 요약은 `selected`, `missing`, 과잉치 레이블만 포함합니다. `statuses`, 치열, 배치, 렌더러를 설명하려면 `ariaLabel` 또는 `aria-label`로 덮어씁니다. |
| 1.3.1 정보와 관계                 | 격자 대상은 `role="button"`, `tabindex="0"`, `aria-pressed`를 사용합니다. React·Vue·Svelte·Web Component 격자 글리프는 `aria-hidden="true"`입니다.         | 해부학적 SVG 라벨에는 `aria-hidden`이 없습니다. 화면 낭독기 출력은 4절을 참조합니다.                                                                   |
| 1.4.1 색의 사용                   | 결손은 `data-missing`, 해부학적 결손은 점선 치관과 교차 표시(`×`)를 함께 사용합니다. 인터랙티브 해부학적 버튼 이름에는 `healthy` 이외의 상태값이 붙습니다. | 읽기 전용 차트의 기본 요약에는 `statuses`가 없습니다. 상태를 색만으로 전달하지 않도록 앱에서 텍스트 상태 목록을 제공합니다.                            |
| 1.4.3 대비 / 1.4.11 비텍스트 대비 | 5절의 토큰과 테마를 사용합니다. `axe-core` 테스트는 렌더링된 기본 상태의 위반을 검사합니다.                                                                | 최종 배경색, 오버레이, 테마·상태 조합의 실제 대비는 앱에서 계산하거나 도구로 확인합니다. 자동 검사만으로 대비를 보증하지 않습니다.                     |
| 2.1.1 키보드                      | 인터랙티브 SVG의 치아 대상은 `Tab`·`Shift+Tab`으로 접근하고 `Enter`·`Space`로 활성화합니다.                                                                | 방향키 이동, `Home`·`End`, `Escape` 처리는 없습니다. 3D 뷰에는 키보드 치아 조작이 없으므로 2D 뷰를 함께 제공합니다.                                    |
| 2.4.7 포커스 표시                 | 공개 `styles.css`의 `:focus-visible` 규칙이 격자 대상과 해부학적 치아에 포커스 표시를 적용합니다.                                                          | 스타일시트를 가져와야 적용되며, 상태·선택·결손 규칙이 해부학적 포커스 선을 덮을 수 있습니다. 5절의 한계를 확인합니다.                                  |
| 4.1.2 이름, 역할, 값              | 치아 버튼은 역할 `button`, 접근성 이름, `aria-pressed`를 제공합니다.                                                                                       | 선택 상태는 호출자가 관리합니다. 콜백에서 상태를 갱신하지 않으면 `aria-pressed`는 바뀌지 않습니다.                                                     |

## 2. 렌더러와 ARIA 계약

| 표시 방식                                      | 루트 역할      | 이름·조작 계약                                                                                                                                                  |
| ---------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 읽기 전용 격자 SVG                             | `role="img"`   | 루트 `aria-label`. 치아 대상, `tabindex`, 버튼 역할 없음.                                                                                                       |
| 인터랙티브 격자 SVG                            | `role="group"` | 루트 `aria-label`. 각 칸의 투명 `<rect>`에 `role="button"`, `tabindex="0"`, `aria-label`, `aria-pressed`를 지정합니다.                                          |
| 읽기 전용 해부학적 SVG                         | `role="img"`   | 루트 `aria-label`. 치아 `<g>`에는 역할·`tabindex` 없음.                                                                                                         |
| 인터랙티브 해부학적 SVG                        | `role="group"` | 루트 `aria-label`. 각 치아 `<g>`에 `role="button"`, `tabindex="0"`, `aria-label`, `aria-pressed`를 지정합니다. 결손 치아의 교차 경로도 같은 그룹 안에 있습니다. |
| FDI Canvas 또는 Universal 범위 텍스트 `<span>` | `role="img"`   | 루트 `aria-label`. 포커스·키보드·치아 버튼 없음. Canvas는 읽기 전용이며 글리프가 접근성 트리에 개별 노드로 노출되지 않습니다.                                   |

격자의 기본 렌더러는 SVG입니다. Universal 표기는 상호작용을 활성화한 SVG가 아니면 렌더러 요청과 관계없이 선택 범위 텍스트 `<span>`으로 표시합니다. 통합별 상호작용 활성화 조건은 3절과 같습니다. Canvas는 항상 읽기 전용입니다. [chart.ts](../packages/core/src/chart.ts)

기본 접근성 이름은 `describeTeethGraph`가 만듭니다. 예를 들어 `selected`가 `[11]`이고 `missing`이 비어 있으면 `FDI dental chart. Selected: #11. Missing: none.`입니다. Universal 표기의 접두사는 `Universal dental chart.`이고 선택·결손 범위도 Universal 코드로 표기합니다. 빈 범위는 `none`이며, 과잉치가 있으면 ` Supernumerary: <레이블>.`이 덧붙습니다. `statuses`, `dentition`, `layout`, `renderer`는 이 요약에 포함되지 않습니다. React·Vue·Svelte는 `ariaLabel`로, Web Component는 호스트의 `aria-label` 속성으로 덮어씁니다. [ranges.ts](../packages/core/src/ranges.ts)

- **격자 버튼 이름**. `Tooth <코드>` 형식이며 FDI 표기에서는 FDI 코드, Universal 표기에서는 Universal 코드를 사용합니다. 결손 셀은 `Tooth 21, missing`처럼 `, missing`이 붙고 `aria-pressed="false"`입니다. 선택으로 표시된 셀은 `aria-pressed="true"`입니다. 표시 셀이 없는 칸은 해당 위치의 기본 영구치 코드로 이름을 붙이며 `aria-pressed="false"`입니다. 유치 셀은 FDI 표기에서 `Tooth 55`처럼 FDI 코드를 사용합니다. [chart.ts](../packages/core/src/chart.ts) · [grid.ts](../packages/core/src/grid.ts)
- **해부학적 버튼 이름**. `Tooth <코드>`이며 상태가 `healthy`가 아니면 `, caries`, `, missing`처럼 상태값을 붙입니다. `aria-pressed`는 `selected` 포함 여부이므로 결손 치아를 선택 목록에도 넣으면 결손 버튼이 `aria-pressed="true"`가 될 수 있습니다. [AnatomicalTeethGraph.tsx](../packages/react/src/AnatomicalTeethGraph.tsx) · [anatomical.ts](../packages/core/src/anatomical.ts)
- **글리프와 라벨 텍스트**. React·Vue·Svelte·Web Component 격자 글리프에는 `aria-hidden="true"`가 있습니다. 해부학적 SVG의 치아 번호 `<text>`에는 이 속성이 없습니다. [React](../packages/react/src/TeethGraph.tsx) · [Vue](../packages/vue/src/TeethGraph.ts) · [Svelte](../packages/svelte/src/TeethGraph.svelte) · [Web Component](../packages/wc/src/TeethGraphElement.ts)
- **Web Component 호스트**. 라이트 DOM 자식 루트는 위 표의 역할과 `aria-label`을 받습니다. 호스트에 `aria-label` 속성이 있고 `role` 속성이 없으면 호스트에도 `role="group"`을 추가합니다. 자동으로 추가한 호스트 `role`은 이후 `aria-label` 속성을 제거해도 유지됩니다. [TeethGraphElement.ts](../packages/wc/src/TeethGraphElement.ts)
- **프레임워크별 차이**. Svelte의 Canvas는 `{view.label}`을 Canvas 자식 텍스트로 렌더링하고, React·Vue·Web Component의 Canvas에는 자식이 없습니다. 네 구현 모두 Canvas 루트에 `role="img"`와 `aria-label`을 지정합니다.

## 3. 키보드 조작과 포커스

| 통합                                    | 활성화 조건                                         | 전달값                                                      |
| --------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| React 격자 및 해부학적 SVG, Svelte 격자 | `onToothClick` 제공                                 | 콜백에 FDI 코드                                             |
| Vue 격자                                | `@tooth-click` 리스너 제공                          | `toothClick` 이벤트에 FDI 코드                              |
| Web Component 격자                      | `interactive` 속성 지정 또는 프로퍼티에 `true` 설정 | 버블링하는 `tooth-click` 이벤트의 `detail.tooth`에 FDI 코드 |

`Tab`과 `Shift+Tab`은 브라우저의 순차 포커스 이동을 따릅니다. 격자는 상악 행, 하악 행 순으로 각 행의 왼쪽에서 오른쪽으로 이동합니다. 해부학적 SVG는 모델이 만든 상악 다음 하악 순의 DOM 순서를 따릅니다. 포커스된 치아에서 `Enter` 또는 `Space`를 누르면 `keydown`의 기본 동작을 취소하고 클릭과 같은 콜백 또는 이벤트를 실행합니다. 방향키 전용 이동, 로빙 `tabindex`, `Home`·`End`, `Escape` 처리는 구현되어 있지 않으며 모든 치아 대상이 `tabindex="0"`입니다. 표시 표기법이 Universal이어도 전달값은 FDI 코드입니다. 선택 상태는 호출자가 관리하며, 콜백에서 선택을 갱신하면 다시 렌더링된 결과가 `aria-pressed`와 루트 요약에 반영됩니다. Web Component는 다시 그리기 전에 포커스가 있던 `data-tooth` 값을 읽고 새로 그린 뒤 같은 대상이 있으면 포커스를 복원합니다. [chart.ts](../packages/core/src/chart.ts) · [TeethGraphElement.ts](../packages/wc/src/TeethGraphElement.ts)

## 4. 스크린 리더 출력 기대값

화면 낭독기의 실제 발화 순서와 문구는 브라우저·낭독기 조합에 따라 다르지만, 라이브러리가 제공하는 접근성 트리의 이름과 상태는 아래와 같습니다. `aria-live` 영역은 라이브러리에 없으므로 선택 변경을 자동으로 알리지 않습니다. 변경 결과를 낭독하게 하려면 앱에서 `role="status"` 또는 `aria-live="polite"` 상태 문구를 제공합니다.

| 요소                                  | 접근성 이름 예시                                    | 역할·상태와 기대 동작                                                                                                                 |
| ------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 읽기 전용 루트 SVG·Canvas·텍스트      | `FDI dental chart. Selected: #11. Missing: none.`   | `img`로 한 번 읽습니다. 개별 치아 버튼은 탐색되지 않습니다.                                                                           |
| 인터랙티브 격자 루트                  | `FDI dental chart. Selected: #11. Missing: #21.`    | `group`으로 읽고 내부 버튼을 탐색할 수 있습니다.                                                                                      |
| 격자 선택 셀                          | `Tooth 11`                                          | `button`, `aria-pressed="true"`. Universal 표기에서는 `Tooth 8`처럼 Universal 코드를 사용합니다.                                      |
| 격자 결손 셀                          | `Tooth 21, missing`                                 | `button`, `aria-pressed="false"`. 결손이 선택 목록에도 있으면 눌림 상태는 `false`로 유지됩니다.                                       |
| 격자 빈 칸                            | `Tooth 18`                                          | `button`, `aria-pressed="false"`. 격자의 모든 칸에 대상이 있습니다.                                                                   |
| 해부학적 치아 버튼                    | `Tooth 11`, `Tooth 16, caries`, `Tooth 48, missing` | `button`. `selected`에 포함되면 `aria-pressed="true"`, 아니면 `false`입니다. Universal 표기에서는 레이블 코드도 Universal 코드입니다. |
| React·Vue·Svelte·Web Component 글리프 | 없음                                                | `aria-hidden="true"`이므로 별도 텍스트로 읽히지 않습니다.                                                                             |
| 해부학적 번호 라벨                    | 숫자 코드                                           | `aria-hidden`이 없으므로 낭독기와 탐색 모드에 따라 버튼 이름과 함께 추가 텍스트로 노출될 수 있습니다.                                 |

## 5. 포커스 표시, 색 대비 및 사용자 환경 설정

사용하는 2D 패키지의 공개 `styles.css`를 가져옵니다. 격자의 `.tg__target:focus-visible`은 기본 outline을 제거하고 `--tg-hover-bg` 채우기와 `--tg-focus-ring`의 `2px` SVG 선을 적용합니다. 해부학적 SVG는 치아 그룹의 outline을 제거하고 치관에 같은 포커스 색과 `2.5` 선폭을 적용합니다. 뒤에 선언된 상태·선택·결손 규칙이 치관의 포커스 선 색을 덮을 수 있으며 선택 규칙은 선폭도 `2.2`로 바꿉니다. 앱에서 해당 상태에 초점을 맞춰 표시를 확인하고 필요하면 치관의 포커스 규칙을 보강합니다. [styles.css](../packages/core/src/styles.css)

| 용도                      | 토큰 및 적용                                                                                                                                               |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 전경, 배경, 축            | `--tg-fg`, `--tg-bg`, `--tg-axis`. 격자의 `foreground`와 `background`는 전경·배경 토큰보다 우선합니다. Canvas의 축과 글리프는 계산된 `color`를 사용합니다. |
| 유치 및 결손              | `--tg-primary`, `--tg-missing`. 격자는 결손을 `×`로 표시하고 해부학적 SVG는 점선 치관과 교차 표시를 사용합니다.                                            |
| 포커스와 호버             | `--tg-focus-ring`, `--tg-hover-bg`. 기본 시스템 구성의 포커스 색은 밝은색 `#164bad`, 어두운색 `#a7c7ff`입니다.                                             |
| 해부학적 치아, 선택, 상태 | `--tg-tooth-fill`, `--tg-tooth-stroke`, `--tg-selected-fill`, `--tg-selected-stroke`, `--tg-status-*`.                                                     |

- **시스템 색 구성표**. `.tg`는 `color-scheme: light dark`와 `light-dark()` 토큰을 선언합니다. `@media (prefers-color-scheme)` 규칙은 없습니다. `.tg--light`와 `.tg--dark`는 색 구성표를 강제하고, 다섯 프리셋(`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`)은 각각 `color-scheme`을 지정합니다. 3D 장면은 CSS를 사용하지 않고 `THEME_SCENE_BG`를 적용하므로 기본 테마는 시스템 색 구성표를 따르지 않습니다. [styles.css](../packages/core/src/styles.css) · [themes.ts](../packages/core/src/themes.ts) · [3D 컨트롤러](../packages/3d/src/index.ts)
- **고대비**. `high-contrast` 프리셋은 검정 배경, 흰색 전경, 노란색(`#fde047`) 포커스 링과 선택 채우기를 사용합니다. `forced-colors`, `prefers-contrast` 미디어 규칙은 없으므로 선택한 테마로만 고대비를 제공합니다. 운영체제 강제 색상 모드를 지원하려면 앱 CSS에서 `@media (forced-colors: active)`를 별도로 정의합니다.
- **모션 감소**. 해부학적 SVG는 치아 그룹의 `transform`·`opacity`와 치관의 `fill`·`stroke`에 `120ms ease` 전환을 선언합니다. 공통 CSS에는 `prefers-reduced-motion` 규칙이 없습니다. 앱에서 다음 규칙으로 전환을 끕니다. 격자에는 전환이 없고, 3D 컨트롤러는 모션 설정을 조회하지 않으며 OrbitControls 감쇠와 `requestAnimationFrame` 갱신을 계속 사용합니다. 모션 감소가 필요하면 앱에서 2D 뷰를 기본으로 제공합니다.

```css
@media (prefers-reduced-motion: reduce) {
  .tg-anatomical__tooth,
  .tg-anatomical__crown {
    transition: none;
  }
}
```

앱의 최종 배경과 상태 조합에서 실제 대비를 확인합니다. WCAG 2.1 AA는 일반 텍스트 4.5:1, 큰 텍스트 3:1, 조작과 상태 식별에 필요한 비텍스트 표시와 인접색 간 3:1을 요구합니다. 상태를 색으로 표시할 때는 치아별 상태를 확인할 수 있는 텍스트도 제공합니다. [텍스트 대비](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html) · [비텍스트 대비](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html)

## 6. 3D WebGL과 2D 대체 경로

직접 호출한 `createTeethGraph3D`는 컨테이너에 Canvas만 삽입하며 ARIA 역할, 이름, `tabindex`, 키보드 치아 조작을 설정하지 않습니다. OrbitControls는 포인터·휠·터치 제스처를 처리하지만 키보드 이벤트 등록은 사용하지 않습니다. 치아 선택과 호버는 포인터 레이캐스트로만 동작합니다. React 래퍼 `TeethGraph3D`는 컨테이너 `<div>`에 `role="img"`와 `aria-label`을 지정하며 기본값은 `Interactive 3D dental arch`, 재정의 속성은 `ariaLabel`입니다. 이 이름은 장면 설명이며 개별 치아 정보나 키보드 선택 경로를 제공하지 않습니다. [React 3D 래퍼](../packages/3d/src/react.tsx) · [3D 컨트롤러](../packages/3d/src/index.ts)

WebGL 초기화 실패는 `createTeethGraph3D` 호출 시 예외로 전파되며 React 래퍼도 이를 잡지 않습니다. `onError`는 GLB 로드 오류 콜백이며 초기화 예외나 렌더링 실패를 받지 않습니다. 3D에서 2D로 자동 전환하는 기능도 없습니다. 앱에서 다음을 수행합니다.

- 인터랙티브 2D 뷰를 3D와 나란히 두거나 3D 실패 시 표시하고, 같은 `selected`·`missing`·`statuses`·`dentition` 상태를 공유합니다. 데모는 2D 해부학적 차트와 3D를 나란히 표시합니다.
- `createTeethGraph3D` 호출을 예외 처리하고 `onError`에서 2D 대체 뷰로 전환합니다. 뷰를 바꿀 때 포커스를 2D 전환 버튼 또는 해당 치아로 옮깁니다.
- 3D 컨트롤러는 언마운트·`modelUrl` 변경·대체 뷰 전환 시 `dispose()`로 해제합니다. React 래퍼는 언마운트와 `modelUrl` 변경 시 정리를 수행합니다. [데모](../apps/demo/src/App.tsx) · [장애 대응 절차](TROUBLESHOOTING.ko.md)

## 7. 브라우저 검증과 수동 체크리스트

`pnpm test:browser`는 Vitest `browser` 프로젝트를 Playwright 헤드리스 Chromium(뷰포트 1280×900)으로 실행합니다. 설정의 공통 준비 파일은 Core `styles.css`를 가져오며, `CHROMIUM` 환경 변수가 있으면 해당 실행 파일을 사용합니다. 2D 브라우저 테스트는 `axe-core`를 가져와 렌더링 컨테이너에 `axe.run(container)`를 실행하고 `violations`가 빈 배열인지 확인합니다. `runOnly`로 태그를 제한하지 않으므로 axe-core 기본 규칙 전체가 실행됩니다. 3D 브라우저 테스트는 `axe.run`을 호출하지 않습니다. [Vitest 설정](../vitest.config.ts) · [브라우저 준비 파일](../vitest.browser-setup.ts)

| 테스트 파일                                                    | axe-core 검사 대상                                                                                  | 상호작용·기타 검증                                                                                                  |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [React](../packages/react/src/TeethGraph.browser.test.tsx)     | 읽기 전용 격자 SVG, FDI Canvas, Universal 범위 텍스트, 인터랙티브 격자, 인터랙티브 해부학적 SVG     | 격자 클릭·`Enter`·`Space`, 해부학적 클릭·`Enter`, 역할·클래스·데이터 속성. 마지막 정적 해부학적 뷰는 axe 미검사     |
| [Vue](../packages/vue/src/TeethGraph.browser.test.ts)          | 읽기 전용 격자 SVG, FDI Canvas, Universal 범위 텍스트, `TeethGraph`·`FdiTeethGraph` 인터랙티브 격자 | 격자 클릭·`Enter`·`Space`, 읽기 전용 SVG 역할                                                                       |
| [Svelte](../packages/svelte/src/TeethGraph.browser.test.ts)    | 읽기 전용 격자 SVG, FDI Canvas, Universal 범위 텍스트, 인터랙티브 격자                              | 격자 클릭·`Enter`·`Space`, 클래스·글리프 수                                                                         |
| [Web Component](../packages/wc/src/TeethGraph.browser.test.ts) | 격자 SVG, FDI Canvas, Universal 범위 텍스트, 인터랙티브 격자                                        | 클릭·`Enter`·`Space`, `aria-pressed`, 갱신 후 포커스 복원, 속성 파싱. 업그레이드·다른 태그 이름 테스트는 axe 미검사 |
| [3D](../packages/3d/src/3d.browser.test.tsx)                   | 없음                                                                                                | WebGL Canvas 마운트, GLB 로드, props 갱신 재렌더링, 언마운트 후 Canvas 제거                                         |

| 확인                     | 검증 방법                                                                                                                         | 통과 기준                                                                                              |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [ ] `axe-core` 위반 없음 | 변경한 2D 렌더러·상태에서 `pnpm test:browser`를 실행하고 새 상태가 테스트 대상에 포함되는지 확인합니다.                           | 관련 브라우저 테스트의 `violations`가 빈 배열입니다.                                                   |
| [ ] 역할·이름·눌림 상태  | 테스트와 스크린 리더로 루트 이름, 치아 버튼 이름, `aria-pressed` 갱신을 확인합니다.                                               | 2·4절 표와 일치하고 선택 변경 후 눌림 상태와 요약이 갱신됩니다.                                        |
| [ ] 키보드 순서와 활성화 | `Tab`·`Shift+Tab`으로 모든 치아를 순회하고 `Enter`·`Space`로 활성화합니다. Universal 표기에서도 FDI 코드가 전달되는지 확인합니다. | 포커스가 격자 행 순서 또는 해부학적 DOM 순서를 따르고 클릭·키보드 모두 같은 코드를 한 번씩 전달합니다. |
| [ ] 포커스 가시성        | 각 테마와 상태(`healthy`, `caries`, 선택, 결손)에서 키보드 포커스 표시를 확인합니다.                                              | 포커스 선이 배경과 구분되고 상태 규칙에 덮이지 않거나 앱 CSS로 보강되어 있습니다.                      |
| [ ] 색 대비와 색 비의존  | 실제 배경·상태 조합의 대비를 계산하고 상태를 텍스트로도 제공합니다.                                                               | WCAG 2.1 AA 대비 기준을 충족하고 상태를 색만으로 식별하지 않습니다.                                    |
| [ ] 색 구성표·고대비     | 시스템 밝게·어둡게, `.tg--light`·`.tg--dark`, `high-contrast` 프리셋과 `forced-colors` 환경을 확인합니다.                         | 의도한 테마가 적용되고 고대비·강제 색상 환경에서 포커스와 상태가 식별 가능합니다.                      |
| [ ] 모션 감소            | 운영체제 모션 감소 설정에서 2D 전환과 3D 장면을 확인합니다.                                                                       | 앱의 `prefers-reduced-motion` 규칙이 전환을 끄거나 3D 대신 2D가 표시됩니다.                            |
| [ ] 3D 실패 시 2D 대체   | WebGL을 막거나 잘못된 `modelUrl`로 3D를 초기화하고 `onError`·초기화 예외를 처리합니다.                                            | 2D 뷰가 표시되고 키보드 선택이 가능하며, 전환 시 3D 컨트롤러가 `dispose()`됩니다.                      |

앱에서는 별도로 실제 테마의 색 대비, 포커스 표시와 이동 순서, 스크린 리더 출력, 모션 감소와 2D 전환을 확인합니다. [3D 브라우저 테스트](../packages/3d/src/3d.browser.test.tsx)
