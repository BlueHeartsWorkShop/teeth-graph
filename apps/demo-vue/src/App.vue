<script setup lang="ts">
import {
  type ChartRenderer,
  type DentalNotation,
  describeTeethGraph,
  type FdiTooth,
  formatToothRange,
  type SupernumeraryTooth,
  TOOTH_STATUS_COLORS,
} from "@blueheartsworkshop/teeth-graph";
import { FdiTeethGraph, TeethGraph, UniversalTeethGraph } from "@blueheartsworkshop/teeth-graph-vue";
import { computed, ref, watchEffect } from "vue";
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
const locale = ref<Locale>("en");
const scheme = ref<Scheme>("light");
const theme = ref<ThemeId>("clinical");
const renderer = ref<ChartRenderer>("svg");
const notation = ref<DentalNotation>("FDI");
const mode = ref<Brush>("select");
const selected = ref<FdiTooth[]>(initial.selected);
const missing = ref<FdiTooth[]>(initial.missing);
const statuses = ref<PaintedStatusMap>(initial.statuses);
const selectedSupernumerary = ref<string[]>(initial.selectedSupernumerary);
const lastSupernumerary = ref<{ label: string; selected: boolean } | null>(null);

const copy = computed(() => MESSAGES[locale.value]);
const supernumerary = computed<SupernumeraryTooth[]>(() =>
  SAMPLE_SUPERNUMERARY.map((tooth) => ({
    ...tooth,
    selected: selectedSupernumerary.value.includes(tooth.id),
  })),
);
const accessibleSummary = computed(() =>
  describeTeethGraph({
    notation: notation.value,
    selected: selected.value,
    missing: missing.value,
    supernumerary: supernumerary.value,
  }),
);
const selectedFdi = computed(() => formatToothRange(selected.value, "FDI"));
const selectedUniversal = computed(() => formatToothRange(selected.value, "UNIVERSAL"));
const missingFdi = computed(() => formatToothRange(missing.value, "FDI"));
const painted = computed(() =>
  Object.entries(statuses.value)
    .flatMap(([tooth, status]) => (status === undefined ? [] : [{ tooth: Number(tooth), status }]))
    .sort((a, b) => a.tooth - b.tooth),
);
const selectedSupernumeraryLabels = computed(() =>
  SAMPLE_SUPERNUMERARY.filter((tooth) => selectedSupernumerary.value.includes(tooth.id)).map(
    (tooth) => tooth.label ?? tooth.id,
  ),
);
const supernumeraryFeedback = computed(() => {
  const last = lastSupernumerary.value;
  if (!last) return copy.value.supernumeraryHint;
  const state = last.selected
    ? copy.value.supernumeraryFeedbackSelected
    : copy.value.supernumeraryFeedbackDeselected;
  return `${last.label} ${state}`;
});
const chartClass = computed(() => `tg--theme-${theme.value} tg--${scheme.value}`);
const chartKey = computed(() => `${renderer.value}:${notation.value}:${theme.value}:${scheme.value}`);
const canvasCompareKey = computed(() => `${theme.value}:${scheme.value}`);

watchEffect(() => {
  document.documentElement.lang = locale.value;
  document.documentElement.dataset.scheme = scheme.value;
});

function applyPreset(key: PresetKey) {
  const next = clonePreset(PRESETS[key]);
  selected.value = next.selected;
  missing.value = next.missing;
  statuses.value = next.statuses;
  selectedSupernumerary.value = next.selectedSupernumerary;
  lastSupernumerary.value = null;
  mode.value = "select";
}

function handleToothClick(tooth: FdiTooth) {
  const activeMode = mode.value;
  if (activeMode === "select") {
    if (selected.value.includes(tooth)) {
      selected.value = selected.value.filter((item) => item !== tooth);
      const nextStatuses = { ...statuses.value };
      delete nextStatuses[tooth];
      statuses.value = nextStatuses;
      return;
    }
    selected.value = [...selected.value, tooth];
    missing.value = missing.value.filter((item) => item !== tooth);
    if (statuses.value[tooth] === "missing") {
      const nextStatuses = { ...statuses.value };
      delete nextStatuses[tooth];
      statuses.value = nextStatuses;
    }
    return;
  }

  if (statuses.value[tooth] === activeMode) {
    const nextStatuses = { ...statuses.value };
    delete nextStatuses[tooth];
    statuses.value = nextStatuses;
    selected.value = selected.value.filter((item) => item !== tooth);
    missing.value = missing.value.filter((item) => item !== tooth);
    return;
  }

  statuses.value = { ...statuses.value, [tooth]: activeMode };
  if (activeMode === "missing") {
    selected.value = selected.value.filter((item) => item !== tooth);
    if (!missing.value.includes(tooth)) missing.value = [...missing.value, tooth];
  } else {
    missing.value = missing.value.filter((item) => item !== tooth);
    if (!selected.value.includes(tooth)) selected.value = [...selected.value, tooth];
  }
}

function handleSupernumeraryClick(tooth: SupernumeraryTooth) {
  const isSelected = selectedSupernumerary.value.includes(tooth.id);
  selectedSupernumerary.value = isSelected
    ? selectedSupernumerary.value.filter((id) => id !== tooth.id)
    : [...selectedSupernumerary.value, tooth.id];
  lastSupernumerary.value = { label: tooth.label ?? tooth.id, selected: !isSelected };
}
</script>

<template>
  <main class="app-shell">
    <header class="app-header">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">🦷</span>
        <div>
          <p class="eyebrow">{{ copy.eyebrow }}</p>
          <h1>{{ copy.title }}</h1>
          <p class="lede">{{ copy.subtitle }}</p>
        </div>
      </div>
      <div class="header-controls">
        <div class="segmented compact" role="group" :aria-label="copy.colorMode">
          <button type="button" :aria-pressed="scheme === 'light'" @click="scheme = 'light'">
            ☀ {{ copy.light }}
          </button>
          <button type="button" :aria-pressed="scheme === 'dark'" @click="scheme = 'dark'">
            ☾ {{ copy.dark }}
          </button>
        </div>
        <div class="segmented compact" role="group" :aria-label="copy.languageLabel">
          <button type="button" :aria-pressed="locale === 'en'" @click="locale = 'en'">EN</button>
          <button type="button" :aria-pressed="locale === 'ko'" @click="locale = 'ko'">한국어</button>
        </div>
      </div>
    </header>

    <section class="card controls-card" :aria-label="copy.themeLabel">
      <div class="control-row">
        <span class="control-label">{{ copy.themeLabel }}</span>
        <div class="segmented" role="group" :aria-label="copy.themeLabel">
          <button
            v-for="id in THEME_IDS"
            :key="id"
            type="button"
            :aria-pressed="theme === id"
            @click="theme = id"
          >
            <span
              class="swatch"
              :style="{
                background: THEME_META.get(id)?.previewBg,
                borderColor: THEME_META.get(id)?.previewAccent,
              }"
              aria-hidden="true"
            />
            {{ copy.theme[id] }}
          </button>
        </div>
      </div>
      <div class="control-row">
        <span class="control-label">{{ copy.rendererLabel }}</span>
        <div class="segmented" role="group" :aria-label="copy.rendererLabel">
          <button type="button" :aria-pressed="renderer === 'svg'" @click="renderer = 'svg'">SVG</button>
          <button type="button" :aria-pressed="renderer === 'canvas'" @click="renderer = 'canvas'">
            Canvas
          </button>
        </div>
        <span class="control-label">{{ copy.notationLabel }}</span>
        <div class="segmented" role="group" :aria-label="copy.notationLabel">
          <button type="button" :aria-pressed="notation === 'FDI'" @click="notation = 'FDI'">FDI</button>
          <button type="button" :aria-pressed="notation === 'UNIVERSAL'" @click="notation = 'UNIVERSAL'">
            Universal
          </button>
        </div>
      </div>
    </section>

    <section class="card editor-card" :aria-labelledby="'chart-heading'">
      <div class="card-head">
        <h2 id="chart-heading">{{ copy.chartHeading }}</h2>
        <p class="hint">{{ renderer === "canvas" ? copy.chartNoteCanvas : copy.chartNoteSvg }}</p>
      </div>

      <div class="chip-group" role="group" :aria-label="copy.brushLabel">
        <button
          type="button"
          class="chip"
          :aria-pressed="mode === 'select'"
          @click="mode = 'select'"
        >
          {{ copy.select }}
        </button>
        <button
          v-for="status in PAINT_STATUSES"
          :key="status"
          type="button"
          class="chip"
          :aria-pressed="mode === status"
          @click="mode = status"
        >
          <span class="dot" :style="{ background: TOOTH_STATUS_COLORS[status] }" aria-hidden="true" />
          {{ copy.status[status] }}
        </button>
      </div>

      <div class="chart-stage" :class="chartClass" :data-theme="theme" :data-scheme="scheme">
        <TeethGraph
          :key="chartKey"
          :notation="notation"
          :renderer="renderer"
          :selected="selected"
          :missing="missing"
          :supernumerary="supernumerary"
          :width="560"
          :height="140"
          :class="chartClass"
          :aria-label="accessibleSummary"
          @tooth-click="handleToothClick"
          @supernumerary-click="handleSupernumeraryClick"
        />
      </div>

      <div class="live-grid" aria-live="polite">
        <div class="metric">
          <span>{{ copy.selectedFdi }}</span>
          <strong>{{ selectedFdi || "—" }}</strong>
        </div>
        <div class="metric">
          <span>{{ copy.selectedUniversal }}</span>
          <strong>{{ selectedUniversal || "—" }}</strong>
        </div>
        <div class="metric">
          <span>{{ copy.missingFdi }}</span>
          <strong>{{ missingFdi || "—" }}</strong>
        </div>
      </div>
      <p class="summary" aria-live="polite">
        <strong>{{ copy.accessibleSummary }}:</strong> {{ accessibleSummary }}
      </p>
    </section>

    <div class="two-column">
      <section class="card" aria-labelledby="supernumerary-heading">
        <h2 id="supernumerary-heading">{{ copy.supernumeraryHeading }}</h2>
        <p class="feedback" role="status" aria-live="polite">{{ supernumeraryFeedback }}</p>
        <p class="hint supernumerary-selected">
          <strong>{{ copy.supernumerarySelected }}</strong>
          {{ selectedSupernumeraryLabels.join(", ") || copy.supernumeraryEmpty }}
        </p>
      </section>

      <section class="card" aria-labelledby="presets-heading">
        <h2 id="presets-heading">{{ copy.presetsHeading }}</h2>
        <div class="preset-row">
          <button
            v-for="preset in PRESET_ORDER"
            :key="preset"
            type="button"
            class="preset-button"
            @click="applyPreset(preset)"
          >
            {{ copy.preset[preset] }}
          </button>
        </div>
        <h2 id="painted-heading" class="subheading">{{ copy.paintedHeading }}</h2>
        <p v-if="painted.length === 0" class="hint">{{ copy.paintedEmpty }}</p>
        <ul v-else class="status-list" :aria-labelledby="'painted-heading'">
          <li v-for="item in painted" :key="item.tooth" class="status-pill">
            <span class="dot" :style="{ background: TOOTH_STATUS_COLORS[item.status] }" aria-hidden="true" />
            #{{ item.tooth }} · {{ copy.status[item.status] }}
          </li>
        </ul>
      </section>
    </div>

    <section class="card" aria-labelledby="compare-heading">
      <h2 id="compare-heading">{{ copy.compareHeading }}</h2>
      <div class="compare-grid">
        <article class="compare-card">
          <h3>{{ copy.compareSvg }}</h3>
          <div class="chart-stage" :class="chartClass" :data-theme="theme" :data-scheme="scheme">
            <FdiTeethGraph
              :selected="selected"
              :missing="missing"
              :width="320"
              :height="80"
              :class="chartClass"
              :aria-label="accessibleSummary"
            />
          </div>
        </article>
        <article class="compare-card">
          <h3>{{ copy.compareCanvas }}</h3>
          <div class="chart-stage" :class="chartClass" :data-theme="theme" :data-scheme="scheme">
            <FdiTeethGraph
              :key="canvasCompareKey"
              :selected="selected"
              :missing="missing"
              renderer="canvas"
              :width="320"
              :height="80"
              :class="chartClass"
              :aria-label="accessibleSummary"
            />
          </div>
        </article>
        <article class="compare-card">
          <h3>{{ copy.compareUniversal }}</h3>
          <div class="chart-stage" :class="chartClass" :data-theme="theme" :data-scheme="scheme">
            <UniversalTeethGraph
              :selected="selected"
              :missing="missing"
              :width="320"
              :height="80"
              :class="chartClass"
              :aria-label="accessibleSummary"
              @tooth-click="handleToothClick"
            />
          </div>
        </article>
      </div>
    </section>
  </main>
</template>
