# 장애 대응 절차

증상을 재현한 브라우저·OS·패키지 버전과 콘솔 첫 오류를 기록한다. 3D 장애는 WebGL 초기화, GLB 전송, 모델 해석 순으로 확인한다.

## 1. WebGL 및 수명 주기

| 증상                                                                 | 원인                                                                   | 확인                                                                                                                  | 조치                                                                                                                                                                                                      |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3D 영역이 비고 초기화에서 예외가 발생한다                            | WebGL 2 사용 불가, 브라우저 정책 또는 GPU 초기화 실패                  | 새 Canvas에서 `document.createElement("canvas").getContext("webgl2")`를 확인하고 Chromium의 `chrome://gpu`를 점검한다 | GPU가 지원되는 브라우저에서 다시 실행한다. 직접 통합은 `createTeethGraph3D` 호출을 예외 처리하고 초기화 실패 시 2D 뷰를 표시한다. `onError`는 GLB 로드 오류 콜백이다.                                     |
| 표시되던 뷰가 갑자기 검게 변한다                                     | WebGL 컨텍스트 로스트 또는 GPU 리소스 부족                             | 렌더러 Canvas의 `webglcontextlost` 이벤트와 콘솔을 확인한다                                                           | 2D 뷰로 전환해 입력을 유지한다. 재시도할 때 기존 뷰를 해제하고 다시 마운트한 뒤 `onLoad`와 렌더링을 확인한다.                                                                                             |
| CI 헤드리스 Chromium에서만 WebGL이 실패한다                          | 가상 GPU 부재, 소프트웨어 렌더링 비활성화 또는 Chromium 실행 옵션 차이 | 동일 실행 파일에서 WebGL 2를 확인한다. `vitest.config.ts`의 Chromium 설정과 `CHROMIUM` 환경 변수를 확인한다           | 테스트 전용 Chromium에서 SwiftShader를 지원하는 경우 `--use-angle=swiftshader --enable-unsafe-swiftshader`를 Playwright `launchOptions.args`로 지정한다. 해당 플래그는 프로젝트 기본값에 포함되지 않는다. |
| 화면을 반복해서 열고 닫으면 GPU 메모리·Canvas·프레임 작업이 누적된다 | 컨트롤러 정리 누락 또는 중복 마운트                                    | 닫은 뒤 DOM에서 Canvas가 제거되는지, Performance 기록의 프레임 작업이 끝나는지 확인한다                               | 직접 통합은 모든 언마운트·교체 경로에서 `controller.dispose()`를 호출한다. React `TeethGraph3D`는 effect cleanup에서 호출한다. 상태 변경은 `controller.setState()`로 적용한다.                            |

반복 마운트 검증은 모델 로드 전후에 각각 뷰를 닫고 3D 화면을 다시 여는 방식으로 수행한다. `dispose()`는 반복 호출에 안전하다. 이미 시작된 GLTFLoader 요청은 그 자체로 취소되지 않으며 dispose 이후 로더 콜백은 장면을 갱신하지 않는다. [3D 컨트롤러](../packages/3d/src/index.ts) · [React 래퍼](../packages/3d/src/react.tsx)

## 2. GLB 전송 및 호스팅

| 증상                                                             | 원인                                                   | 확인                                                                                       | 조치                                                                                                                                                                                                       |
| ---------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GLB 404 또는 HTML 파싱 오류                                      | 배포 산출물에 에셋이 없거나 SPA fallback이 HTML을 반환 | DevTools Network에서 최종 URL, 응답 상태·본문을 확인한다. GLB 앞 4바이트는 `glTF`다.       | 에셋을 배포 산출물에 포함하고 실제 URL을 `modelUrl`에 넘긴다.                                                                                                                                              |
| 교차 출처 GLB 요청이 CORS로 차단된다                             | 에셋 호스트가 앱 출처를 허용하지 않는다                | 앱의 Origin과 최종 응답의 `Access-Control-Allow-Origin`을 확인한다                         | 동일 출처에 호스팅하거나 에셋 호스트가 앱 출처를 허용하도록 구성한다.                                                                                                                                      |
| 콘솔에 `connect-src` CSP 위반이 표시된다                         | CSP가 모델 출처를 차단한다                             | 페이지의 CSP 응답 헤더와 리디렉션 최종 출처를 확인한다                                     | `connect-src`에 실제 모델 출처를 허용한다. `connect-src`가 없으면 `default-src`가 적용된다. [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src) |
| `onLoad`는 호출되지만 치아 선택 또는 하악 회전이 동작하지 않는다 | 노드 이름, 메시 이름 또는 하악 피벗 계약 위반          | GLB의 노드와 부모 관계를 [아키텍처](ARCHITECTURE.md#4-3d-치열과-pbr-파이프라인)와 대조한다 | FDI 이름, UV, 부모와 피벗을 복구하고 아래 GLB 검증을 수행한다.                                                                                                                                             |

기본 URL은 `getDefaultDentalArchModelUrl()`이 `new URL("../assets/dental-arch.glb", import.meta.url)`로 계산한다. 배포 도구에서 에셋 처리 방식을 명시하려면 다음 중 해당 방식을 적용한다.

| 환경      | 적용                                                                                                                                                                                                                                                                                                                   |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vite      | `import modelUrl from "@blueheartsworkshop/teeth-graph-3d/dental-arch.glb?url"`을 사용한다. [Vite 에셋 가이드](https://vite.dev/guide/assets.html) · [데모](../apps/demo/src/App.tsx)                                                                                                                                  |
| Next.js   | 번들 GLB를 앱의 `public/models/dental-arch.glb`에 복사하고 `modelUrl="/models/dental-arch.glb"`을 전달한다. 하위 경로 배포 시 실제 브라우저 URL의 접두 경로를 포함한다. [Next.js public 폴더](https://nextjs.org/docs/app/api-reference/file-conventions/public-folder)                                                |
| Webpack 5 | `module.rules`에 `{ test: /\.glb$/i, type: "asset/resource" }`를 추가한다. `@blueheartsworkshop/teeth-graph-3d/dental-arch.glb`를 import해 반환된 URL을 사용한다. TypeScript가 요구하는 경우 `*.glb` 모듈의 기본 export를 `string`으로 선언한다. [Webpack Asset Modules](https://webpack.js.org/guides/asset-modules/) |

## 3. SSR 및 브라우저 API

| 증상                                                     | 원인                                                                    | 확인                                                                  | 조치                                                                                                                                       |
| -------------------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 서버에서 `window`·`document` 오류 또는 WebGL 초기화 실패 | DOM 렌더러를 SSR 중에 호출                                              | 오류 스택에서 모듈의 최상위 코드와 렌더 함수의 컨트롤러 호출을 찾는다 | Pure core 유틸리티와 2D SVG는 SSR에 사용한다. 3D 초기화는 실제 컨테이너가 있는 클라이언트 마운트 이후로 이동한다.                          |
| `ResizeObserver is not defined`                          | 3D는 observer를 직접 생성하거나 호스트 코드가 브라우저 API를 먼저 호출  | 마운트 시점의 `typeof ResizeObserver`를 확인한다                      | 지원 브라우저에서 실행하거나 초기화 전 observer를 제공한다. 2D `observeFdiCanvas`는 observer가 없을 때 초기 그리기와 창 resize를 사용한다. |
| Canvas 2D가 비어 있다                                    | 브라우저 Canvas가 아직 마운트되지 않았거나 2D 컨텍스트를 사용할 수 없다 | 실제 Canvas 및 `getContext("2d")` 반환값을 확인한다                   | 마운트 후 그린다. Canvas가 없는 환경에서는 SVG 또는 텍스트를 사용한다.                                                                     |
| `customElements` 오류 또는 미등록 태그                   | 등록을 서버에서 시도했거나 브라우저에서 등록을 생략                     | 브라우저에서 `customElements.get("teeth-graph")`를 확인한다           | 클라이언트에서 `defineTeethGraph()`를 호출한다. 패키지 함수는 registry 부재와 중복 등록을 검사한다.                                        |

- **Next.js App Router**. `"use client"` 래퍼 안에서 `dynamic(() => import("@blueheartsworkshop/teeth-graph-3d/react").then(m => m.TeethGraph3D), { ssr: false })`로 로드한다. 직접 사용하는 DOM API는 effect 안에 둔다. [Next.js lazy loading](https://nextjs.org/docs/app/guides/lazy-loading)
- **Nuxt 3**. 3D DOM 호스트는 `<ClientOnly>` 또는 `.client.vue`에 두고 `onMounted`에서 import 및 초기화한다. Web Component 등록은 `.client.ts` 플러그인에서 실행한다. [Nuxt ClientOnly](https://nuxt.com/docs/3.x/api/components/client-only)
- **SvelteKit**. `onMount` 안에서 3D를 동적 import한다. 마운트 훅 밖의 브라우저 전용 분기는 `$app/environment`의 `browser`를 사용한다. 비동기 import가 완료되기 전에 언마운트되면 초기화를 건너뛴다. 마운트 훅에서 동기적으로 cleanup을 반환해 컨트롤러를 정리한다. [SvelteKit 환경 플래그](https://svelte.dev/docs/kit/$app-environment)

## 4. 스타일 및 Retina

| 증상                                                 | 원인                                                                             | 확인                                                                     | 조치                                                                                                                                                                                    |
| ---------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SVG가 기본 색으로 표시되고 포커스·잇몸 스타일이 없다 | 공개 스타일 엔트리 미포함                                                        | DevTools에서 `.tg` 규칙 및 `--tg-fg` 계산값을 확인한다                   | 사용하는 2D 패키지의 `<package>/styles.css`를 앱 진입점에서 import한다. 예시 `import "@blueheartsworkshop/teeth-graph-react/styles.css"`. Core의 스타일 엔트리를 직접 사용할 수도 있다. |
| Retina에서 Canvas가 흐리다                           | CSS 크기와 backing store의 픽셀 크기가 동일하거나 리사이즈 후 다시 그리지 않는다 | CSS 200×50, DPR 2라면 `canvas.width=400`, `canvas.height=100`이어야 한다 | CSS로 표시 크기를 지정하고 `observeFdiCanvas`를 사용한다. 직접 호출하는 경우 `renderFdiCanvas`에 CSS 픽셀 단위 크기와 필요 시 DPR을 전달한다. 치수와 DPR이 바뀌면 다시 그린다.          |

## 5. Blender 5.x 헤드리스 GLB 재생성

1. 루트에서 `blender --version`으로 Blender 5.x를 확인한다. 기준 에셋을 교체할 때 `pnpm --filter @blueheartsworkshop/teeth-graph-3d build:glb`를 실행한다. 이 스크립트는 패키지 디렉터리에서 `blender --background --python scripts/generate-dental-arch.py -- assets/dental-arch.glb`를 실행해 기존 파일을 덮어쓴다.
2. 후보만 생성하려면 아래처럼 별도 위치로 내보낸다. 파일 크기는 현재 2,037,784바이트(약 1.94 MiB)와 비교한다. 허용 여부를 검토할 때 메시·속성 수 또는 이미지 추가로 발생한 증가를 확인한다.

   ```sh
   artifact_dir=$(mktemp -d)
   blender --background --python-exit-code 1 \
     --python packages/3d/scripts/generate-dental-arch.py -- "$artifact_dir/dental-arch.glb"
   wc -c "$artifact_dir/dental-arch.glb" packages/3d/assets/dental-arch.glb
   ```

3. 아래 코드를 임시 `audit.py`로 저장하고 `blender --background --python-exit-code 1 --python "$artifact_dir/audit.py" -- "$artifact_dir/dental-arch.glb"`로 검사한다. UV 이음매와 색 경계에서 분리된 정점은 검사 사본에서만 합친다.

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

4. 생성기의 `finish_mesh`가 `bmesh.ops.recalc_face_normals`를 호출하는지 확인한다. Storybook이나 데모에서 뒷면 컬링 조건으로 상악 구개와 하악 설측 바닥을 확대한다. 입을 열거나 방향을 바꿨을 때 외부 면이 사라지면 생성 단계의 면 방향을 수정하고 다시 검사한다. 생성기 위치와 UV·피벗 계약은 [아키텍처](ARCHITECTURE.md#4-3d-치열과-pbr-파이프라인)에 있다.

## 6. 테스트 및 CI

| 증상                                                           | 원인                                                          | 확인                                                                             | 조치                                                                                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Playwright 실행 파일이 없거나 Linux 공유 라이브러리가 부족하다 | 현재 Playwright 버전의 Chromium 또는 OS 의존성 미설치         | 오류에 나온 executable 경로와 `CHROMIUM` 지정값을 확인한다                       | 로컬에서 `pnpm exec playwright install chromium`을 실행한다. Ubuntu CI는 `pnpm exec playwright install --with-deps chromium`을 실행한다. |
| `listen EPERM` 또는 `EADDRINUSE`                               | Vitest 브라우저 서버의 루프백 바인딩 권한 부족 또는 포트 점유 | 오류의 주소와 포트, 실행 환경의 루프백 권한을 확인한다                           | 루프백 사용이 허용된 환경과 사용 가능한 포트에서 `pnpm test:browser`를 다시 실행한다. `pnpm test:unit`은 별도로 실행할 수 있다.          |
| Biome 진단으로 CI가 실패한다                                   | 검사 대상에 포맷·lint·import 정렬 위반이 있다                 | `pnpm lint`로 재현한다. 실제 명령은 `biome check .`이다.                         | 변경 대상 파일에서 진단을 수정하고 다시 검사한다.                                                                                        |
| 브라우저 테스트가 모델 로드 대기에서 실패한다                  | WebGL 또는 GLB 로드가 실패했다                                | `packages/3d/src/3d.browser.test.tsx`의 `onLoad` 대기와 브라우저 콘솔을 확인한다 | 1절과 2절을 적용한 뒤 `pnpm test:browser`를 다시 실행한다.                                                                               |

CI와 동일한 커버리지 검증은 `pnpm test:coverage`로 실행한다. [CI 워크플로](../.github/workflows/ci.yml) · [Vitest 설정](../vitest.config.ts)
