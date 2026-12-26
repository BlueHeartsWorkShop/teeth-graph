# @blueheartsworkshop/teeth-graph-wc

[한국어](./README.ko.md)

A `<teeth-graph>` custom element for dental charts and tooth numbering. ESM only.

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

Attributes and properties: `notation`, `renderer`, `selected`, `missing`, `width`, `height`, `foreground`,
`background` and `interactive`. Tooth inputs are FDI codes. The element renders into the light DOM.

Full documentation: <https://github.com/BlueHeartsWorkShop/teeth-graph#readme>

## License

MIT
