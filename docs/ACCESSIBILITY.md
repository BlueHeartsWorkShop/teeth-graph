# 접근성

## 1. 렌더러와 접근성 이름

| 표시 방식                                      | 루트 역할      | 치아 단위 조작                                                                                                        |
| ---------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------- |
| 읽기 전용 격자 SVG 또는 해부학적 SVG           | `role="img"`   | 없음                                                                                                                  |
| 인터랙티브 격자 SVG 또는 해부학적 SVG          | `role="group"` | 격자의 `<rect>` 또는 해부학적 SVG의 `<g>`에 `role="button"`, `tabindex="0"`, `aria-label`, `aria-pressed`를 지정한다. |
| FDI Canvas 또는 Universal 범위 텍스트 `<span>` | `role="img"`   | 없음                                                                                                                  |

격자의 기본 렌더러는 SVG다. Universal은 상호작용을 켠 SVG에서만 격자로 표시한다. 읽기 전용 SVG 요청과 Canvas 요청은 선택 범위 텍스트를 표시한다. [chart.ts](../packages/core/src/chart.ts)

루트의 기본 `aria-label`은 `FDI dental chart. Selected: #11. Missing: none.` 형식이다. Universal의 접두사는 `Universal dental chart.`이며 선택과 결손은 해당 표기법의 범위로 표시한다. 빈 범위는 `none`이다. 해부학적 SVG의 기본 요약도 `selected`와 `missing`을 사용한다. `statuses`는 이 요약에 포함되지 않는다. 앱에서 현지화하거나 설명을 교체하려면 React·Vue·Svelte의 `ariaLabel` 또는 Web Component의 `aria-label`을 지정한다. Web Component는 호스트에 `aria-label`이 있고 `role`이 없으면 호스트에도 `role="group"`을 지정한다. [ranges.ts](../packages/core/src/ranges.ts) · [TeethGraphElement.ts](../packages/wc/src/TeethGraphElement.ts)

- 격자의 버튼 이름은 `Tooth <코드>`다. 결손 셀은 `, missing`을 붙이고 `aria-pressed="false"`로 표시한다. 빈 셀은 해당 위치의 영구치 코드로 이름을 붙이며 눌림 상태는 `false`다. 표시된 선택 셀의 눌림 상태는 `true`다.
- 해부학적 SVG의 버튼 이름은 `Tooth <코드>`다. `healthy` 이외의 상태에는 `, caries` 또는 `, root-canal`과 같이 상태값을 붙인다. `aria-pressed`는 `selected` 포함 여부를 따르므로 결손과 선택을 함께 전달하면 결손 치아도 눌린 상태가 될 수 있다. 격자와 해부학적 SVG 모두 결손 버튼을 활성화할 수 있다. 치아 버튼의 이름은 영어로 생성되며 루트 이름의 재정의는 버튼 이름에 적용되지 않는다. [AnatomicalTeethGraph.tsx](../packages/react/src/AnatomicalTeethGraph.tsx) · [anatomical.ts](../packages/core/src/anatomical.ts)
- Vue·Svelte·Web Component 격자의 표시 글리프에는 `aria-hidden="true"`를 지정한다. React 격자의 글리프와 해부학적 SVG의 치아 번호 텍스트에는 이 속성을 지정하지 않는다. [React](../packages/react/src/TeethGraph.tsx) · [Vue](../packages/vue/src/TeethGraph.ts) · [Svelte](../packages/svelte/src/TeethGraph.svelte)

## 2. 키보드와 선택 상태

| 통합                                    | 활성화 조건                                         | 전달값                                                      |
| --------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| React 격자 및 해부학적 SVG, Svelte 격자 | `onToothClick` 제공                                 | 콜백에 FDI 코드                                             |
| Vue 격자                                | `@tooth-click` 리스너 제공                          | `toothClick` 이벤트에 FDI 코드                              |
| Web Component 격자                      | `interactive` 속성 지정 또는 프로퍼티에 `true` 설정 | 버블링하는 `tooth-click` 이벤트의 `detail.tooth`에 FDI 코드 |

`Tab`과 `Shift+Tab`은 브라우저의 순차 포커스 이동을 따른다. 격자는 상악 행, 하악 행 순으로 각 행의 왼쪽에서 오른쪽으로 이동한다. 포커스된 치아에서 `Enter` 또는 `Space`를 누르면 `keydown`의 기본 동작을 취소하고 클릭과 같은 콜백 또는 이벤트를 실행한다. 방향키 전용 이동은 구현되어 있지 않다. 표시 표기법을 Universal로 바꿔도 전달값은 FDI 코드다. 앱에서 활성화 결과를 처리하고 `selected`를 갱신한다. Web Component는 다시 그린 뒤 포커스되었던 `data-tooth`의 버튼이 남아 있으면 포커스를 복원한다. [chart.ts](../packages/core/src/chart.ts) · [TeethGraphElement.ts](../packages/wc/src/TeethGraphElement.ts)

## 3. 포커스 표시와 색 대비

사용하는 2D 패키지의 공개 `styles.css`를 가져온다. 격자의 `.tg__target:focus-visible`은 기본 outline을 제거하고 `--tg-hover-bg` 채우기와 `--tg-focus-ring`의 `2px` SVG 선을 적용한다. 해부학적 SVG는 치아 그룹의 outline을 제거하고 치관에 같은 포커스 색과 `2.5` 선폭을 적용한다. 뒤에 선언된 상태·선택·결손 규칙이 치관의 포커스 선 색을 덮을 수 있으며 선택 규칙은 선폭도 `2.2`로 바꾼다. 앱에서 해당 상태에 초점을 맞춰 표시를 확인하고 필요하면 치관의 포커스 규칙을 보강한다. [styles.css](../packages/core/src/styles.css)

| 용도                      | 토큰 및 적용                                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 전경, 배경, 축            | `--tg-fg`, `--tg-bg`, `--tg-axis`. 격자의 `foreground`와 `background`는 전경·배경 토큰보다 우선한다. Canvas의 축과 글리프는 계산된 `color`를 사용한다. |
| 유치 및 결손              | `--tg-primary`, `--tg-missing`. 격자는 결손을 `×`로 표시하고 해부학적 SVG는 점선과 교차 표시를 사용한다.                                               |
| 포커스와 호버             | `--tg-focus-ring`, `--tg-hover-bg`. 기본 밝은색·어두운색 구성의 포커스 색은 각각 `#164bad`, `#a7c7ff`다.                                               |
| 해부학적 치아, 선택, 상태 | `--tg-tooth-fill`, `--tg-tooth-stroke`, `--tg-selected-fill`, `--tg-selected-stroke`, `--tg-status-*`.                                                 |

기본 테마는 시스템 색 구성표를 따르며 `.tg--light`와 `.tg--dark`는 색 구성표를 지정한다. `high-contrast` 프리셋은 검정 배경, 흰색 전경, 노란색(`#fde047`) 포커스 색을 사용한다. 전체 프리셋 및 토큰은 [아키텍처](ARCHITECTURE.md#5-스타일-토큰과-상태-색)를 참조한다.

앱의 최종 배경과 상태 조합에서 실제 대비를 확인한다. WCAG 2.2 AA 기준은 일반 텍스트 4.5:1, 큰 텍스트 3:1, 조작과 상태 식별에 필요한 비텍스트 표시와 인접색 간 3:1이다. 상태를 색으로 표시할 때는 치아별 상태를 확인할 수 있는 텍스트도 제공한다. [텍스트 대비](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [비텍스트 대비](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

## 4. 모션과 3D 대체 경로

해부학적 SVG 스타일은 치아 그룹의 `transform`·`opacity`와 치관의 `fill`·`stroke`에 각각 `120ms ease` 전환을 선언한다. 공통 CSS에는 `prefers-reduced-motion` 규칙이 없다. 앱에서 `@media (prefers-reduced-motion: reduce)`에 두 셀렉터(`.tg-anatomical__tooth`, `.tg-anatomical__crown`)의 `transition: none`을 적용한다. 3D 컨트롤러는 모션 설정 조회 없이 OrbitControls 감쇠를 켜고 `requestAnimationFrame`으로 장면을 갱신한다. 모션 감소가 요청되면 앱에서 2D를 기본으로 표시할 수 있다. [styles.css](../packages/core/src/styles.css) · [3D 컨트롤러](../packages/3d/src/index.ts)

직접 호출한 `createTeethGraph3D`는 컨테이너에 Canvas를 삽입하며 ARIA 역할이나 이름을 설정하지 않는다. React 래퍼는 컨테이너에 `role="img"`를 지정하고 기본 `aria-label`로 `Interactive 3D dental arch`를 사용한다. `ariaLabel`로 교체할 수 있다. 치아 선택은 포인터 레이캐스트를 사용한다. 3D에 치아별 ARIA 버튼이나 키보드 선택 경로는 없다. [React 3D 래퍼](../packages/3d/src/react.tsx)

앱에서 키보드로 접근 가능한 인터랙티브 2D 뷰를 제공하고 선택·결손·상태 데이터를 공유한다. 데모는 해부학적 2D와 3D를 나란히 표시한다. 3D에서 2D로 자동 전환하는 기능은 없다. WebGL 초기화 예외와 GLB 로드 오류(`onError`)를 앱에서 처리하고 실패 시 2D를 표시한다. 뷰를 교체할 때 포커스를 2D 전환 버튼 또는 해당 치아로 옮긴다. 직접 통합 시 기존 컨트롤러는 `dispose()`로 해제한다. [데모](../apps/demo/src/App.tsx) · [장애 대응 절차](TROUBLESHOOTING.md)

## 5. 브라우저 검증

`pnpm test:browser`는 Vitest의 `browser` 프로젝트를 Playwright 헤드리스 Chromium으로 실행한다. 설정의 공통 브라우저 준비 파일은 Core CSS를 가져온다. React·Vue·Svelte·Web Component 테스트는 읽기 전용 SVG, FDI Canvas, Universal 범위 텍스트, 인터랙티브 격자의 렌더링 영역에서 `axe.run(...).violations`가 빈 배열인지 확인한다. 격자의 클릭·Enter·Space, Web Component의 갱신 후 포커스 복원과 `aria-pressed`, React의 인터랙티브 해부학적 SVG에 대한 클릭·Enter 및 axe 검사도 포함한다. [Vitest 설정](../vitest.config.ts) · [React](../packages/react/src/TeethGraph.browser.test.tsx) · [Vue](../packages/vue/src/TeethGraph.browser.test.ts) · [Svelte](../packages/svelte/src/TeethGraph.browser.test.ts) · [Web Component](../packages/wc/src/TeethGraph.browser.test.ts)

3D 브라우저 테스트는 Canvas 마운트, GLB 로드, 상태 갱신 후 언마운트를 확인한다. 앱에서는 별도로 실제 테마의 색 대비, 포커스 표시와 이동 순서, 스크린 리더 출력, 모션 감소와 2D 전환을 확인한다. [3D 브라우저 테스트](../packages/3d/src/3d.browser.test.tsx)
