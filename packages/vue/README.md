# @blueheartsworkshop/teeth-graph-vue

[한국어](./README.ko.md)

Dental charts and tooth numbering for Vue 3.5 and later. ESM only.

```sh
pnpm add @blueheartsworkshop/teeth-graph-vue
```

```vue
<script setup lang="ts">
import { TeethGraph, UniversalTeethGraph } from "@blueheartsworkshop/teeth-graph-vue";
import "@blueheartsworkshop/teeth-graph-vue/styles.css";

const onToothClick = (tooth: number) => console.log(tooth);
</script>

<template>
  <TeethGraph :selected="[11, 21]" :missing="[48]" @tooth-click="onToothClick" />
  <UniversalTeethGraph :selected="[11, 12, 13, 21]" />
</template>
```

Exports `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` and everything from `@blueheartsworkshop/teeth-graph`. Tooth
inputs are FDI codes. Listening to `tooth-click` makes an SVG chart interactive.

Full documentation: <https://github.com/BlueHeartsWorkShop/teeth-graph#readme>

## License

MIT
