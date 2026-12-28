<script lang="ts">
  import {
    type ChartRenderer,
    type DentalNotation,
    describeTeethGraph,
    type FdiTooth,
    formatToothRange,
    type SupernumeraryTooth,
    TOOTH_STATUS_COLORS,
  } from "@blueheartsworkshop/teeth-graph";
  import { TeethGraph } from "@blueheartsworkshop/teeth-graph-svelte";
  import {
    type Brush,
    clonePreset,
    type Locale,
    MESSAGES,
    type PaintedStatusMap,
    PAINT_STATUSES,
    PRESET_ORDER,
    PRESETS,
    type PresetKey,
    type Scheme,
    SAMPLE_SUPERNUMERARY,
    type ThemeId,
    THEME_IDS,
    THEME_META,
  } from "./demo.js";

  const initial = clonePreset(PRESETS.adult);

  let locale = $state<Locale>("en");
  let scheme = $state<Scheme>("light");
  let theme = $state<ThemeId>("clinical");
  let renderer = $state<ChartRenderer>("svg");
  let notation = $state<DentalNotation>("FDI");
  let mode = $state<Brush>("select");
  let selected = $state<FdiTooth[]>(initial.selected);
  let missing = $state<FdiTooth[]>(initial.missing);
  let statuses = $state<PaintedStatusMap>(initial.statuses);
  let selectedSupernumerary = $state<string[]>(initial.selectedSupernumerary);
  let lastSupernumerary = $state<{ label: string; selected: boolean } | null>(null);

  const copy = $derived(MESSAGES[locale]);
  const supernumerary = $derived(
    SAMPLE_SUPERNUMERARY.map((tooth) => ({
      ...tooth,
      selected: selectedSupernumerary.includes(tooth.id),
    })),
  );
  const accessibleSummary = $derived(
    describeTeethGraph({
      notation,
      selected,
      missing,
      supernumerary,
    }),
  );
  const selectedFdi = $derived(formatToothRange(selected, "FDI"));
  const selectedUniversal = $derived(formatToothRange(selected, "UNIVERSAL"));
  const missingFdi = $derived(formatToothRange(missing, "FDI"));
  const painted = $derived(
    Object.entries(statuses)
      .flatMap(([tooth, status]) => (status === undefined ? [] : [{ tooth: Number(tooth), status }]))
      .sort((a, b) => a.tooth - b.tooth),
  );
  const selectedSupernumeraryLabels = $derived(
    SAMPLE_SUPERNUMERARY.filter((tooth) => selectedSupernumerary.includes(tooth.id)).map(
      (tooth) => tooth.label ?? tooth.id,
    ),
  );
  const supernumeraryFeedback = $derived(
    lastSupernumerary
      ? `${lastSupernumerary.label} ${
          lastSupernumerary.selected
            ? copy.supernumeraryFeedbackSelected
            : copy.supernumeraryFeedbackDeselected
        }`
      : copy.supernumeraryHint,
  );
  const chartClass = $derived(`tg--theme-${theme} tg--${scheme}`);
  const canvasCompareKey = $derived(`${theme}:${scheme}`);
  const mainKey = $derived(`${renderer}:${notation}:${theme}:${scheme}`);

  $effect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.scheme = scheme;
  });

  function applyPreset(key: PresetKey) {
    const next = clonePreset(PRESETS[key]);
    selected = next.selected;
    missing = next.missing;
    statuses = next.statuses;
    selectedSupernumerary = next.selectedSupernumerary;
    lastSupernumerary = null;
    mode = "select";
  }

  function handleToothClick(tooth: FdiTooth) {
    if (mode === "select") {
      if (selected.includes(tooth)) {
        selected = selected.filter((item) => item !== tooth);
        const nextStatuses = { ...statuses };
        delete nextStatuses[tooth];
        statuses = nextStatuses;
        return;
      }
      selected = [...selected, tooth];
      missing = missing.filter((item) => item !== tooth);
      if (statuses[tooth] === "missing") {
        const nextStatuses = { ...statuses };
        delete nextStatuses[tooth];
        statuses = nextStatuses;
      }
      return;
    }

    const brush = mode;
    if (statuses[tooth] === brush) {
      const nextStatuses = { ...statuses };
      delete nextStatuses[tooth];
      statuses = nextStatuses;
      selected = selected.filter((item) => item !== tooth);
      missing = missing.filter((item) => item !== tooth);
      return;
    }

    statuses = { ...statuses, [tooth]: brush };
    if (brush === "missing") {
      selected = selected.filter((item) => item !== tooth);
      if (!missing.includes(tooth)) missing = [...missing, tooth];
    } else {
      missing = missing.filter((item) => item !== tooth);
      if (!selected.includes(tooth)) selected = [...selected, tooth];
    }
  }

  function handleSupernumeraryClick(tooth: SupernumeraryTooth) {
    const isSelected = selectedSupernumerary.includes(tooth.id);
    selectedSupernumerary = isSelected
      ? selectedSupernumerary.filter((id) => id !== tooth.id)
      : [...selectedSupernumerary, tooth.id];
    lastSupernumerary = { label: tooth.label ?? tooth.id, selected: !isSelected };
  }
</script>

<main class="app-shell">
  <header class="app-header">
    <div class="brand">
      <span class="brand-mark" aria-hidden="true">🦷</span>
      <div>
        <p class="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p class="lede">{copy.subtitle}</p>
      </div>
    </div>
    <div class="header-controls">
      <div class="segmented compact" role="group" aria-label={copy.colorMode}>
        <button type="button" aria-pressed={scheme === "light"} onclick={() => (scheme = "light")}>
          ☀ {copy.light}
        </button>
        <button type="button" aria-pressed={scheme === "dark"} onclick={() => (scheme = "dark")}>
          ☾ {copy.dark}
        </button>
      </div>
      <div class="segmented compact" role="group" aria-label={copy.languageLabel}>
        <button type="button" aria-pressed={locale === "en"} onclick={() => (locale = "en")}>EN</button>
        <button type="button" aria-pressed={locale === "ko"} onclick={() => (locale = "ko")}>한국어</button>
      </div>
    </div>
  </header>

  <section class="card controls-card" aria-label={copy.themeLabel}>
    <div class="control-row">
      <span class="control-label">{copy.themeLabel}</span>
      <div class="segmented" role="group" aria-label={copy.themeLabel}>
        {#each THEME_IDS as id (id)}
          {@const meta = THEME_META.get(id)}
          <button type="button" aria-pressed={theme === id} onclick={() => (theme = id)}>
            <span
              class="swatch"
              style="background: {meta?.previewBg}; border-color: {meta?.previewAccent}"
              aria-hidden="true"
            ></span>
            {copy.theme[id]}
          </button>
        {/each}
      </div>
    </div>
    <div class="control-row">
      <span class="control-label">{copy.rendererLabel}</span>
      <div class="segmented" role="group" aria-label={copy.rendererLabel}>
        <button type="button" aria-pressed={renderer === "svg"} onclick={() => (renderer = "svg")}>SVG</button>
        <button type="button" aria-pressed={renderer === "canvas"} onclick={() => (renderer = "canvas")}>
          Canvas
        </button>
      </div>
      <span class="control-label">{copy.notationLabel}</span>
      <div class="segmented" role="group" aria-label={copy.notationLabel}>
        <button type="button" aria-pressed={notation === "FDI"} onclick={() => (notation = "FDI")}>FDI</button>
        <button type="button" aria-pressed={notation === "UNIVERSAL"} onclick={() => (notation = "UNIVERSAL")}>
          Universal
        </button>
      </div>
    </div>
  </section>

  <section class="card editor-card" aria-labelledby="chart-heading">
    <div class="card-head">
      <h2 id="chart-heading">{copy.chartHeading}</h2>
      <p class="hint">{renderer === "canvas" ? copy.chartNoteCanvas : copy.chartNoteSvg}</p>
    </div>

    <div class="chip-group" role="group" aria-label={copy.brushLabel}>
      <button type="button" class="chip" aria-pressed={mode === "select"} onclick={() => (mode = "select")}>
        {copy.select}
      </button>
      {#each PAINT_STATUSES as status (status)}
        <button type="button" class="chip" aria-pressed={mode === status} onclick={() => (mode = status)}>
          <span class="dot" style="background: {TOOTH_STATUS_COLORS[status]}" aria-hidden="true"></span>
          {copy.status[status]}
        </button>
      {/each}
    </div>

    <div class="chart-stage {chartClass}" data-theme={theme} data-scheme={scheme}>
      {#key mainKey}
        <TeethGraph
          notation={notation}
          renderer={renderer}
          theme={theme}
          selected={selected}
          missing={missing}
          supernumerary={supernumerary}
          width={560}
          height={140}
          class={chartClass}
          ariaLabel={accessibleSummary}
          onToothClick={handleToothClick}
          onSupernumeraryClick={handleSupernumeraryClick}
        />
      {/key}
    </div>

    <div class="live-grid" aria-live="polite">
      <div class="metric">
        <span>{copy.selectedFdi}</span>
        <strong>{selectedFdi || "—"}</strong>
      </div>
      <div class="metric">
        <span>{copy.selectedUniversal}</span>
        <strong>{selectedUniversal || "—"}</strong>
      </div>
      <div class="metric">
        <span>{copy.missingFdi}</span>
        <strong>{missingFdi || "—"}</strong>
      </div>
    </div>
    <p class="summary" aria-live="polite">
      <strong>{copy.accessibleSummary}:</strong> {accessibleSummary}
    </p>
  </section>

  <div class="two-column">
    <section class="card" aria-labelledby="supernumerary-heading">
      <h2 id="supernumerary-heading">{copy.supernumeraryHeading}</h2>
      <p class="feedback" role="status" aria-live="polite">{supernumeraryFeedback}</p>
      <p class="hint supernumerary-selected">
        <strong>{copy.supernumerarySelected}</strong>
        {selectedSupernumeraryLabels.join(", ") || copy.supernumeraryEmpty}
      </p>
    </section>

    <section class="card" aria-labelledby="presets-heading">
      <h2 id="presets-heading">{copy.presetsHeading}</h2>
      <div class="preset-row">
        {#each PRESET_ORDER as preset (preset)}
          <button type="button" class="preset-button" onclick={() => applyPreset(preset)}>
            {copy.preset[preset]}
          </button>
        {/each}
      </div>
      <h2 id="painted-heading" class="subheading">{copy.paintedHeading}</h2>
      {#if painted.length === 0}
        <p class="hint">{copy.paintedEmpty}</p>
      {:else}
        <ul class="status-list" aria-labelledby="painted-heading">
          {#each painted as item (item.tooth)}
            <li class="status-pill">
              <span class="dot" style="background: {TOOTH_STATUS_COLORS[item.status]}" aria-hidden="true"></span>
              #{item.tooth} · {copy.status[item.status]}
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  </div>

  <section class="card" aria-labelledby="compare-heading">
    <h2 id="compare-heading">{copy.compareHeading}</h2>
    <div class="compare-grid">
      <article class="compare-card">
        <h3>{copy.compareSvg}</h3>
        <div class="chart-stage {chartClass}" data-theme={theme} data-scheme={scheme}>
          <TeethGraph
            selected={selected}
            missing={missing}
            theme={theme}
            width={320}
            height={80}
            class={chartClass}
            ariaLabel={accessibleSummary}
          />
        </div>
      </article>
      <article class="compare-card">
        <h3>{copy.compareCanvas}</h3>
        <div class="chart-stage {chartClass}" data-theme={theme} data-scheme={scheme}>
          {#key canvasCompareKey}
            <TeethGraph
              selected={selected}
              missing={missing}
              theme={theme}
              renderer="canvas"
              width={320}
              height={80}
              class={chartClass}
              ariaLabel={accessibleSummary}
            />
          {/key}
        </div>
      </article>
      <article class="compare-card">
        <h3>{copy.compareUniversal}</h3>
        <div class="chart-stage {chartClass}" data-theme={theme} data-scheme={scheme}>
          <TeethGraph
            notation="UNIVERSAL"
            renderer="svg"
            selected={selected}
            missing={missing}
            theme={theme}
            width={320}
            height={80}
            class={chartClass}
            ariaLabel={accessibleSummary}
            onToothClick={handleToothClick}
          />
        </div>
      </article>
    </div>
  </section>
</main>
