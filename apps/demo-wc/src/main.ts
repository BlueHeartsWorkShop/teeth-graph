import {
  type ChartRenderer,
  type DentalNotation,
  describeTeethGraph,
  type FdiTooth,
  formatToothRange,
  type SupernumeraryTooth,
  TOOTH_STATUS_COLORS,
} from "@blueheartsworkshop/teeth-graph";
import { defineTeethGraph, TeethGraphElement } from "@blueheartsworkshop/teeth-graph-wc";
import {
  type Brush,
  clonePreset,
  type Locale,
  MESSAGES,
  PAINT_STATUSES,
  type PaintedStatusMap,
  PRESET_ORDER,
  PRESETS,
  type PresetKey,
  SAMPLE_SUPERNUMERARY,
  type Scheme,
  THEME_IDS,
  THEME_META,
  type ThemeId,
} from "./demo.js";
import "@blueheartsworkshop/teeth-graph-wc/styles.css";
import "./styles.css";

interface DemoState {
  locale: Locale;
  scheme: Scheme;
  theme: ThemeId;
  renderer: ChartRenderer;
  notation: DentalNotation;
  mode: Brush;
  selected: FdiTooth[];
  missing: FdiTooth[];
  statuses: PaintedStatusMap;
  selectedSupernumerary: string[];
  lastSupernumerary: { label: string; selected: boolean } | null;
}

defineTeethGraph();

const appRootElement = document.querySelector<HTMLElement>("#app");
if (!appRootElement) throw new Error("Missing #app element");
const appRoot: HTMLElement = appRootElement;

const initial = clonePreset(PRESETS.adult);
const state: DemoState = {
  locale: "en",
  scheme: "light",
  theme: "clinical",
  renderer: "svg",
  notation: "FDI",
  mode: "select",
  selected: initial.selected,
  missing: initial.missing,
  statuses: initial.statuses,
  selectedSupernumerary: initial.selectedSupernumerary,
  lastSupernumerary: null,
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getSupernumerary(): SupernumeraryTooth[] {
  return SAMPLE_SUPERNUMERARY.map((tooth) => ({
    ...tooth,
    selected: state.selectedSupernumerary.includes(tooth.id),
  }));
}

function actionButton(action: string, value: string, label: string, pressed?: boolean, className = ""): string {
  const attributes = [
    'type="button"',
    className ? `class="${className}"` : "",
    `data-action="${action}"`,
    `data-value="${value}"`,
    pressed === undefined ? "" : `aria-pressed="${pressed ? "true" : "false"}"`,
  ]
    .filter(Boolean)
    .join(" ");
  return `<button ${attributes}>${label}</button>`;
}

function chartStage(content: string): string {
  return `<div class="chart-stage" data-theme="${state.theme}" data-scheme="${state.scheme}">${content}</div>`;
}

function renderTemplate(): string {
  const copy = MESSAGES[state.locale];
  const supernumerary = getSupernumerary();
  const summary = describeTeethGraph({
    notation: state.notation,
    selected: state.selected,
    missing: state.missing,
    supernumerary,
  });
  const selectedFdi = formatToothRange(state.selected, "FDI");
  const selectedUniversal = formatToothRange(state.selected, "UNIVERSAL");
  const missingFdi = formatToothRange(state.missing, "FDI");
  const painted = Object.entries(state.statuses)
    .flatMap(([tooth, status]) => (status === undefined ? [] : [{ tooth: Number(tooth), status }]))
    .sort((a, b) => a.tooth - b.tooth);
  const selectedSupernumeraryLabels = SAMPLE_SUPERNUMERARY.filter((tooth) =>
    state.selectedSupernumerary.includes(tooth.id),
  ).map((tooth) => tooth.label ?? tooth.id);
  const feedback = state.lastSupernumerary
    ? `${state.lastSupernumerary.label} ${
        state.lastSupernumerary.selected ? copy.supernumeraryFeedbackSelected : copy.supernumeraryFeedbackDeselected
      }`
    : copy.supernumeraryHint;

  const themeButtons = THEME_IDS.map((id) => {
    const meta = THEME_META.get(id);
    const swatch = `<span class="swatch" style="background: ${meta?.previewBg ?? "#fff"}; border-color: ${meta?.previewAccent ?? "#000"}" aria-hidden="true"></span>`;
    return actionButton("theme", id, `${swatch}${escapeHtml(copy.theme[id])}`, state.theme === id);
  }).join("");
  const statusButtons = PAINT_STATUSES.map((status) => {
    const dot = `<span class="dot" style="background: ${TOOTH_STATUS_COLORS[status]}" aria-hidden="true"></span>`;
    return actionButton("brush", status, `${dot}${escapeHtml(copy.status[status])}`, state.mode === status, "chip");
  }).join("");
  const presetButtons = PRESET_ORDER.map((preset) =>
    actionButton("preset", preset, escapeHtml(copy.preset[preset]), undefined, "preset-button"),
  ).join("");
  const statusList =
    painted.length === 0
      ? `<p class="hint">${escapeHtml(copy.paintedEmpty)}</p>`
      : `<ul class="status-list" aria-labelledby="painted-heading">${painted
          .map(
            (item) =>
              `<li class="status-pill"><span class="dot" style="background: ${TOOTH_STATUS_COLORS[item.status]}" aria-hidden="true"></span>#${item.tooth} · ${escapeHtml(copy.status[item.status])}</li>`,
          )
          .join("")}</ul>`;

  return `
<main class="app-shell">
  <header class="app-header">
    <div class="brand">
      <span class="brand-mark" aria-hidden="true">🦷</span>
      <div>
        <p class="eyebrow">${escapeHtml(copy.eyebrow)}</p>
        <h1>${escapeHtml(copy.title)}</h1>
        <p class="lede">${escapeHtml(copy.subtitle)}</p>
      </div>
    </div>
    <div class="header-controls">
      <div class="segmented compact" role="group" aria-label="${escapeHtml(copy.colorMode)}">
        ${actionButton("scheme", "light", `☀ ${escapeHtml(copy.light)}`, state.scheme === "light")}
        ${actionButton("scheme", "dark", `☾ ${escapeHtml(copy.dark)}`, state.scheme === "dark")}
      </div>
      <div class="segmented compact" role="group" aria-label="${escapeHtml(copy.languageLabel)}">
        ${actionButton("locale", "en", "EN", state.locale === "en")}
        ${actionButton("locale", "ko", "한국어", state.locale === "ko")}
      </div>
    </div>
  </header>

  <section class="card controls-card" aria-label="${escapeHtml(copy.themeLabel)}">
    <div class="control-row">
      <span class="control-label">${escapeHtml(copy.themeLabel)}</span>
      <div class="segmented" role="group" aria-label="${escapeHtml(copy.themeLabel)}">${themeButtons}</div>
    </div>
    <div class="control-row">
      <span class="control-label">${escapeHtml(copy.rendererLabel)}</span>
      <div class="segmented" role="group" aria-label="${escapeHtml(copy.rendererLabel)}">
        ${actionButton("renderer", "svg", "SVG", state.renderer === "svg")}
        ${actionButton("renderer", "canvas", "Canvas", state.renderer === "canvas")}
      </div>
      <span class="control-label">${escapeHtml(copy.notationLabel)}</span>
      <div class="segmented" role="group" aria-label="${escapeHtml(copy.notationLabel)}">
        ${actionButton("notation", "FDI", "FDI", state.notation === "FDI")}
        ${actionButton("notation", "UNIVERSAL", "Universal", state.notation === "UNIVERSAL")}
      </div>
    </div>
  </section>

  <section class="card editor-card" aria-labelledby="chart-heading">
    <div class="card-head">
      <h2 id="chart-heading">${escapeHtml(copy.chartHeading)}</h2>
      <p class="hint">${escapeHtml(state.renderer === "canvas" ? copy.chartNoteCanvas : copy.chartNoteSvg)}</p>
    </div>
    <div class="chip-group" role="group" aria-label="${escapeHtml(copy.brushLabel)}">
      ${actionButton("brush", "select", escapeHtml(copy.select), state.mode === "select", "chip")}
      ${statusButtons}
    </div>
    ${chartStage(`<teeth-graph data-chart="main"></teeth-graph>`)}
    <div class="live-grid" aria-live="polite">
      <div class="metric"><span>${escapeHtml(copy.selectedFdi)}</span><strong>${escapeHtml(selectedFdi) || "—"}</strong></div>
      <div class="metric"><span>${escapeHtml(copy.selectedUniversal)}</span><strong>${escapeHtml(selectedUniversal) || "—"}</strong></div>
      <div class="metric"><span>${escapeHtml(copy.missingFdi)}</span><strong>${escapeHtml(missingFdi) || "—"}</strong></div>
    </div>
    <p class="summary" aria-live="polite"><strong>${escapeHtml(copy.accessibleSummary)}:</strong> ${escapeHtml(summary)}</p>
  </section>

  <div class="two-column">
    <section class="card" aria-labelledby="supernumerary-heading">
      <h2 id="supernumerary-heading">${escapeHtml(copy.supernumeraryHeading)}</h2>
      <p class="feedback" role="status" aria-live="polite">${escapeHtml(feedback)}</p>
      <p class="hint supernumerary-selected">
        <strong>${escapeHtml(copy.supernumerarySelected)}</strong>
        ${escapeHtml(selectedSupernumeraryLabels.join(", ") || copy.supernumeraryEmpty)}
      </p>
    </section>

    <section class="card" aria-labelledby="presets-heading">
      <h2 id="presets-heading">${escapeHtml(copy.presetsHeading)}</h2>
      <div class="preset-row">${presetButtons}</div>
      <h2 id="painted-heading" class="subheading">${escapeHtml(copy.paintedHeading)}</h2>
      ${statusList}
    </section>
  </div>

  <section class="card" aria-labelledby="compare-heading">
    <h2 id="compare-heading">${escapeHtml(copy.compareHeading)}</h2>
    <div class="compare-grid">
      <article class="compare-card">
        <h3>${escapeHtml(copy.compareSvg)}</h3>
        ${chartStage(`<teeth-graph data-chart="compare-svg"></teeth-graph>`)}
      </article>
      <article class="compare-card">
        <h3>${escapeHtml(copy.compareCanvas)}</h3>
        ${chartStage(`<teeth-graph data-chart="compare-canvas"></teeth-graph>`)}
      </article>
      <article class="compare-card">
        <h3>${escapeHtml(copy.compareUniversal)}</h3>
        ${chartStage(`<teeth-graph data-chart="compare-universal"></teeth-graph>`)}
      </article>
    </div>
  </section>
</main>`;
}

function syncCharts() {
  const supernumerary = getSupernumerary();
  const summary = describeTeethGraph({
    notation: state.notation,
    selected: state.selected,
    missing: state.missing,
    supernumerary,
  });

  for (const element of appRoot.querySelectorAll("teeth-graph")) {
    if (!(element instanceof TeethGraphElement)) continue;
    const kind = element.dataset.chart;
    if (kind === "main") {
      element.notation = state.notation;
      element.renderer = state.renderer;
      element.width = 560;
      element.height = 140;
      element.setAttribute("aria-label", summary);
      element.selected = state.selected;
      element.missing = state.missing;
      element.supernumerary = supernumerary;
      element.interactive = true;
    } else if (kind === "compare-svg") {
      element.notation = "FDI";
      element.renderer = "svg";
      element.width = 320;
      element.height = 80;
      element.setAttribute(
        "aria-label",
        describeTeethGraph({ notation: "FDI", selected: state.selected, missing: state.missing }),
      );
      element.selected = state.selected;
      element.missing = state.missing;
      element.supernumerary = [];
      element.interactive = false;
    } else if (kind === "compare-canvas") {
      element.notation = "FDI";
      element.renderer = "canvas";
      element.width = 320;
      element.height = 80;
      element.setAttribute(
        "aria-label",
        describeTeethGraph({ notation: "FDI", selected: state.selected, missing: state.missing }),
      );
      element.selected = state.selected;
      element.missing = state.missing;
      element.supernumerary = [];
      element.interactive = false;
    } else if (kind === "compare-universal") {
      element.notation = "UNIVERSAL";
      element.renderer = "svg";
      element.width = 320;
      element.height = 80;
      element.setAttribute(
        "aria-label",
        describeTeethGraph({ notation: "UNIVERSAL", selected: state.selected, missing: state.missing }),
      );
      element.selected = state.selected;
      element.missing = state.missing;
      element.supernumerary = [];
      element.interactive = true;
    }
  }
}

function render() {
  document.documentElement.lang = state.locale;
  document.documentElement.dataset.scheme = state.scheme;
  appRoot.innerHTML = renderTemplate();
  syncCharts();
}

function applyPreset(key: PresetKey) {
  const next = clonePreset(PRESETS[key]);
  state.selected = next.selected;
  state.missing = next.missing;
  state.statuses = next.statuses;
  state.selectedSupernumerary = next.selectedSupernumerary;
  state.lastSupernumerary = null;
  state.mode = "select";
}

function handleToothClick(tooth: FdiTooth) {
  if (state.mode === "select") {
    if (state.selected.includes(tooth)) {
      state.selected = state.selected.filter((item) => item !== tooth);
      const nextStatuses = { ...state.statuses };
      delete nextStatuses[tooth];
      state.statuses = nextStatuses;
    } else {
      state.selected = [...state.selected, tooth];
      state.missing = state.missing.filter((item) => item !== tooth);
      if (state.statuses[tooth] === "missing") {
        const nextStatuses = { ...state.statuses };
        delete nextStatuses[tooth];
        state.statuses = nextStatuses;
      }
    }
  } else {
    const brush = state.mode;
    if (state.statuses[tooth] === brush) {
      const nextStatuses = { ...state.statuses };
      delete nextStatuses[tooth];
      state.statuses = nextStatuses;
      state.selected = state.selected.filter((item) => item !== tooth);
      state.missing = state.missing.filter((item) => item !== tooth);
    } else {
      state.statuses = { ...state.statuses, [tooth]: brush };
      if (brush === "missing") {
        state.selected = state.selected.filter((item) => item !== tooth);
        if (!state.missing.includes(tooth)) state.missing = [...state.missing, tooth];
      } else {
        state.missing = state.missing.filter((item) => item !== tooth);
        if (!state.selected.includes(tooth)) state.selected = [...state.selected, tooth];
      }
    }
  }
  render();
}

function handleSupernumeraryClick(tooth: SupernumeraryTooth) {
  const isSelected = state.selectedSupernumerary.includes(tooth.id);
  state.selectedSupernumerary = isSelected
    ? state.selectedSupernumerary.filter((id) => id !== tooth.id)
    : [...state.selectedSupernumerary, tooth.id];
  state.lastSupernumerary = { label: tooth.label ?? tooth.id, selected: !isSelected };
  render();
}

function handleAction(action: string | undefined, value: string | undefined) {
  if (!action || !value) return;
  switch (action) {
    case "locale":
      state.locale = value as Locale;
      break;
    case "scheme":
      state.scheme = value as Scheme;
      break;
    case "theme":
      state.theme = value as ThemeId;
      break;
    case "renderer":
      state.renderer = value as ChartRenderer;
      break;
    case "notation":
      state.notation = value as DentalNotation;
      break;
    case "brush":
      state.mode = value as Brush;
      break;
    case "preset":
      applyPreset(value as PresetKey);
      break;
    default:
      return;
  }
  render();
}

appRoot.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLElement>("[data-action]");
  if (!button) return;
  handleAction(button.dataset.action, button.dataset.value);
});

appRoot.addEventListener("tooth-click", (event) => {
  const detail = (event as CustomEvent<{ tooth?: FdiTooth }>).detail;
  if (typeof detail?.tooth === "number") handleToothClick(detail.tooth);
});

appRoot.addEventListener("supernumerary-click", (event) => {
  const detail = (event as CustomEvent<{ tooth?: SupernumeraryTooth }>).detail;
  if (detail?.tooth) handleSupernumeraryClick(detail.tooth);
});

render();
