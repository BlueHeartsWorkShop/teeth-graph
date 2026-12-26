# @blueheartsworkshop/teeth-graph-svelte

[English](./README.md)

Svelte 5.20 이상에서 쓰는 치아 차트 패키지입니다. ESM 전용입니다.

```sh
pnpm add @blueheartsworkshop/teeth-graph-svelte
```

```svelte
<script lang="ts">
  import { TeethGraph } from "@blueheartsworkshop/teeth-graph-svelte";
  import "@blueheartsworkshop/teeth-graph-svelte/styles.css";
</script>

<TeethGraph selected={[11, 21]} missing={[48]} onToothClick={(tooth) => console.log(tooth)} />
<TeethGraph notation="UNIVERSAL" selected={[11, 12, 13, 21]} />
```

`TeethGraph`와 `@blueheartsworkshop/teeth-graph`의 모든 항목을 내보냅니다. 치아 입력은 FDI 코드입니다. `onToothClick`을
전달하면 SVG 차트를 클릭할 수 있습니다.

전체 문서: <https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md>

## 라이선스

MIT
