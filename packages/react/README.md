# @blueheartsworkshop/teeth-graph-react

[한국어](./README.ko.md)

Dental charts and tooth numbering for React 18 and later. ESM only.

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

Exports `TeethGraph`, `AnatomicalTeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` and everything from
`@blueheartsworkshop/teeth-graph` (including 5 built-in theme presets and `ToothStatus` coloring). Tooth inputs are FDI
codes. Providing `onToothClick` makes SVG charts interactive.

Full documentation: <https://github.com/BlueHeartsWorkShop/teeth-graph#readme>

## License

MIT
