<!--
  @component
  FDI 또는 Universal 격자 차트. SVG에서 onToothClick을 제공하면 클릭, Enter 또는 Space로
  치아를 활성화할 수 있으며, 콜백은 숫자 FDI 코드를 받습니다. Canvas는 읽기 전용입니다.
  Universal 표기는 상호작용을 활성화한 SVG 외에는 선택 범위 텍스트로 표시됩니다.
-->
<script lang="ts">
  import {
    AXIS_STROKE,
    activateTooth,
    CELL_HEIGHT,
    CELL_WIDTH,
    CHART_AXES,
    CHART_VIEW_BOX,
    chartCells,
    chartPresentation,
    observeFdiCanvas,
    universalChartText,
  } from "@blueheartsworkshop/teeth-graph";
  import type { TeethGraphProps } from "./types.js";

  let props: TeethGraphProps = $props();
  let canvas: HTMLCanvasElement | undefined = $state();

  const interactive = $derived(props.onToothClick !== undefined);
  const view = $derived(chartPresentation(props, interactive));
  const chart = $derived(chartCells(props, interactive));
  const classes = $derived(props.class ? `tg ${props.class}` : "tg");
  const css = $derived(
    `color: ${view.color}; background-color: ${view.backgroundColor}; font-family: ${view.fontFamily}; ${props.style ?? ""}`,
  );
  const box = $derived(
    `${view.width === undefined ? "" : `width: ${view.width}px; `}${view.height === undefined ? "" : `height: ${view.height}px; `}${css}`,
  );

  $effect(() => {
    // Read size and color so that changing them repaints.
    void [view.width, view.height, view.color];
    if (canvas) return observeFdiCanvas(canvas, { selected: props.selected, missing: props.missing });
  });
</script>

{#if view.surface === "text"}
  <span class={classes} style={box} role="img" aria-label={view.label}>{universalChartText(props)}</span>
{:else if view.surface === "canvas"}
  <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
  <canvas bind:this={canvas} class={classes} style={box} role="img" aria-label={view.label}>{view.label}</canvas>
{:else}
  <svg
    class={classes}
    style={css}
    width={view.width}
    height={view.height}
    viewBox={CHART_VIEW_BOX}
    role={interactive ? "group" : "img"}
    aria-label={view.label}
  >
    {#each chart.targets as target (target.key)}
      <rect
        class="tg__target"
        data-tooth={target.tooth}
        x={target.x}
        y={target.y}
        width={CELL_WIDTH}
        height={CELL_HEIGHT}
        fill="transparent"
        role="button"
        tabindex="0"
        aria-label={target.label}
        aria-pressed={target.pressed}
        onclick={() => props.onToothClick?.(target.tooth)}
        onkeydown={(event) => activateTooth(event, () => props.onToothClick?.(target.tooth))}
      />
    {/each}
    <path class="tg__axes" d={CHART_AXES} fill="none" stroke="currentColor" stroke-width={AXIS_STROKE} pointer-events="none" />
    {#each chart.cells as cell (cell.key)}
      <text
        class="tg__glyph"
        data-kind={cell.kind}
        x={cell.x}
        y={cell.y}
        fill="currentColor"
        font-size={view.glyphSize}
        font-weight="bold"
        text-anchor="middle"
        dominant-baseline="central"
        pointer-events="none"
        aria-hidden="true">{cell.symbol}</text>
    {/each}
  </svg>
{/if}
