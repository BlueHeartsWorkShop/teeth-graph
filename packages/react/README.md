# @blueheartsworkshop/teeth-graph-react

[한국어](./README.ko.md)

Dental charts and tooth numbering for React 18 and later. ESM only.

```sh
pnpm add @blueheartsworkshop/teeth-graph-react
```

```tsx
import { TeethGraph, UniversalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";

<TeethGraph selected={[11, 21]} missing={[48]} onToothClick={(tooth) => console.log(tooth)} />;
<TeethGraph renderer="canvas" selected={[11, 21]} width={320} height={80} />;
<UniversalTeethGraph selected={[11, 12, 13, 21]} />;
```

Exports `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` and everything from `@blueheartsworkshop/teeth-graph`. Tooth
inputs are FDI codes. Providing `onToothClick` makes an SVG chart interactive.

Full documentation: <https://github.com/BlueHeartsWorkShop/teeth-graph#readme>

## License

MIT
