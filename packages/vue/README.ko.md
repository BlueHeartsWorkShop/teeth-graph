# @blueheartsworkshop/teeth-graph-vue

[English](./README.md)

Vue 3.5 이상에서 쓰는 치아 차트 패키지입니다. ESM 전용입니다.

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

`TeethGraph`, `FdiTeethGraph`, `UniversalTeethGraph`와 `@blueheartsworkshop/teeth-graph`의 모든 항목을 내보냅니다. 치아
입력은 FDI 코드입니다. `tooth-click`을 수신하면 SVG 차트를 클릭할 수 있습니다.

전체 문서: <https://github.com/BlueHeartsWorkShop/teeth-graph/blob/main/README.ko.md>

## 라이선스

MIT
