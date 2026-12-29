[English](./yaml-spec.md)

# 선언형 YAML / JSON 스펙

**1. 컴포넌트 옆에 `src/chart.yaml` 저장 → 2. `<AnatomicalTeethGraph spec={chartYaml} />` (추가 의존성 없음).**

```tsx
import chartYaml from "./chart.yaml?raw";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";

export function Chart() {
  return <AnatomicalTeethGraph spec={chartYaml} />;
}
```

> **내장 무의존성 YAML 파서.** `@blueheartsworkshop/teeth-graph`는 외부 YAML 파서 설치 없이 YAML 문자열을 직접 파싱하고 검증합니다.

`@blueheartsworkshop/teeth-graph/spec`을 사용하면 치아 차트를 YAML 또는 JSON 문서로 선언하고, 런타임에 검증하고, 모든 프레임워크 어댑터가 바로 쓸 수 있도록 기본값을 채운 상태로 변환한 뒤, 다시 깨끗한 `version: 1` 스펙으로 직렬화할 수 있습니다.

## 내보내기 (Exports)

`@blueheartsworkshop/teeth-graph/spec` 서브패스에서 임포트합니다:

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

## YAML 예시

```yaml
# yaml-language-server: $schema=https://blueheartsworkshop.github.io/teeth-graph/schema/teeth-chart-spec.schema.json
version: 1
name: Initial consultation
dentition: permanent
notation: FDI
renderer: svg
theme: clinical
statuses:
  "16": caries
  "26": filled
  "36": crown
  "46": missing
supernumeraries:
  - id: mesiodens-1
    label: M1
    arch: upper
    between: [11, 21]
    side: palatal
    kind: conical
    status: impacted
notes:
  "16": Occlusal restoration planned
```

YAML에서 FDI 치아 코드 키(`"16"`, `"26"`)는 문자열 객체 키로 유지되도록 따옴표로 감싸세요.

## 로드 및 검증

원시 YAML 문자열을 `parseTeethChartYaml`, `validateTeethChartSpec`, `createTeethChartFromSpec`에 바로 전달하세요:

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

## 기본값 (`createTeethChartFromSpec`)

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

## 스펙으로 직렬화

```ts
import { serializeTeethChartSpec } from "@blueheartsworkshop/teeth-graph/spec";

const spec = serializeTeethChartSpec({
  dentition: "mixed",
  notation: "FDI",
  renderer: "svg",
  theme: "pediatric",
  statuses: { 55: "caries", 16: "healthy" },
  notes: undefined, // 검증 전에 제거됨
});
// spec.version === 1
```

`serializeTeethChartSpec`은 평범한 객체의 `undefined` 선택 스펙 필드를 제거하고 `validateTeethChartSpec`으로 검증한 뒤 항상 `version: 1`을 설정합니다.

## 스키마 레퍼런스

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
| `statuses`        | `Record<FdiToothCode, ToothStatus>`                                                   | FDI 치아 코드별 임상 상태 맵. |
| `supernumeraries` | `SupernumeraryTooth[]`                                                                | 선택적 과잉치 목록.           |
| `notes`           | `Record<FdiToothCode, string>`                                                        | FDI 치아 코드별 임상 메모 맵. |

### 유효한 `toothStatus` 값

`healthy`, `caries`, `filled`, `crown`, `implant`, `root-canal`, `missing`, `impacted`, `pontic`, `retained-root`.

### 유효한 FDI 치아 코드

- 영구치: `11`–`18`, `21`–`28`, `31`–`38`, `41`–`48`
- 유치: `51`–`55`, `61`–`65`, `71`–`75`, `81`–`85`

### `supernumeraryTooth` 필드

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

> **`between`과 `near`의 런타임 참고:** `validateTeethChartSpec`은 `typeof value === "number"`(유한 정수 FDI 코드, 예: `[11, 21]`, `11`)를 검사하는 반면, `teeth-chart-spec.schema.json`은 현재 `#/$defs/fdiToothCode`를 `"type": "string"`으로 선언하고 있습니다. `statuses`와 `notes`의 객체 키는 항상 문자열(`"16"`, `"26"`)입니다. 런타임에서는 `between`과 `near`에 숫자 FDI 코드를 전달하세요.

## 런타임 검증 항목

`validateTeethChartSpec`은 모든 오류를 `TeethChartSpecError.issues`에 모아 다음 항목을 거부합니다:

- 일반 객체가 아닌 루트 또는 중첩 값 (`invalid-type`, `invalid-statuses`, `invalid-notes`, `invalid-supernumerary`)
- 프로토타입 오염 키 (`__proto__`, `constructor`, `prototype`) (`prototype-pollution`)
- 최상위 또는 과잉치 내부의 알 수 없는 키 (`unknown-key`)
- 유효하지 않은 `version`, `name`, `dentition`, `notation`, `renderer`, `theme`
- 유효하지 않거나 비정규 FDI 치아 코드 및 비유한 숫자 (`invalid-tooth-code`, `non-finite-number`)
- 유효하지 않은 치아 상태 값 (`invalid-status`)
- 누락/빈 문자열 또는 중복된 과잉치 ID (`missing-required-field`, `invalid-id`, `duplicate-supernumerary-id`)

## IDE 자동완성

YAML 파일 첫 줄에 스키마 지시어를 추가하면 VS Code(YAML 확장) 등에서 자동완성과 검증을 받을 수 있습니다:

```yaml
# yaml-language-server: $schema=https://blueheartsworkshop.github.io/teeth-graph/schema/teeth-chart-spec.schema.json
```

`@blueheartsworkshop/teeth-graph`가 설치된 로컬 환경에서는 아래 경로를 사용하세요:

```yaml
# yaml-language-server: $schema=./node_modules/@blueheartsworkshop/teeth-graph/schema/teeth-chart-spec.schema.json
```

## 프레임워크 통합

React, Vue 3, Svelte 5, Web Components 통합 예제는 [프레임워크 통합](./frameworks.ko.md#yaml-스펙-통합)을 참조하세요.
