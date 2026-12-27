# @blueheartsworkshop/teeth-graph-react

[English](./README.md)

React 18 이상에서 쓰는 치아 차트 패키지입니다. ESM 전용입니다.

```sh
pnpm add @blueheartsworkshop/teeth-graph-react
```

```tsx
import { AnatomicalTeethGraph, TeethGraph, UniversalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";

<AnatomicalTeethGraph
  layout="arch"
  theme="clinical"
  selected={[11, 21]}
  missing={[18, 48]}
  statuses={{ 16: "caries", 26: "crown", 36: "implant", 46: "filled" }}
  onToothClick={(tooth) => console.log(tooth)}
/>;
<TeethGraph selected={[11, 21]} missing={[48]} theme="radiology" onToothClick={(tooth) => console.log(tooth)} />;
<TeethGraph renderer="canvas" selected={[11, 21]} width={320} height={80} />;
<UniversalTeethGraph selected={[11, 12, 13, 21]} />;
```

`TeethGraph`, `AnatomicalTeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph`와 `@blueheartsworkshop/teeth-graph`의
모든 항목(5종 빌트인 테마 프리셋 및 `ToothStatus` 컬러링 포함)을 내보냅니다. 치아 입력은 FDI 코드입니다.
`onToothClick`을 전달하면 SVG 차트를 클릭할 수 있습니다.

전체 문서: <https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md>

## 라이선스

MIT
