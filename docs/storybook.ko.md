[English](./storybook.md)

# Storybook

[라이브 Storybook](https://blueheartsworkshop.github.io/teeth-graph/storybook/)에서 대화형 치아 차트, 임상 예제, 테마 및 Core 유틸리티를 살펴볼 수 있습니다.

## 로컬 실행

저장소 루트에서 실행합니다.

```sh
pnpm install --frozen-lockfile
pnpm storybook          # http://localhost:6006
pnpm build-storybook    # apps/storybook/storybook-static/
```

Storybook은 React와 Vite를 사용하며, `teeth-graph-source` 조건으로 워크스페이스 패키지 소스를 불러옵니다. **Canvas**에서 차트를 조작하고, 인자를 제공하는 스토리에서는 **Controls**에서 값을 바꿀 수 있습니다.

툴바의 지구본 아이콘에서 **English (EN)** 또는 **한국어 (KO)**를 선택합니다. 기본값은 영어입니다. 토글은 언어 전환을 지원하는 스토리의 레이블과 설명에 적용됩니다. MDX 가이드는 두 언어를 함께 표시합니다. **Color scheme**에서는 System, Light, Dark를 선택할 수 있습니다.

## 스토리 구성

스토리 파일은 `apps/storybook/src/`에 있습니다. 첫 번째 열은 사이드바의 그룹 이름입니다.

| 사이드바 그룹                              | 스토리 파일                         | 확인할 수 있는 기능                                                                |
| ------------------------------------------ | ----------------------------------- | ---------------------------------------------------------------------------------- |
| Components/TeethGraph                      | `TeethGraph.stories.tsx`            | FDI SVG, HiDPI Canvas, Universal 표기, 결손치, 대화형 선택 및 표기 고정 래퍼       |
| Components/AnatomicalTeethGraph            | `AnatomicalTeethGraph.stories.tsx`  | 치열궁·일자형 레이아웃, 유치·혼합 치열, 과잉치 및 임상 상태 범례                   |
| Components/TeethGraph3D                    | `TeethGraph3D.stories.tsx`          | 대화형 3D 치열궁, 영상 판독용 다크 테마, 혼합 치열, 임상 상태 및 2D·3D 선택 동기화 |
| Clinical/Playground                        | `Playground.stories.tsx`            | Charting Workbench에서 차트를 편집하고 치아 범위 요약 확인                         |
| Clinical/Showcases                         | `Showcases.stories.tsx`             | 수복·임플란트 계획, 소아 혼합 치열, 과잉치 교정 증례, 영상 판독 및 인쇄용 차트     |
| Clinical/Supernumerary and Mixed Dentition | `SupernumeraryAndMixed.stories.tsx` | 치열궁·일자형 배치 비교 및 과잉치의 위치와 클릭 결과 확인                          |
| Design System/Theming                      | `Theming.stories.tsx`               | 테마 프리셋 및 라이트·다크 모드 비교, CSS 토큰 재정의, 임상 상태 팔레트 확인       |
| Core/Utilities                             | `Utilities.stories.tsx`             | FDI·Universal 변환, 연속 치아 묶기, 범위 표기 및 접근성 요약 생성                  |

## MDX 가이드

`apps/storybook/src/Introduction.mdx`는 설치 방법, 패키지 구성 및 스토리 링크를 안내합니다. 나머지 MDX 파일은 `apps/storybook/src/guides/`에 있습니다.

| 사이드바 가이드                   | MDX 파일                    | 주요 내용                                                |
| --------------------------------- | --------------------------- | -------------------------------------------------------- |
| Clinical Charting                 | `ClinicalCharting.mdx`      | 치아 번호, 치열 모드, 상태 우선순위 및 과잉치            |
| Theming & CSS Tokens              | `ThemingAndTokens.mdx`      | 프리셋, `--tg-*` 토큰, 다크 모드 및 명암 대비            |
| Framework Integration             | `FrameworkIntegration.mdx`  | Core, React, Vue, Svelte, Web Component 및 3D 연동 예제  |
| Accessibility                     | `Accessibility.mdx`         | 키보드 탐색, 접근 가능한 이름과 요약 및 고대비 검증      |
| Supernumerary and Mixed Dentition | `SupernumeraryAndMixed.mdx` | 어댑터와 3D 컨트롤러에서 공유하는 데이터 및 배치 예제    |
| 3D Viewer                         | `ThreeDViewer.mdx`          | WebGL 설정, 턱과 카메라 제어, 상태 동기화 및 리소스 정리 |

API나 예제가 바뀌면 관련 스토리와 명시적으로 정의한 `argTypes`, MDX 가이드, 사이트 문서를 함께 갱신합니다. `pnpm build-storybook`으로 정적 빌드를 검증합니다.

[임상 차팅](./clinical-charting.ko.md), [테마](./theming.ko.md), [3D 뷰어 가이드](./3d.ko.md)도 참고할 수 있습니다.
