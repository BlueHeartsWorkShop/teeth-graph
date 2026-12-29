# 변경 이력

[English](https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/CHANGELOG.md)

여섯 패키지는 같은 버전 번호를 사용합니다.

## [0.3.0] - 2026-12-29

- **Core (`@blueheartsworkshop/teeth-graph`)**: `packages/core/src/spec/yaml.ts`에 내장 무의존성 YAML 파서(`parseTeethChartYaml`)를 추가하고, `validateTeethChartSpec` 및 `createTeethChartFromSpec`이 원시 YAML 문자열을 직접 받도록 확장했습니다.
- **어댑터 (`react`, `vue`, `svelte`, `wc`)**: `AnatomicalTeethGraph`, `TeethGraph`(React, Vue, Svelte), `<teeth-graph>` 웹 컴포넌트(속성 및 프로퍼티 `spec`)에 1-prop `spec?: string | TeethChartSpec` 지원을 추가하고 메모이제이션 및 명시적 prop/속성 오버라이드를 적용했습니다.
- **문서·사이트**: `docs/yaml-spec(.ko).md`, `docs/frameworks(.ko).md`, `README(.ko).md`, 홈페이지 예제를 외부 파서 설치 없는 YAML-first 사용법으로 전면 갱신했습니다.

## [0.2.0] - 2026-12-29

- **Core (`@blueheartsworkshop/teeth-graph`)**: declarative YAML/JSON dental chart spec (`packages/core/src/spec/`), `validateTeethChartSpec`, `createTeethChartFromSpec`, `serializeTeethChartSpec`, `TeethChartSpecError`, JSON Schema Draft 2020-12 (`packages/core/schema/teeth-chart-spec.schema.json`), and `./spec` export + root re-exports.
- **3D (`@blueheartsworkshop/teeth-graph-3d`)**: `dentition="mixed"`에서 계승 영구치가 `missing`이거나 부재해도 모든 유치를 일관되게 안쪽으로 이동하도록 수정(#1). 순수 3D 레이아웃 헬퍼(`layout.ts`)와 단위 테스트를 분리하고, 중첩 GLB 노드를 위한 `impacted` 오프셋의 부모 로컬 좌표계 변환, 과잉치의 유치 이동 오프셋 추적 및 `dentition` 변경 시 재빌드, 활성 렌더 메시 기준의 stale hover 정리를 추가.
- **문서·예제**: Storybook에 `MixedMissingSuccessors3D` 예제를 추가하고 영/한 3D·API·아키텍처·패키지 README 문서를 갱신.

## 0.1.3 - 2026-12-29

- **3D (`@blueheartsworkshop/teeth-graph-3d`)**: `dentition="mixed"`에서 계승 영구치가 `missing`이거나 부재해도 모든 유치를 일관되게 안쪽으로 이동하도록 수정(#1). 순수 3D 레이아웃 헬퍼(`layout.ts`)와 단위 테스트를 분리하고, 중첩 GLB 노드를 위한 `impacted` 오프셋의 부모 로컬 좌표계 변환, 과잉치의 유치 이동 오프셋 추적 및 `dentition` 변경 시 재빌드, 활성 렌더 메시 기준의 stale hover 정리를 추가.
- **문서·예제**: Storybook에 `MixedMissingSuccessors3D` 예제를 추가하고 영/한 3D·API·아키텍처·패키지 README 문서를 갱신.

## 0.1.2 - 2026-12-28

- **3D (`@blueheartsworkshop/teeth-graph-3d`)**: GLB 로드 완료 전 `dispose()` 호출 시 파싱된 geometry 및 단일/배열 material 즉시 해제, `resetCamera()` `disposed` 가드, `jawOpen` `Number.isFinite` 가드, 맵 `Object.hasOwn` 폴백, 과잉치 참조 `isFdiTooth` 검증 및 `ResizeObserver` 존재 가드 추가.
- **Core (`@blueheartsworkshop/teeth-graph`)**: `getThemeClassName()` 화이트리스트 검증, `resolveStatus()` 및 과잉치 `kind`/`status` `Object.hasOwn` 폴백(`healthy`/`conical`) 적용, `styles.css`의 `.tg-anatomical__supernumerary + .tg-anatomical__label` 형제 결합자 보정.
- **어댑터 (`react`, `vue`, `svelte`, `wc`)**: Vue·Svelte·Web Component에 `theme` 프리셋 지원(과잉치 스트립 포함) 통일, Svelte 인라인 스타일을 CSSOM `style:*` 디렉티브로 전환해 CSS 인젝션 차단, Web Component 포커스 복구 데이터 비교 및 setter `Array.isArray` 방어 추가, React 격자 글리프에 `aria-hidden="true"` 추가.
- **문서·스크립트**: 변경 이력 언어 링크를 절대 GitHub URL로 전환, `docs/theming*.md` 및 `docs/ACCESSIBILITY*.md` 동기화, `scripts/smoke-dist.mjs`에 `@blueheartsworkshop/teeth-graph-3d` 및 `/react` Node SSR 스모크 추가.

## 0.1.1 - 2026-12-28

- 6개 전체 패키지(`core`, `react`, `vue`, `svelte`, `wc`, `3d`), 문서 사이트 및 Storybook에 대한 레드팀·EGM 검증을 완료했습니다(수정 필요 결함 0건).

## 0.1.0

최초 릴리스.

- `@blueheartsworkshop/teeth-graph`: 영구치 32개와 유치 20개의 ISO 3950(FDI)·ADA Universal 변환, 연속 치아 그룹화, 범위
  서식, 그리드 배치, 2D 해부학적 오돈토그램 레이아웃(`buildAnatomicalChart`, `arch`/`linear`), 5종 빌트인 테마 프리셋
  (`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`), 치아 임상 상태 컬러(`ToothStatus`: `caries`,
  `filled`, `crown`, `implant`, `root-canal`, `missing`, `impacted`, `pontic`, `retained-root`), HiDPI Canvas 렌더링.
- `@blueheartsworkshop/teeth-graph-react`, `-vue`, `-svelte`, `-wc`: SVG·Canvas·Universal 텍스트 차트와 선택적인
  포인터·키보드 선택, React `AnatomicalTeethGraph` 컴포넌트.
- `@blueheartsworkshop/teeth-graph-3d`: 클린룸 MIT 절차적 52개 치아·상하악 잇몸·턱 개폐 피벗 GLB(`dental-arch.glb`)와
  Three.js 인터랙티브 3D 뷰어(`createTeethGraph3D` 및 React `TeethGraph3D`) — FDI 선택·상태·턱 개폐·테마 실시간 동기화.
- CSS 사용자 정의 속성을 통한 라이트·다크 및 5종 빌트인 테마.
- 혼합치열(`dentition="mixed"`): `buildAnatomicalChart`(`arch`/`linear`), React `AnatomicalTeethGraph`, 3D 뷰어에서
  영구치 32개와 유치 20개를 함께 표시. 그리드 차트에는 `dentition` 옵션이 없다.
- 과잉치(`supernumerary`에 전달하는 `SupernumeraryTooth[]`): FDI 코드가 아닌 별도 `id`로 식별하며 `conical`,
  `tuberculate`, `supplemental`, `odontoma` 형태와 `between`·`near`·`side` 배치를 지원.
  - Core: `buildAnatomicalChart` 셀과 접근성 요약(`describeTeethGraph`, `formatSupernumerarySummary`).
  - React·Vue·Svelte·Web Component 그리드 차트: 차트 뒤의 레이블 배지 목록(배치 필드는 사용하지 않음). React·Svelte는
    `onSupernumeraryClick`, Vue는 `@supernumerary-click`, Web Component는 `interactive` 속성과 `supernumerary-click`
    이벤트로 배지가 버튼이 된다.
  - React `AnatomicalTeethGraph`: 형태별 SVG 외곽선을 지정 위치에 표시.
  - 3D: 형태별 절차적 메시와 `onSupernumeraryClick`·`onSupernumeraryHover` 콜백.
- 확장 임상 상태 `impacted`, `pontic`, `retained-root`와 대응하는 `TOOTH_STATUS_COLORS` 항목 및 `--tg-status-*` CSS
  사용자 정의 속성. 3D에서 `impacted`는 치아를 잇몸 쪽으로 이동하고 `retained-root`는 높이를 줄인다.
