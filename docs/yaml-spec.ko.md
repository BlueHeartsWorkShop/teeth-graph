[English](./yaml-spec.md)

# YAML·JSON 치과 차트 스펙

## 예제 1. 컴포넌트에 YAML 문자열 바로 붙여넣기

Teeth Graph React 패키지를 사용하는 앱에서 아래 코드를 `Chart.tsx`에 붙여넣고 `<Chart />`를 렌더링합니다. YAML은 일반 문자열이므로 파서 설치나 번들러 설정이 필요 없습니다. 앱에서 스타일을 이미 불러왔다면 CSS import는 한 번만 두면 됩니다.

```tsx
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";

const chartYaml = `
statuses:
  "16": caries
  "26": filled
`;

export function Chart() {
  return <AnatomicalTeethGraph spec={chartYaml} />;
}
```

## 예제 2. 별도 YAML 파일 불러오기

Vite를 사용한다면 예제 1의 백틱 안에 있는 내용만 `Chart.tsx` 옆의 `chart.yaml`에 저장합니다. Vite의 `?raw`는 파일 내용을 문자열로 가져옵니다.

```tsx
import chartYaml from "./chart.yaml?raw";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";

export function Chart() {
  return <AnatomicalTeethGraph spec={chartYaml} />;
}
```

## 진료 상황별 레시피

아래 YAML은 예제 1의 문자열 내용이나 예제 2의 파일 내용으로 바로 사용할 수 있습니다. `statuses`와 `notes`의 키에는 FDI 치식을 쓰고, YAML에서는 `"16"`처럼 따옴표로 감쌉니다.

### 1. 초진 검진

16번은 우식(`caries`), 26번은 충전(`filled`), 36번은 크라운(`crown`), 46번은 결손(`missing`)으로 표시합니다. `notes`에는 16번의 우식 부위를 적었습니다. 메모는 차트 데이터에 보관되며, 화면에 보여 주려면 앱에서 별도로 표시해야 합니다.

```yaml
version: 1
dentition: permanent
theme: clinical
statuses:
  "16": caries
  "26": filled
  "36": crown
  "46": missing
notes:
  "16": "초진 검진에서 교합면 우식 확인"
```

### 2. 소아 혼합치열과 정중과잉치

`dentition: mixed`는 영구치와 유치를 함께 표시합니다. 영구치 16번은 충전, 유치 55번은 우식으로 기록합니다. 원추형 매복 정중과잉치는 11번과 21번 사이의 구개측에 배치합니다. 과잉치는 별도 `id`로 구별하며, `between`에는 숫자 FDI 코드를 사용합니다.

```yaml
version: 1
dentition: mixed
theme: pediatric
statuses:
  "16": filled
  "55": caries
supernumeraries:
  - id: mesiodens-1
    label: Md
    arch: upper
    between: [11, 21]
    side: palatal
    kind: conical
    status: impacted
```

### 3. 보철·임플란트·근관치료

14번과 16번에 크라운, 15번에 브리지 가공치, 36번에 임플란트, 46번에 근관치료 완료 상태를 기록합니다. 치아나 위치마다 표시 상태 하나를 지정하므로 임플란트 지지 크라운처럼 함께 기록할 내용은 `notes`에 적습니다.

```yaml
version: 1
dentition: permanent
theme: clinical
statuses:
  "14": crown
  "15": pontic
  "16": crown
  "36": implant
  "46": root-canal
notes:
  "36": "임플란트 지지 크라운 장착 상태"
  "46": "근관치료 완료"
```

### 4. EMR 또는 DB에 저장하고 다시 불러오기

앱에서 편집 중인 차트 상태를 `serializeTeethChartSpec`에 전달하면 `version: 1`이 포함된 객체를 얻습니다. 아래 예제에서는 JSON 문자열을 저장하고, 읽어 온 문자열을 `JSON.parse`에 전달한 뒤 `createTeethChartFromSpec`으로 검증하고 기본값을 채웁니다.

```ts
import { createTeethChartFromSpec, serializeTeethChartSpec } from "@blueheartsworkshop/teeth-graph/spec";

const state = createTeethChartFromSpec({
  dentition: "permanent",
  statuses: { 16: "caries", 46: "missing" },
  notes: { "16": "교합면 우식" },
});

const spec = serializeTeethChartSpec(state);
const savedJson = JSON.stringify(spec);

// 이 예제에서는 저장소에서 읽은 값 대신 같은 문자열을 사용합니다.
const restored = createTeethChartFromSpec(JSON.parse(savedJson));

console.log(restored.statuses[16], restored.notes["16"]);
```

YAML로 저장하려면 위 예제처럼 단순한 매핑, 목록, 스칼라 값을 출력하는 YAML 작성 도구로 같은 객체를 변환합니다. 읽어 온 YAML 문자열을 `createTeethChartFromSpec(yamlText)`에 바로 전달합니다. 내장 YAML 파서는 읽기를 지원합니다. `name`을 보존하려면 원본 스펙이나 EMR 레코드에 보관합니다. 정규화된 차트 상태에는 `name`과 `version`이 포함되지 않습니다. 앱에서 치아 선택을 별도의 `selected` prop으로 관리한다면 필요한 경우 따로 저장합니다.

## 개발자 레퍼런스

### 내보내기

`@blueheartsworkshop/teeth-graph/spec` 또는 루트 패키지에서 다음 항목을 가져올 수 있습니다.

```ts
import {
  createTeethChartFromSpec,
  parseTeethChartYaml,
  serializeTeethChartSpec,
  type SpecValidationIssue,
  type TeethChartSpec,
  TeethChartSpecError,
  type TeethChartState,
  validateTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph/spec";
```

| 내보내기                   | 시그니처                                                                       | 설명                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `parseTeethChartYaml`      | `(yaml: string) => TeethChartSpec`                                             | 내장 무의존성 파서로 YAML 문자열을 파싱·검증하고, 실패 시 `TeethChartSpecError`를 던집니다.        |
| `validateTeethChartSpec`   | `(input: unknown) => TeethChartSpec`                                           | YAML 문자열 또는 객체를 검증해 안전한 복사본을 반환하고, 실패 시 `TeethChartSpecError`를 던집니다. |
| `createTeethChartFromSpec` | `(spec: TeethChartSpec \| string \| unknown) => TeethChartState`               | 스펙을 파싱·검증하고 기본값(`permanent`, `FDI`, `svg`, `default`, `{}`, `[]`, `{}`)을 채웁니다.    |
| `serializeTeethChartSpec`  | `(state: Omit<TeethChartSpec, "version"> & { version?: 1 }) => TeethChartSpec` | `undefined` 선택 필드를 제거하고 검증한 뒤 `version: 1`이 포함된 객체를 반환합니다.                |
| `TeethChartSpecError`      | `class extends Error { readonly issues: readonly SpecValidationIssue[] }`      | 검증 실패 시 발견된 모든 문제를 `issues`에 담아 던지는 오류 클래스입니다.                          |
| `TeethChartSpec`           | `interface`                                                                    | 직렬화 가능한 차트 스펙 타입.                                                                      |
| `TeethChartState`          | `interface`                                                                    | 프레임워크 어댑터용으로 기본값이 채워진 정규화 차트 상태 타입.                                     |
| `SpecValidationIssue`      | `{ readonly path: string; readonly code: string; readonly message: string }`   | 개별 검증 오류 항목.                                                                               |

### 로드 및 검증

원시 YAML 문자열을 `parseTeethChartYaml`, `validateTeethChartSpec`, `createTeethChartFromSpec`에 바로 전달할 수 있습니다.

```ts
import { createTeethChartFromSpec, TeethChartSpecError } from "@blueheartsworkshop/teeth-graph/spec";

try {
  const state = createTeethChartFromSpec(yamlText);
  // state: { dentition, notation, renderer, theme, statuses, supernumeraries, notes }
  console.log(state.dentition, state.statuses);
} catch (error) {
  if (error instanceof TeethChartSpecError) {
    for (const issue of error.issues) {
      console.error(`${issue.path} [${issue.code}]: ${issue.message}`);
    }
  }
}
```

### 기본값 (`createTeethChartFromSpec`)

선택 필드가 생략되면 `createTeethChartFromSpec`이 아래 기본값을 채웁니다:

| 필드              | 기본값        |
| ----------------- | ------------- |
| `dentition`       | `"permanent"` |
| `notation`        | `"FDI"`       |
| `renderer`        | `"svg"`       |
| `theme`           | `"default"`   |
| `statuses`        | `{}`          |
| `supernumeraries` | `[]`          |
| `notes`           | `{}`          |

`TeethChartState`에는 `version`과 `name`이 포함되지 않습니다.

### 스키마 레퍼런스

JSON Schema(Draft 2020-12)는 패키지 내 `packages/core/schema/teeth-chart-spec.schema.json`에 포함되어 있으며 아래 주소에서도 호스팅됩니다:

```
https://blueheartsworkshop.github.io/teeth-graph/schema/teeth-chart-spec.schema.json
```

모든 최상위 필드는 선택 사항(`required` 없음)이며 `additionalProperties`는 `false`입니다.

| 키                | 타입 / 허용 값                                                                        | 설명                          |
| ----------------- | ------------------------------------------------------------------------------------- | ----------------------------- |
| `version`         | `1`                                                                                   | 선택적 스키마 버전 리터럴.    |
| `name`            | `string`                                                                              | 선택적 차트 이름/라벨.        |
| `dentition`       | `"permanent" \| "primary" \| "mixed"`                                                 | 치열 모드.                    |
| `notation`        | `"FDI" \| "UNIVERSAL"`                                                                | 표시할 치아 번호 체계.        |
| `renderer`        | `"svg" \| "canvas"`                                                                   | 선호 렌더러.                  |
| `theme`           | `"default" \| "clinical" \| "radiology" \| "pediatric" \| "high-contrast" \| "paper"` | 내장 차트 테마 프리셋.        |
| `statuses`        | `ToothStatusMap`                                                                      | FDI 치아 코드별 임상 상태 맵. |
| `supernumeraries` | `readonly SupernumeraryTooth[]`                                                       | 선택적 과잉치 목록.           |
| `notes`           | `Record<string, string>`                                                              | FDI 치아 코드별 임상 메모 맵. |

#### 유효한 `toothStatus` 값

`healthy`, `caries`, `filled`, `crown`, `implant`, `root-canal`, `missing`, `impacted`, `pontic`, `retained-root`.

#### 유효한 FDI 치아 코드

- 영구치: `11`–`18`, `21`–`28`, `31`–`38`, `41`–`48`
- 유치: `51`–`55`, `61`–`65`, `71`–`75`, `81`–`85`

#### `supernumeraryTooth` 필드

| 키         | 필수   | 타입 / 허용 값                                                           |
| ---------- | ------ | ------------------------------------------------------------------------ |
| `id`       | 예     | 빈 문자열이 아닌 `string` (`supernumeraries` 내에서 고유해야 함)         |
| `arch`     | 예     | `"upper" \| "lower"`                                                     |
| `label`    | 아니오 | `string`                                                                 |
| `between`  | 아니오 | FDI 치아 코드 2개 튜플(예: `[11, 21]`)                                   |
| `near`     | 아니오 | 단일 FDI 치아 코드(예: `11`)                                             |
| `side`     | 아니오 | `"center" \| "buccal" \| "palatal" \| "lingual" \| "mesial" \| "distal"` |
| `kind`     | 아니오 | `"conical" \| "tuberculate" \| "supplemental" \| "odontoma"`             |
| `status`   | 아니오 | 유효한 `toothStatus`                                                     |
| `selected` | 아니오 | `boolean`                                                                |

> **`between`과 `near`의 런타임 참고:** `validateTeethChartSpec`은 `typeof value === "number"`(유한 정수 FDI 코드, 예: `[11, 21]`, `11`)를 검사하는 반면, `teeth-chart-spec.schema.json`은 현재 `#/$defs/fdiToothCode`를 `"type": "string"`으로 선언하고 있습니다. `statuses`와 `notes`의 객체 키는 항상 문자열(`"16"`, `"26"`)입니다. 런타임에서는 `between`과 `near`에 숫자 FDI 코드를 전달합니다.

### 런타임 검증 항목

`TeethChartSpecError.issues`의 각 항목에는 `path`, `code`, `message`가 담깁니다. YAML 문법 오류는 파싱 단계에서 발생하며, 파싱이 끝나면 검증기가 발견한 필드 오류를 한꺼번에 반환합니다.

- YAML 구문과 들여쓰기, 스칼라, 중복 키, 빈 문서 (`invalid_syntax`, `invalid_indentation`, `invalid_scalar`, `duplicate_key`, `empty_document`)
- 루트, 상태 맵, 메모 맵 또는 과잉치 목록·항목의 타입 (`invalid-type`, `invalid-statuses`, `invalid-notes`, `invalid-supernumeraries`, `invalid-supernumerary`)
- 허용되지 않는 키와 최상위 또는 과잉치 객체의 알 수 없는 키 (`prototype-pollution`, `unknown-key`)
- 잘못된 최상위 설정 (`invalid-version`, `invalid-name`, `invalid-dentition`, `invalid-notation`, `invalid-renderer`, `invalid-theme`)
- 잘못된 FDI 코드, 상태 또는 메모 (`invalid-tooth-code`, `non-finite-number`, `invalid-status`, `invalid-note`)
- 과잉치 필수 필드 누락, 중복 ID 또는 잘못된 속성 (`missing-required-field`, `duplicate-supernumerary-id`, `invalid-id`, `invalid-arch`, `invalid-label`, `invalid-between`, `invalid-side`, `invalid-kind`, `invalid-selected`)

### IDE 자동완성

YAML 파일 첫 줄에 스키마 지시어를 추가하면 VS Code(YAML 확장) 등에서 자동완성과 검증을 받을 수 있습니다:

```yaml
# yaml-language-server: $schema=https://blueheartsworkshop.github.io/teeth-graph/schema/teeth-chart-spec.schema.json
```

`@blueheartsworkshop/teeth-graph`가 설치된 로컬 환경에서는 아래 경로를 사용합니다.

```yaml
# yaml-language-server: $schema=./node_modules/@blueheartsworkshop/teeth-graph/schema/teeth-chart-spec.schema.json
```

### 프레임워크 통합

컴포넌트가 지원하는 스펙 필드는 같은 항목의 prop을 직접 지정하면 그 값으로 바뀝니다. React, Vue 3, Svelte 5, Web Components 통합 예제는 [프레임워크 통합](./frameworks.ko.md#yaml-스펙-통합)에서 확인할 수 있습니다.
