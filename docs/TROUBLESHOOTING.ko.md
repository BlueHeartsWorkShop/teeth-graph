[English](./TROUBLESHOOTING.md)

# 장애 대응

증상을 재현한 브라우저, 운영체제, 패키지 버전과 첫 번째 콘솔 오류를 기록합니다. 3D 장애는 WebGL 초기화, GLB 전송, 모델 해석 순서로 확인합니다.

## 1. WebGL과 수명 주기

| 증상                                                                   | 원인                                                                   | 확인                                                                                                                    | 조치                                                                                                                                                                                     |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3D 영역이 비어 있고 초기화에서 예외가 발생합니다                       | WebGL 2를 사용할 수 없거나 브라우저 정책 또는 GPU 초기화 실패          | 새 Canvas에서 `document.createElement("canvas").getContext("webgl2")`를 실행하고 Chromium의 `chrome://gpu`를 확인합니다 | GPU를 지원하는 브라우저에서 실행합니다. 직접 통합은 `createTeethGraph3D`의 예외를 잡아 2D 뷰를 표시합니다. `onError`는 GLB 로드 오류 콜백입니다.                                         |
| 정상 동작하던 뷰가 갑자기 검게 변합니다                                | WebGL 컨텍스트 손실 또는 GPU 리소스 부족                               | 렌더러 Canvas의 `webglcontextlost` 이벤트와 콘솔을 확인합니다                                                           | 입력이 계속 동작하도록 2D 뷰로 전환합니다. 다시 시도하려면 기존 뷰를 해제하고 다시 마운트한 뒤 `onLoad`와 렌더링을 확인합니다.                                                           |
| 헤드리스 CI Chromium에서만 WebGL이 실패합니다                          | 가상 GPU 없음, 소프트웨어 렌더링 비활성화 또는 다른 Chromium 실행 옵션 | 같은 실행 파일로 WebGL 2를 확인합니다. `vitest.config.ts`의 Chromium 설정과 `CHROMIUM` 변수를 확인합니다                | 테스트용 Chromium이 SwiftShader를 지원하면 Playwright `launchOptions.args`로 `--use-angle=swiftshader --enable-unsafe-swiftshader`를 전달합니다. 이 플래그는 프로젝트 기본값이 아닙니다. |
| 뷰를 열고 닫기를 반복하면 GPU 메모리, Canvas, 프레임 작업이 누적됩니다 | 컨트롤러 정리 누락 또는 이중 마운트                                    | 닫은 뒤 DOM에서 Canvas가 제거되고 Performance 기록에서 프레임 작업이 멈추는지 확인합니다                                | 직접 통합은 모든 언마운트·교체 경로에서 `controller.dispose()`를 호출합니다. React `TeethGraph3D`는 effect 정리에서 호출합니다. 상태 변경은 `controller.setState()`로 적용합니다.        |

모델 로드 전과 로드 후 모두 뷰를 닫고 3D 화면을 다시 열어 반복 마운트를 검증합니다. `dispose()`는 여러 번 호출해도 안전합니다. 이미 시작된 GLTFLoader 요청은 취소되지 않으며, dispose 이후의 로더 콜백은 장면을 갱신하지 않습니다. [3D 컨트롤러](../packages/3d/src/index.ts) · [React 래퍼](../packages/3d/src/react.tsx)

<a id="2-glb-전송-및-호스팅"></a>

## 2. GLB 전송 및 호스팅

| 증상                                                            | 원인                                               | 확인                                                                                          | 조치                                                                                                                                                                                                           |
| --------------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GLB 404 또는 HTML 파싱 오류                                     | 에셋이 빌드 출력에 없거나 SPA 폴백이 HTML을 반환함 | DevTools Network에서 최종 URL, 상태, 응답 본문을 확인합니다. GLB의 첫 4바이트는 `glTF`입니다. | 에셋을 빌드 출력에 포함하고 실제 URL을 `modelUrl`에 전달합니다.                                                                                                                                                |
| 교차 출처 GLB 요청이 CORS로 차단됩니다                          | 에셋 호스트가 앱 출처를 허용하지 않음              | 앱 Origin과 최종 응답의 `Access-Control-Allow-Origin`을 비교합니다                            | 같은 출처에 호스팅하거나 에셋 호스트가 앱 출처를 허용하도록 설정합니다.                                                                                                                                        |
| 콘솔에 `connect-src` CSP 위반이 나타납니다                      | CSP가 모델 출처를 차단함                           | 페이지 CSP 헤더와 리다이렉트 후 최종 출처를 확인합니다                                        | `connect-src`에 실제 모델 출처를 허용합니다. `connect-src`가 없으면 `default-src`가 적용됩니다. [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src) |
| `onLoad`는 호출되지만 치아 선택이나 턱 회전이 동작하지 않습니다 | 노드 이름, 메시 이름 또는 하악 피벗 계약이 깨짐    | GLB 노드와 부모를 [아키텍처](ARCHITECTURE.ko.md#4-3d-치열과-pbr-파이프라인)와 비교합니다      | FDI 이름, UV, 부모, 피벗을 복원한 뒤 아래 GLB 감사를 실행합니다.                                                                                                                                               |

기본적으로 `getDefaultDentalArchModelUrl()`은 `new URL("../assets/dental-arch.glb", import.meta.url)`로 URL을 계산합니다. 빌드 도구에서 에셋 처리를 명시하려면 해당 도구에 맞는 방법을 사용합니다.

| 환경      | 할 일                                                                                                                                                                                                                                                                                              |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vite      | `import modelUrl from "@blueheartsworkshop/teeth-graph-3d/dental-arch.glb?url"`. [Vite 에셋 가이드](https://vite.dev/guide/assets.html) · [데모](../apps/demo/src/App.tsx)                                                                                                                         |
| Next.js   | 번들 GLB를 `public/models/dental-arch.glb`에 복사하고 `modelUrl="/models/dental-arch.glb"`를 전달합니다. 하위 경로 배포라면 base path를 포함합니다. [Next.js public 폴더](https://nextjs.org/docs/app/api-reference/file-conventions/public-folder)                                                |
| Webpack 5 | `module.rules`에 `{ test: /\.glb$/i, type: "asset/resource" }`를 추가하고 `@blueheartsworkshop/teeth-graph-3d/dental-arch.glb`를 import합니다. TypeScript에서 필요하면 `*.glb` 모듈의 기본 export를 `string`으로 선언합니다. [Webpack Asset Modules](https://webpack.js.org/guides/asset-modules/) |

## 3. SSR과 브라우저 API

| 증상                                                       | 원인                                                                     | 확인                                                             | 조치                                                                                                                          |
| ---------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 서버에서 `window` / `document` 오류 또는 WebGL 초기화 실패 | SSR 중 DOM 렌더러 호출                                                   | 스택에서 최상위 모듈 코드와 렌더 함수의 컨트롤러 호출을 찾습니다 | 순수 코어 유틸리티와 2D SVG는 SSR에 안전합니다. 3D 초기화는 실제 컨테이너가 있는 클라이언트 마운트로 옮깁니다.                |
| `ResizeObserver is not defined`                            | 3D가 observer를 직접 생성하거나 호스트 코드가 브라우저 API를 일찍 사용함 | 마운트 시점에 `typeof ResizeObserver`를 확인합니다               | 지원 브라우저에서 실행하거나 초기화 전에 observer를 제공합니다. 2D `observeFdiCanvas`는 초기 그리기와 창 resize로 대체합니다. |
| Canvas 2D가 비어 있습니다                                  | Canvas가 아직 마운트되지 않았거나 2D 컨텍스트를 사용할 수 없음           | 실제 Canvas와 `getContext("2d")`를 확인합니다                    | 마운트 후 그립니다. Canvas를 사용할 수 없으면 SVG나 텍스트를 사용합니다.                                                      |
| `customElements` 오류 또는 미등록 태그                     | 서버에서 등록을 시도했거나 브라우저에서 등록을 건너뜀                    | 브라우저에서 `customElements.get("teeth-graph")`를 확인합니다    | 클라이언트에서 `defineTeethGraph()`를 호출합니다. 레지스트리 누락과 중복 등록을 검사합니다.                                   |

- **Next.js App Router.** `"use client"` 래퍼 안에서 `dynamic(() => import("@blueheartsworkshop/teeth-graph-3d/react").then(m => m.TeethGraph3D), { ssr: false })`로 불러옵니다. 직접 DOM API 호출은 effect 안에 둡니다. [Next.js 지연 로딩](https://nextjs.org/docs/app/guides/lazy-loading)
- **Nuxt 3.** 3D DOM 호스트를 `<ClientOnly>` 또는 `.client.vue` 파일에 두고 `onMounted`에서 import·초기화합니다. Web Component는 `.client.ts` 플러그인에서 등록합니다. [Nuxt ClientOnly](https://nuxt.com/docs/3.x/api/components/client-only)
- **SvelteKit.** `onMount` 안에서 3D를 동적으로 import합니다. 마운트 훅 밖의 브라우저 전용 분기에는 `$app/environment`의 `browser`를 사용합니다. 비동기 import가 끝나기 전에 언마운트되었으면 초기화를 건너뛰고, 정리 함수는 마운트 훅에서 동기적으로 반환합니다. [SvelteKit 환경 플래그](https://svelte.dev/docs/kit/$app-environment)

## 4. 스타일과 Retina

| 증상                                                        | 원인                                                       | 확인                                                                          | 조치                                                                                                                                                                        |
| ----------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SVG가 기본 색을 사용하고 포커스·잇몸 스타일이 빠져 있습니다 | 공개 스타일 엔트리를 import하지 않음                       | DevTools에서 `.tg` 규칙과 계산된 `--tg-fg`를 확인합니다                       | 앱 진입점에서 2D 패키지의 `<패키지>/styles.css`를 import합니다. 예: `import "@blueheartsworkshop/teeth-graph-react/styles.css"`. Core 스타일 엔트리를 직접 사용해도 됩니다. |
| Retina에서 Canvas가 흐릿합니다                              | 백킹 스토어가 CSS 크기와 같거나 resize 후 다시 그리지 않음 | DPR 2에서 CSS 200×50이면 `canvas.width=400`, `canvas.height=100`이어야 합니다 | CSS로 표시 크기를 정하고 `observeFdiCanvas`를 사용합니다. `renderFdiCanvas`를 직접 호출하면 CSS 픽셀 크기와 필요 시 DPR을 전달하고 크기나 DPR이 바뀔 때 다시 그립니다.      |

<a id="5-blender-5x-헤드리스-glb-재생성"></a>

## 5. Blender 5.x로 헤드리스 GLB 재생성

1. 루트에서 `blender --version`으로 Blender 5.x를 확인합니다. 기준 에셋을 교체하려면 `pnpm --filter @blueheartsworkshop/teeth-graph-3d build:glb`를 실행합니다. 패키지 디렉터리에서 `blender --background --python scripts/generate-dental-arch.py -- assets/dental-arch.glb`를 실행하고 기존 파일을 덮어씁니다.
2. 후보만 생성하려면 아래처럼 다른 위치로 내보냅니다. 현재 크기 2,037,784바이트(약 1.94 MiB)와 비교합니다. 증가를 판단할 때 메시·속성 개수와 추가된 이미지를 확인합니다.

   ```sh
   artifact_dir=$(mktemp -d)
   blender --background --python-exit-code 1 \
     --python packages/3d/scripts/generate-dental-arch.py -- "$artifact_dir/dental-arch.glb"
   wc -c "$artifact_dir/dental-arch.glb" packages/3d/assets/dental-arch.glb
   ```

3. 아래 코드를 임시 `audit.py`로 저장하고 `blender --background --python-exit-code 1 --python "$artifact_dir/audit.py" -- "$artifact_dir/dental-arch.glb"`를 실행합니다. UV 이음매와 색 경계에서 분리된 정점은 검사용 복사본에서만 병합합니다.

   ```python
   import sys

   import bmesh
   import bpy

   bpy.ops.wm.read_factory_settings(use_empty=True)
   bpy.ops.import_scene.gltf(
       filepath=sys.argv[sys.argv.index("--") + 1], merge_vertices=True
   )
   objects = {obj.name: obj for obj in bpy.context.scene.objects}
   root = objects["dental_arch_root"]
   assert root.type == "EMPTY" and root.parent is None
   assert {obj.name for obj in root.children} == {"upper_jaw", "lower_jaw"}
   for jaw, quadrants in {"upper": (1, 2, 5, 6), "lower": (3, 4, 7, 8)}.items():
       parent = objects[f"{jaw}_jaw"]
       assert parent.type == "EMPTY"
       expected = {
           f"tooth_{quadrant * 10 + position}"
           for quadrant in quadrants
           for position in range(1, 9 if quadrant < 5 else 6)
       }
       assert {obj.name for obj in parent.children} == expected | {f"gingiva_{jaw}"}

   meshes = [obj for obj in objects.values() if obj.type == "MESH"]
   assert len(objects) == 57 and len(meshes) == 54
   for obj in meshes:
       assert obj.data.uv_layers and obj.data.color_attributes, obj.name
       mesh = bmesh.new()
       mesh.from_mesh(obj.data)
       bmesh.ops.remove_doubles(mesh, verts=list(mesh.verts), dist=1e-6)
       assert mesh.edges and all(
           edge.is_manifold and edge.is_contiguous for edge in mesh.edges
       ), obj.name
       assert mesh.calc_volume(signed=True) > 0, obj.name
       mesh.free()
   print("PASS: 57 nodes, 54 closed outward-facing meshes")
   ```

4. 생성기의 `finish_mesh`가 `bmesh.ops.recalc_face_normals`를 호출하는지 확인합니다. Storybook이나 데모에서 뒷면 컬링을 켜고 상악 구개와 하악 설측 바닥을 확대합니다. 입을 벌리거나 회전할 때 바깥 면이 사라지면 생성 단계에서 면 방향을 수정하고 다시 감사합니다. 생성기 위치와 UV·피벗 계약은 [아키텍처](ARCHITECTURE.ko.md#4-3d-치열과-pbr-파이프라인)에 있습니다.

## 6. 테스트와 CI

| 증상                                                                | 원인                                                               | 확인                                                                               | 조치                                                                                                                                         |
| ------------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Playwright 실행 파일이 없거나 Linux 공유 라이브러리가 빠져 있습니다 | 현재 Playwright 버전의 Chromium 또는 OS 의존성이 설치되지 않음     | 오류의 실행 파일 경로와 `CHROMIUM` 값을 확인합니다                                 | 로컬에서 `pnpm exec playwright install chromium`을 실행합니다. Ubuntu CI는 `pnpm exec playwright install --with-deps chromium`을 실행합니다. |
| `listen EPERM` 또는 `EADDRINUSE`                                    | Vitest 브라우저 서버가 루프백에 바인딩하지 못하거나 포트가 사용 중 | 오류의 주소·포트와 루프백 권한을 확인합니다                                        | 루프백이 허용되고 포트가 비어 있는 환경에서 `pnpm test:browser`를 다시 실행합니다. `pnpm test:unit`은 따로 실행할 수 있습니다.               |
| CI가 Biome 진단에서 실패합니다                                      | 포맷, lint 또는 import 순서 위반                                   | `pnpm lint`(`biome check .`)로 재현합니다                                          | 해당 파일의 진단을 수정하고 다시 확인합니다.                                                                                                 |
| 브라우저 테스트가 모델을 기다리다 실패합니다                        | WebGL 또는 GLB 로드 실패                                           | `packages/3d/src/3d.browser.test.tsx`의 `onLoad` 대기와 브라우저 콘솔을 확인합니다 | 1·2절을 적용한 뒤 `pnpm test:browser`를 다시 실행합니다.                                                                                     |

CI와 같은 커버리지 검사를 `pnpm test:coverage`로 실행합니다. [CI 워크플로](../.github/workflows/ci.yml) · [Vitest 설정](../vitest.config.ts)

## 7. 비표준 치열

<a id="71-3d-과잉치-메시가-반복-생성되거나-갱신되지-않는다"></a>

### 7.1 3D 과잉치 메시가 반복 생성되거나 갱신되지 않습니다

| 증상                                                                  | 원인                                                             | 확인                                                    | 조치                                                               |
| --------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------ |
| 부모가 다시 렌더링될 때마다 메시가 해제·재생성됩니다                  | 인라인 배열이나 `filter` / `map` 결과를 `supernumerary`로 전달함 | 렌더링 사이 `===` 비교가 `false`인지 확인합니다         | 모듈 상수, `useState` 또는 `useMemo`로 참조를 유지합니다           |
| 호버 중이던 치아가 사라지고 `onSupernumeraryHover(null)`이 발생합니다 | 새 배열에 이전 치아 **객체**가 없음                              | 호버 콜백의 상태 갱신이 객체를 다시 만드는지 확인합니다 | 변경되지 않은 항목은 같은 객체를 재사용하고 배열 참조를 유지합니다 |
| 배열을 수정했지만 위치와 형태가 그대로입니다                          | 기존 배열을 `push`나 속성 할당으로 변경함                        | `setState`가 같은 참조를 받는지 확인합니다              | 변경된 항목에 새 객체를 사용한 새 배열을 전달합니다                |

```tsx
// 모듈 상수: 절대 바뀌지 않는 목록
const EXTRA: readonly SupernumeraryTooth[] = [{ id: "mesiodens", arch: "upper", between: [11, 21] }];

// 컴포넌트 내부 상태: 바뀌는 목록
const [extra, setExtra] = useState(EXTRA);
const select = (id: string) =>
  setExtra((list) => list.map((tooth) => (tooth.id === id ? { ...tooth, selected: !tooth.selected } : tooth)));

<TeethGraph3D supernumerary={extra} onSupernumeraryClick={(tooth) => select(tooth.id)} />;
```

`selected`, `missing`, `statuses`, `jawOpen`, `theme`만 바꾸면 과잉치 메시를 다시 만들지 않습니다. 컨트롤러에서는 `setState`에서 `supernumerary`를 생략하면 현재 목록을 유지하고, `undefined`를 명시하면 제거합니다.

### 7.2 과잉치가 지정한 치아 옆에 나타나지 않습니다

| 증상                                        | 원인                                                            | 조치                                                                          |
| ------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 2D에서 정중선에 나타납니다                  | `between` / `near`이 다른 악궁에 있거나 현재 `dentition`에 없음 | `arch`를 기준 코드와 맞추고 유치 기준이면 `primary` 또는 `mixed`를 사용합니다 |
| 2D와 3D 위치가 다릅니다                     | 3D는 치열과 무관하게 기준 치아를 찾고 2D는 현재 치열에서만 찾음 | 위처럼 `dentition`을 맞춥니다                                                 |
| 3D에서만 보이지 않습니다                    | 치아의 `status`가 `"missing"`이거나 GLB가 아직 로드되지 않음    | `status`와 `onLoad` 호출을 확인합니다                                         |
| 그리드 차트에 배치와 형태가 보이지 않습니다 | 그리드는 레이블 배지 목록만 표시함                              | `AnatomicalTeethGraph` 또는 3D 뷰를 사용합니다                                |

### 7.3 혼합치열에서 FDI 코드가 충돌합니까?

아닙니다. 십의 자리가 사분면이며 영구치는 1–4(11–48), 유치는 5–8(51–85)을 사용합니다. 범위가 겹치지 않으므로 `selected`, `missing`, `statuses`에 둘 다 넣을 수 있습니다. 범위의 모든 정수가 유효한 것은 아닙니다. 영구치 위치는 1–8, 유치는 1–5입니다. 외부 입력은 `isFdiTooth`로 확인합니다.

화면 위치는 별개입니다. 그리드 차트에서 11과 51처럼 같은 위치의 코드는 한 셀을 공유합니다. 선택이 겹치면 유치 글리프가 남고 `missing`이 선택보다 우선합니다. 둘 다 표시하려면 `AnatomicalTeethGraph dentition="mixed"` 또는 3D를 사용합니다.

## 8. Storybook 문서와 테마

### 8.1 MDX 표가 `|` 문자 그대로 렌더링됩니다

| 증상                                             | 원인                                                                                                                         | 확인                                        | 조치                                                                                 |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------ |
| `Introduction.mdx`의 표가 일반 문단으로 변합니다 | MDX 3은 기본적으로 GFM을 포함하지 않고 [Storybook 설정](../apps/storybook/.storybook/main.ts)이 `remark-gfm`을 등록하지 않음 | `.mdx`에서 `\| --- \|` 파이프 표를 찾습니다 | HTML `<table>`, `<thead>`, `<tbody>`를 작성합니다. `.md` 문서에는 해당되지 않습니다. |

### 8.2 상태·과잉치 색 덮어쓰기가 적용되지 않습니다

라이브러리는 `.tg` 요소에 토큰을 직접 선언하므로 `:root`나 조상에 같은 이름의 값을 지정해도 적용되지 않습니다. 우선순위는 낮은 것부터 다음과 같습니다.

1. `.tg`의 기본 토큰
2. `.tg--theme-<id>`의 프리셋 토큰(프리셋에는 `--tg-status-*`가 없음)
3. 라이브러리 CSS 뒤에 로드한 `.tg` 규칙 또는 `.my-chart.tg`처럼 더 구체적인 규칙
4. 차트 요소의 인라인 `style`

```css
/* 라이브러리 styles.css 뒤에 로드 */
.my-chart.tg {
  --tg-status-pontic: #6d28d9;
  --tg-primary: #0f766e;
}
```

| 증상                                                 | 원인                                                                                            | 조치                                                                                           |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `--tg-primary`를 바꿔도 과잉치 외곽선이 그대로입니다 | `data-status` 규칙이 `.tg-anatomical__supernumerary` 외곽선보다 구체적임                        | 일치하는 `--tg-status-*`를 변경합니다. `healthy` 과잉치 외곽선에는 `--tg-primary`가 사용됩니다 |
| 상태 색 대신 선택 색이 표시됩니다                    | 뒤에 선언된 `data-selected` 규칙이 채우기와 외곽선을 덮음                                       | 선택을 해제하거나 `--tg-selected-*`를 조정합니다                                               |
| 결손치에 상태·선택 색이 없습니다                     | 마지막 `data-missing` 규칙이 투명 채우기와 `--tg-missing` 외곽선을 설정함                       | `--tg-missing`으로 결손색을 바꿉니다                                                           |
| Vue·Svelte·WC 배지에 차트 테마가 적용되지 않습니다   | 배지 컨테이너가 `.tg`나 테마 클래스가 없는 형제 요소이고 색·배경·글꼴에 인라인 `var()`를 사용함 | 차트와 `.tg__supernumerary`를 함께 선택해 같은 토큰을 설정합니다                               |
| 3D 상태 색이 CSS 덮어쓰기를 무시합니다               | 3D는 CSS 변수를 읽지 않음                                                                       | `theme`은 배경과 선택 색만 바꿉니다. 상태 색은 `TOOTH_STATUS_COLORS`로 고정됩니다              |

상태 규칙은 호버·포커스 규칙 뒤에 선언됩니다. 상태 채우기가 있으면 호버 배경이 보이지 않고, 상태 외곽선 색이 있으면 포커스 색 대신 그 외곽선 색이 유지됩니다. [styles.css](../packages/core/src/styles.css)
