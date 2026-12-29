<!--
  @component
  FDI 또는 Universal 격자 차트. SVG에서 onToothClick을 제공하면 클릭, Enter 또는 Space로
  치아를 활성화할 수 있으며, 콜백은 숫자 FDI 코드를 받습니다. Canvas는 읽기 전용입니다.
  Universal 표기는 상호작용을 활성화한 SVG 외에는 선택 범위 텍스트로 표시됩니다.
  supernumerary가 있으면 차트 뒤에 과잉치 목록을 표시하며, onSupernumeraryClick을 제공하면 버튼이 됩니다.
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
    createTeethChartFromSpec,
    getThemeClassName,
    observeFdiCanvas,
    universalChartText,
  } from "@blueheartsworkshop/teeth-graph";
  import type { TeethGraphProps } from "./types.js";

  let props: TeethGraphProps = $props();
  let canvas: HTMLCanvasElement | undefined = $state();

  const resolved = $derived(props.spec !== undefined ? createTeethChartFromSpec(props.spec) : undefined);
  const supernumerary = $derived(props.supernumerary ?? resolved?.supernumeraries);
  const theme = $derived(props.theme ?? resolved?.theme);
  const merged = $derived({
    ...props,
    notation: props.notation ?? resolved?.notation,
    renderer: props.renderer ?? resolved?.renderer,
    theme,
    supernumerary,
  });
  const interactive = $derived(props.onToothClick !== undefined);
  const view = $derived(chartPresentation(merged, interactive));
  const chart = $derived(chartCells(merged, interactive));
  const themeClass = $derived(getThemeClassName(theme));
  const classes = $derived(["tg", themeClass, props.class].filter(Boolean).join(" "));
  const stripClasses = $derived(["tg", "tg__supernumerary", themeClass].filter(Boolean).join(" "));
  const widthStyle = $derived(view.width === undefined ? null : `${view.width}px`);
  const heightStyle = $derived(view.height === undefined ? null : `${view.height}px`);

  const badge =
    "margin: 0 0.15em; padding: 0 0.35em; border: 1px solid currentcolor; border-radius: 0.35em; font: inherit; color: inherit; background: transparent";

  $effect(() => {
    // Read size and color so that changing them repaints.
    void [view.width, view.height, view.color];
    if (canvas) return observeFdiCanvas(canvas, { selected: props.selected, missing: props.missing });
  });
</script>

{#if view.surface === "text"}
  <span
    class={classes}
    style={props.style}
    style:color={view.color}
    style:background-color={view.backgroundColor}
    style:font-family={view.fontFamily}
    style:width={widthStyle}
    style:height={heightStyle}
    role="img"
    aria-label={view.label}>{universalChartText(merged)}</span>
{:else if view.surface === "canvas"}
  <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
  <canvas
    bind:this={canvas}
    class={classes}
    style={props.style}
    style:color={view.color}
    style:background-color={view.backgroundColor}
    style:font-family={view.fontFamily}
    style:width={widthStyle}
    style:height={heightStyle}
    role="img"
    aria-label={view.label}>{view.label}</canvas>
{:else}
  <svg
    class={classes}
    style={props.style}
    style:color={view.color}
    style:background-color={view.backgroundColor}
    style:font-family={view.fontFamily}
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
{/if}{#if supernumerary?.length}
  <span
    class={stripClasses}
    role="group"
    aria-label="Supernumerary teeth"
    style:color={view.color}
    style:background-color={view.backgroundColor}
    style:font-family={view.fontFamily}
  >
    {#each supernumerary as tooth (tooth.id)}
      {#if props.onSupernumeraryClick}
        <button
          type="button"
          data-supernumerary-id={tooth.id}
          aria-pressed={tooth.selected ?? false}
          style="{badge}{tooth.selected ? '; text-decoration: underline' : ''}"
          onclick={() => props.onSupernumeraryClick?.(tooth)}>{tooth.label ?? tooth.id}</button>
      {:else}
        <span data-supernumerary-id={tooth.id} style="{badge}{tooth.selected ? '; text-decoration: underline' : ''}"
          >{tooth.label ?? tooth.id}</span>
      {/if}
    {/each}
  </span>
{/if}
