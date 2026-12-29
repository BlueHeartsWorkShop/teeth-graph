[English](./clinical-charting.md)

# 임상 차팅

치아의 식별, 배치, 주석 방법을 설명합니다. 정확한 시그니처는 [API 레퍼런스](./api.ko.md)를 참조합니다.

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

## 해부학적 차트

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

## 치아 상태

`ToothStatus`는 10개 값입니다. 기준 상태인 `healthy`와 임상 상태 9개로 구성됩니다.

| 상태            | 의미            | 2D 해부학     | 3D                                |
| --------------- | --------------- | ------------- | --------------------------------- |
| `healthy`       | 소견 없음(기본) | 치아 채우기   | 법랑질                            |
| `caries`        | 우식            | 빨강 채우기   | 빨강 착색                         |
| `filled`        | 수복            | 파랑 채우기   | 파랑 착색                         |
| `crown`         | 보철 크라운     | 호박색 채우기 | 호박색 착색                       |
| `implant`       | 임플란트        | 보라 채우기   | 보라 착색                         |
| `root-canal`    | 근관 치료       | 분홍 채우기   | 분홍 착색                         |
| `missing`       | 결손            | 점선 윤곽과 × | 법랑질. 숨기려면 `missing[]` 사용 |
| `impacted`      | 매복            | 점선 외곽선   | 착색 후 잇몸 쪽으로 이동          |
| `pontic`        | 가공치          | 굵은 외곽선   | 착색                              |
| `retained-root` | 잔존치근        | 갈색 채우기   | 착색, 높이 55%                    |

규칙:

- 치아 하나에는 상태 하나를 지정합니다.
- `missing[]`이 `statuses`보다 우선합니다. 모든 렌더러가 따르는 `missing[]`을 권장합니다.
- `selected`는 상태와 독립적이며 2D·3D에서 선택 색이 상태 색을 덮습니다.
- 격자 차트는 `selected`와 `missing`만 표시하고 상태는 표시하지 않습니다.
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

배치:

1. `between: [a, b]`는 같은 악궁 두 치아의 중점을 사용하며 `near`보다 우선합니다.
2. `near`는 같은 악궁의 기준 치아 하나를 사용합니다.
3. `side`: `center`, `buccal`(바깥), `palatal` / `lingual`(안쪽), `mesial` / `distal`.
4. `side`를 생략하면 `between` → 안쪽, 마지막 치아(위치 8, 유치는 5)의 `near` → `distal`, 그 밖의 `near` → 안쪽, 기준 없음 → `center`.

`selected`와 `status`는 각 객체의 필드이며 차트의 `selected`, `missing`, `statuses`는 적용되지 않습니다. 격자 차트는 레이블 배지 목록만 표시합니다. 렌더링 상세는 [아키텍처 7.2절](./ARCHITECTURE.ko.md#72-과잉치-데이터-모델과-렌더링)에 있습니다.

## 요약과 범위

```ts
formatToothRange([12, 11, 21, 22]); // "#11-12,21-22"
formatToothRange([12, 11, 21, 22], "UNIVERSAL"); // "#7-8,9-10"
groupContiguousTeeth([11, 12, 13, 16], { minLength: 3 }); // [[13, 12, 11]]
```

`groupContiguousTeeth`는 각 구간을 환자의 오른쪽에서 왼쪽 순서로 정렬합니다.

## YAML/JSON 치과 차트 사양 및 라운드-트립 직렬화

이 섹션은 `0.2.0`에 도입된 선언적 차트 사양과 직렬화 헬퍼를 다룹니다.

### 사양 파일 구조

선언적 차트 사양은 `packages/core/src/spec/`에 정의되어 있으며 `packages/core/schema/teeth-chart-spec.schema.json`에 있는 JSON Schema Draft 2020-12를 conforming하는 YAML 또는 JSON 객체로 구성됩니다. 최소 사양은 다음과 같습니다.

```yaml
notation: "FDI"
dentition: "permanent"
selected: [11, 21]
missing: [48]
statuses:
  16: "caries"
  26: "crown"
supernumerary:
  - id: "mesiodens"
    arch: "upper"
    between: [11, 21]
    kind: "conical"
```

### 핵심 함수

- **`validateTeethChartSpec(spec: unknown):` JSON 스키마에 맞게 검증하고, typed spec 객체를 반환하거나 `TeethChartSpecError`를 던집니다.**
- **`createTeethChartFromSpec(spec: ChartSpec):` 검증된 스펙으로부터 `AnatomicalChartModel`을 빌드하며, `notation`, `dentition`, `selected`, `missing`, `statuses`, `supernumerary`를 적용합니다.**
- **`serializeTeethChartSpec(model: AnatomicalChartModel):` 차트 모델을 평문 JS 객체로 변환하여 저장 또는 전송에 적합하게 합니다.**
- **`TeethChartSpecError`: 검증 실패 시 던져지는 에러. `path`, `message`, `validation` 프로퍼티를 통해 어떤 스키마 키워드가 실패했는지 설명합니다.**

### JSON Schema Draft 2020-12

스키마는 다음과 같은 유효 필드를 정의합니다: `notation`(`"FDI"` 또는 `"UNIVERSAL"`), `dentition`(`"permanent"`, `"primary"`, `"mixed"`), `selected`, `missing`, `statuses`(FDI→`ToothStatus` 부분 매핑), 그리고 `supernumerary` 배열(`id`와 `arch` 필수; `kind`는 `conical`\|`tuberculate`\|`supplemental`\|`odontoma`). `selected` 또는 `missing` 중 최소 하나는 필수입니다.

### `./spec` 내보내기 및 루트 재내보내기

```ts
import {
  validateTeethChartSpec,
  createTeethChartFromSpec,
  serializeTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph/spec";
import type { ChartSpec, TeethChartSpecError } from "@blueheartsworkshop/teeth-graph/spec";
```

루트 패키지는 편의성을 위해 재내보냅니다:

```ts
import {
  validateTeethChartSpec,
  createTeethChartFromSpec,
  serializeTeethChartSpec,
} from "@blueheartsworkshop/teeth-graph";
```
