# 변경 이력

[English](./CHANGELOG.md)

여섯 패키지는 같은 버전 번호를 사용합니다.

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
