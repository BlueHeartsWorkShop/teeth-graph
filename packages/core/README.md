# @blueheartsworkshop/teeth-graph

[한국어](./README.ko.md)

Framework-free dental charts and tooth numbering: ISO 3950 (FDI) and ADA Universal conversion, contiguous grouping,
range formatting, 320×80 grid layout, 2D anatomical odontogram geometry (`buildAnatomicalChart` for `arch`/`linear`),
5 built-in theme presets (`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`), clinical `ToothStatus`
coloring, and HiDPI Canvas rendering. ESM only.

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

Set the canvas CSS size to the same `width` and `height`.

Full documentation: <https://github.com/BlueHeartsWorkShop/teeth-graph#readme>

## License

MIT
