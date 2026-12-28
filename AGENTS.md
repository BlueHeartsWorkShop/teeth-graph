# Teeth Graph 기여 가이드

## 워크스페이스

- `packages/core`는 `@blueheartsworkshop/teeth-graph`로 배포합니다. 치아 번호 변환, 차트 모델, Canvas 렌더러, 공통 CSS를 제공합니다.
- `packages/react`, `packages/vue`, `packages/svelte`, `packages/wc`는 각각 `-react`, `-vue`, `-svelte`, `-wc` 패키지입니다. 네 어댑터 모두 격자 차트를 제공하고 React는 해부학적 SVG 차트도 제공합니다.
- `packages/3d`는 `-3d` 패키지입니다. Three.js 뷰어, `/react` 래퍼, 치열궁 GLB를 제공합니다.
- 비공개 앱 6개는 `apps/demo`(React 2D·3D), `apps/demo-vue`, `apps/demo-svelte`, `apps/demo-wc`, `apps/site`(문서·테마 빌더), `apps/storybook`(스토리·MDX 가이드)입니다.

## 개발과 검증

- 루트에서 Node.js 22 이상과 `package.json`에 고정된 pnpm을 사용합니다. 의존성은 `pnpm install --frozen-lockfile`로 설치합니다.
- 로컬 검증은 `pnpm build`로 6개 패키지를 빌드한 뒤 `pnpm test`를 실행하는 순서를 따릅니다. Vitest는 소스를 직접 읽으며, 배포 산출물을 검증하는 `node scripts/smoke-dist.mjs`와 `pnpm check:packages`에는 빌드가 필수입니다.
- `pnpm test:unit`, `pnpm test:browser`, `pnpm test:coverage`로 검증 범위를 지정할 수 있습니다. 브라우저 테스트는 Playwright Chromium이 필요합니다. 전체 워크스페이스 타입 검사는 `pnpm typecheck`를 사용합니다.
- `pnpm lint`로 Biome 검사, `pnpm format`으로 자동 수정을 실행합니다. 파일 범위를 제한하려면 `pnpm exec biome check --write <files>`를 사용합니다. 두 칸 들여쓰기, 120자 줄 너비, 큰따옴표, trailing comma, 세미콜론 및 import 정렬은 [biome.json](./biome.json)을 따릅니다. Vue와 Svelte 파일은 직접 검토합니다.
- `pnpm dev`, `pnpm dev:demo-vue`, `pnpm dev:demo-svelte`, `pnpm dev:demo-wc`로 데모를 실행합니다. 사이트는 `pnpm dev:site` / `pnpm build:site`, Storybook은 `pnpm storybook` / `pnpm build-storybook`를 사용합니다.

## 문서와 예제

- 공개 API, 동작 또는 테마를 바꾸면 영향을 받는 영어 기본 파일과 한국어 `.ko.md` 파일을 같은 변경에서 갱신합니다. README, `docs/`, 릴리스의 CHANGELOG 쌍에서 예제와 기본값을 맞춥니다.
- Storybook의 스토리, 수동 `argTypes`, MDX 가이드 및 한·영 텍스트를 실제 API에 맞춥니다. 사이트 문서를 추가할 때 `apps/site/src/docs.ts`의 슬러그, `i18n.ts`의 양쪽 제목, 루트 README 두 개의 문서 색인 및 `apps/site/public/llms.txt`의 URL을 함께 갱신합니다.
- 기능·릴리스 변경 시 관련 사이트 예제와 메타데이터, Storybook, 데모를 확인합니다. 사이트와 Storybook 빌드를 검증합니다. GitHub Pages는 사이트 루트 아래에 `storybook/`과 네 데모를 배치합니다. [Storybook 가이드](./docs/storybook.ko.md) · [Pages 워크플로](./.github/workflows/pages.yml)

## 릴리스

- 6개 패키지를 같은 버전으로 올리고 두 CHANGELOG에 해당 버전의 제목을 추가합니다. `pnpm check:release`와 빌드 후 `pnpm check:packages`를 실행하고, `main` 병합 후 CI가 통과한 커밋에 `v<version>` 태그를 푸시합니다.
- `release.yml`은 `v*` 태그에서 GitHub Actions OIDC로 npm에 provenance를 포함해 게시합니다. 각 npm 패키지의 Trusted Publisher는 `BlueHeartsWorkShop/teeth-graph`의 `release.yml`로 등록하고 환경 필드는 비워 둡니다. 워크플로에는 `id-token: write` 권한을 사용하며 저장된 npm 토큰은 필요 없습니다. [릴리스 가이드](./docs/releasing.ko.md)
