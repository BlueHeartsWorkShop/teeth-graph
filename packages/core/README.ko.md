# @blueheartsworkshop/teeth-graph

[English](./README.md)

프레임워크 없이 쓰는 치아 차트·번호 라이브러리입니다. ISO 3950(FDI)·ADA Universal 변환, 연속 치아 그룹화, 범위
서식, 320×80 그리드 배치, 2D 해부학적 오돈토그램 레이아웃(`buildAnatomicalChart`, `arch`/`linear`), 5종 빌트인 테마
프리셋(`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`), 임상 `ToothStatus` 컬러링, HiDPI Canvas
렌더링을 제공합니다. ESM 전용입니다.

```sh
pnpm add @blueheartsworkshop/teeth-graph
```

```ts
import { fdiToUniversal, formatToothRange, renderFdiCanvas, universalToFdi } from "@blueheartsworkshop/teeth-graph";

fdiToUniversal([11, 55]); // ["8", "A"]
universalToFdi("8"); // 11
formatToothRange([11, 12, 13, 21]); // "#11-13,21"

const canvas = document.querySelector("canvas");
if (canvas) renderFdiCanvas({ canvas, width: 320, height: 80, selected: [11, 21], missing: [48] });
```

캔버스의 CSS 크기를 `width`, `height`와 같게 지정하세요.

전체 문서: <https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md>

## 라이선스

MIT
