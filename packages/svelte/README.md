# @blueheart0/teeth-graph-svelte

[한국어](./README.ko.md)

Dental charts and tooth numbering for Svelte 5.20 and later. ESM only.

```sh
pnpm add @blueheart0/teeth-graph-svelte
```

```svelte
<script lang="ts">
  import { TeethGraph } from "@blueheart0/teeth-graph-svelte";
  import "@blueheart0/teeth-graph-svelte/styles.css";
</script>

<TeethGraph selected={[11, 21]} missing={[48]} onToothClick={(tooth) => console.log(tooth)} />
<TeethGraph notation="UNIVERSAL" selected={[11, 12, 13, 21]} />
```

Exports `TeethGraph` and everything from `@blueheart0/teeth-graph`. Tooth inputs are FDI codes. Providing
`onToothClick` makes an SVG chart interactive.

Full documentation: <https://github.com/blueheart0/teeth-graph#readme>

## License

MIT
