# 변경 이력

[English](./CHANGELOG.md)

여섯 패키지는 같은 버전 번호를 사용합니다.

## 0.1.0

최초 릴리스.

- `@blueheartsworkshop/teeth-graph`: 영구치 32개와 유치 20개의 ISO 3950(FDI)·ADA Universal 변환, 연속 치아 그룹화, 범위
  서식, 그리드 배치, 2D 해부학적 오돈토그램 레이아웃(`buildAnatomicalChart`, `arch`/`linear`), 5종 빌트인 테마 프리셋
  (`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`), 치아 임상 상태 컬러(`ToothStatus`: `caries`,
  `filled`, `crown`, `implant`, `root-canal`, `missing`), HiDPI Canvas 렌더링.
- `@blueheartsworkshop/teeth-graph-react`, `-vue`, `-svelte`, `-wc`: SVG·Canvas·Universal 텍스트 차트와 선택적인
  포인터·키보드 선택, React `AnatomicalTeethGraph` 컴포넌트.
- `@blueheartsworkshop/teeth-graph-3d`: 클린룸 MIT 절차적 52개 치아·상하악 잇몸·턱 개폐 피벗 GLB(`dental-arch.glb`)와
  Three.js 인터랙티브 3D 뷰어(`createTeethGraph3D` 및 React `TeethGraph3D`) — FDI 선택·상태·턱 개폐·테마 실시간 동기화.
- CSS 사용자 정의 속성을 통한 라이트·다크 및 5종 빌트인 테마.
