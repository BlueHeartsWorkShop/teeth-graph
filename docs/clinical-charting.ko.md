[English](./clinical-charting.md)

# 임상 차팅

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

## 번호 체계

![FDI·Universal 치아 지도](./images/fdi-universal-map-ko.svg)

- **FDI(ISO 3950)**: 두 자리 숫자로, 사분면 다음에 정중선부터의 위치를 씁니다. 사분면 1–4는 영구치(환자 기준 상악 우측, 상악 좌측, 하악 좌측, 하악 우측), 5–8은 유치입니다.
- **Universal(ADA)**: 영구치 `1`–`32`, 유치 `A`–`T`이며 환자의 상악 우측에서 시작해 차트상 시계 방향으로 하악 우측까지 진행합니다.

|                  | 상악 우측 → 상악 좌측 | 하악 좌측 → 하악 우측 |
| ---------------- | --------------------- | --------------------- |
| 영구치 FDI       | 18…11, 21…28          | 38…31, 41…48          |
| 영구치 Universal | 1…16                  | 17…32                 |
| 유치 FDI         | 55…51, 61…65          | 75…71, 81…85          |
| 유치 Universal   | A…J                   | K…T                   |

`notation="UNIVERSAL"`은 레이블만 바꿉니다. `selected`, `missing`, `statuses`, 콜백은 FDI를 유지합니다. 외부의 Universal 입력은 먼저 변환합니다.

```ts
import { universalToFdi } from "@blueheartsworkshop/teeth-graph";

const selected = universalToFdi(["8", "9", "A"]); // [11, 21, 55]
```

## 치열

| `dentition`       | 치아               | Universal 레이블 |
| ----------------- | ------------------ | ---------------- |
| `permanent`(기본) | 32                 | 1–32             |
| `primary`         | 20                 | A–T              |
| `mixed`           | 52. 유치는 내측 행 | 둘 다            |

`dentition`은 `buildAnatomicalChart`, React `AnatomicalTeethGraph`, 3D 뷰어에 있습니다. 격자 차트에는 이 옵션이 없으며 같은 위치의 영구치와 유치가 한 칸을 공유합니다(FDI 표기의 유치 글리프는 `A`–`E`).

## 치아 상태

`ToothStatus`는 10개 값입니다. 기준 상태인 `healthy`와 임상 상태 9개로 구성됩니다.

| 상태            | 의미           | 2D 해부학     | 3D                                |
| --------------- | -------------- | ------------- | --------------------------------- |
| `healthy`       | 기본 표시 상태 | 치아 채우기   | 법랑질                            |
| `caries`        | 우식           | 빨강 채우기   | 빨강 착색                         |
| `filled`        | 충전           | 파랑 채우기   | 파랑 착색                         |
| `crown`         | 보철 크라운    | 호박색 채우기 | 호박색 착색                       |
| `implant`       | 임플란트       | 보라 채우기   | 보라 착색                         |
| `root-canal`    | 근관치료 완료  | 분홍 채우기   | 분홍 착색                         |
| `missing`       | 결손           | 점선 윤곽과 × | 법랑질. 숨기려면 `missing[]` 사용 |
| `impacted`      | 매복           | 점선 외곽선   | 착색 후 잇몸 쪽으로 이동          |
| `pontic`        | 가공치         | 굵은 외곽선   | 착색                              |
| `retained-root` | 잔존치근       | 갈색 채우기   | 착색, 높이 55%                    |

- 치아 하나에는 상태 하나를 지정합니다.
- `missing[]`이 `statuses`보다 우선합니다. 모든 렌더러가 따르는 `missing[]`을 권장합니다.
- `selected`는 상태와 독립적이며 2D·3D에서 선택 색이 상태 색을 덮습니다.
- 격자 차트는 `selected`와 `missing`을 사용해 치아를 표시합니다. 이 가이드의 YAML 상태를 표시하려면 해부학적 차트를 사용합니다.
- 여러 상태를 색으로 구분하므로 텍스트 목록도 제공합니다([접근성](./ACCESSIBILITY.ko.md)).

## 과잉치

과잉치는 FDI 코드 대신 자체 `id`를 가집니다.

```ts
const supernumerary = [
  { id: "mesiodens", label: "Md", arch: "upper", between: [11, 21], kind: "conical" },
  { id: "paramolar", arch: "upper", near: 16, side: "buccal", kind: "tuberculate" },
  { id: "distomolar", arch: "lower", near: 48, kind: "supplemental", status: "impacted" },
  { id: "odontoma-1", arch: "lower", near: 33, side: "lingual", kind: "odontoma" },
] as const;
```

| 종류            | 형태                      |
| --------------- | ------------------------- |
| `conical`(기본) | 원추형                    |
| `tuberculate`   | 여러 결절을 가진 형태     |
| `supplemental`  | 정상 치아와 비슷한 보충형 |
| `odontoma`      | 불규칙한 치아종           |

다음 필드로 과잉치의 위치를 지정합니다.

1. `between: [a, b]`는 같은 악궁 두 치아의 중점을 사용하며 `near`보다 우선합니다.
2. `near`는 같은 악궁의 기준 치아 하나를 사용합니다.
3. `side`: `center`, `buccal`(바깥), `palatal` / `lingual`(안쪽), `mesial` / `distal`.
4. `side`를 생략하면 `between` → 안쪽, 마지막 치아(위치 8, 유치는 5)의 `near` → `distal`, 그 밖의 `near` → 안쪽, 기준 없음 → `center`.

`selected`와 `status`는 각 객체의 필드이며 차트의 `selected`, `missing`, `statuses`는 적용되지 않습니다. 격자 차트는 레이블 배지 목록만 표시합니다. 렌더링 상세는 [아키텍처 7.2절](./ARCHITECTURE.ko.md#72-과잉치-데이터-모델과-렌더링)에 있습니다.

## 개발자 레퍼런스

YAML 필드, TypeScript 내보내기, 검증 오류 코드의 전체 목록은 [YAML·JSON 차트 스펙](./yaml-spec.ko.md#개발자-레퍼런스)에서 확인할 수 있습니다. 차트 모델과 번호 변환 함수의 시그니처는 [API 레퍼런스](./api.ko.md)에 있습니다.

### 해부학적 차트

```ts
import { buildAnatomicalChart } from "@blueheartsworkshop/teeth-graph";

const chart = buildAnatomicalChart({
  layout: "arch", // 또는 "linear"
  dentition: "mixed",
  notation: "FDI",
  selected: [11],
  missing: [18, 28],
  statuses: { 16: "caries", 26: "crown", 36: "root-canal" },
  supernumerary: [{ id: "mesiodens", arch: "upper", between: [11, 21] }],
});
```

| 레이아웃 | 시점                    | 크기(`viewBox`)               | 치아 형태   |
| -------- | ----------------------- | ----------------------------- | ----------- |
| `arch`   | 교합면, 곡선 치열궁 2개 | 640 × 460                     | 치관 윤곽   |
| `linear` | 정면 직선 행            | 640 × 240(혼합치열 640 × 320) | 치관과 치근 |

모델은 DOM이 필요 없습니다. `teeth[].crownPath`와 `detailPath`를 `translate(x y) rotate(rotation) scale(scaleX scaleY)`로 그립니다. React에서는 같은 옵션의 `<AnatomicalTeethGraph />`를 사용합니다.

환자의 오른쪽은 화면 왼쪽에 그려집니다.

### 요약과 범위

```ts
formatToothRange([12, 11, 21, 22]); // "#11-12,21-22"
formatToothRange([12, 11, 21, 22], "UNIVERSAL"); // "#7-8,9-10"
groupContiguousTeeth([11, 12, 13, 16], { minLength: 3 }); // [[13, 12, 11]]
```

`groupContiguousTeeth`는 각 구간을 환자의 오른쪽에서 왼쪽 순서로 정렬합니다.
