# @blueheartsworkshop/teeth-graph-wc

[English](./README.md)

치아 차트를 표시하는 `<teeth-graph>` 커스텀 엘리먼트입니다. ESM 전용입니다.

```sh
pnpm add @blueheartsworkshop/teeth-graph-wc
```

```ts
import { defineTeethGraph } from "@blueheartsworkshop/teeth-graph-wc";
import "@blueheartsworkshop/teeth-graph-wc/styles.css";

defineTeethGraph();
document.addEventListener("tooth-click", (event) => console.log((event as CustomEvent).detail.tooth));
```

```html
<teeth-graph selected="11,21" missing="48" interactive></teeth-graph>
<teeth-graph notation="UNIVERSAL" selected="11,12,13,21"></teeth-graph>
```

속성: `notation`, `renderer`, `selected`, `missing`, `width`, `height`, `foreground`, `background`,
`interactive`. 치아 입력은 FDI 코드입니다. 엘리먼트는 light DOM에 렌더링합니다.

전체 문서: <https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md>

## 라이선스

MIT
