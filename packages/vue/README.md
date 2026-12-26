# @blueheart0/teeth-graph-vue

[한국어](./README.ko.md)

Dental charts and tooth numbering for Vue 3.5 and later. ESM only.

```sh
pnpm add @blueheart0/teeth-graph-vue
```

```vue
<script setup lang="ts">
import { TeethGraph, UniversalTeethGraph } from "@blueheart0/teeth-graph-vue";
import "@blueheart0/teeth-graph-vue/styles.css";

const onToothClick = (tooth: number) => console.log(tooth);
</script>

<template>
  <TeethGraph :selected="[11, 21]" :missing="[48]" @tooth-click="onToothClick" />
  <UniversalTeethGraph :selected="[11, 12, 13, 21]" />
</template>
```

Exports `TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph` and everything from `@blueheart0/teeth-graph`. Tooth
inputs are FDI codes. Listening to `tooth-click` makes an SVG chart interactive.

Full documentation: <https://github.com/blueheart0/teeth-graph#readme>

## License

MIT
