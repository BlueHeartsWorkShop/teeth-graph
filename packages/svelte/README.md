# @blueheartsworkshop/teeth-graph-svelte

[한국어](./README.ko.md)

Dental charts and tooth numbering for Svelte 5.20 and later. ESM only.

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

Exports `TeethGraph` and everything from `@blueheartsworkshop/teeth-graph`. Tooth inputs are FDI codes. Providing
`onToothClick` makes an SVG chart interactive.

Full documentation: <https://github.com/BlueHeartsWorkShop/teeth-graph#readme>

## License

MIT
