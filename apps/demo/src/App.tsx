import {
  type AnatomicalLayout,
  CHART_THEMES,
  type ChartTheme,
  type Dentition,
  type FdiTooth,
  formatToothRange,
  groupContiguousTeeth,
  isFdiTooth,
  isPrimaryTooth,
  type SupernumeraryTooth,
  TOOTH_STATUS_COLORS,
  type ToothStatus,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import dentalArchUrl from "@blueheartsworkshop/teeth-graph-3d/dental-arch.glb?url";
import { TeethGraph3D } from "@blueheartsworkshop/teeth-graph-3d/react";
import { AnatomicalTeethGraph, FdiTeethGraph, UniversalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import { type CSSProperties, useEffect, useMemo, useState } from "react";

type EditMode = "select" | "missing" | Exclude<ToothStatus, "healthy" | "missing">;
type Scheme = "system" | "light" | "dark";
type ColorName = "--tg-fg" | "--tg-bg" | "--tg-missing" | "--tg-primary";
type ChartStyle = CSSProperties & Partial<Record<ColorName, string>>;

interface ChartState {
  selected: readonly FdiTooth[];
  missing: readonly FdiTooth[];
  statuses: ToothStatusMap;
  selectedSupernumerary: readonly string[];
}

const EMPTY: ChartState = { selected: [], missing: [], statuses: {}, selectedSupernumerary: [] };

const SAMPLE_SUPERNUMERARY: readonly SupernumeraryTooth[] = [
  { id: "S1", arch: "upper", between: [11, 21], side: "palatal", kind: "conical" },
  { id: "S2", arch: "upper", near: 18, side: "distal", kind: "supplemental" },
];
const NO_SUPERNUMERARY: readonly SupernumeraryTooth[] = [];

const INITIAL_DEMO: ChartState = {
  selected: [11, 21],
  missing: [18, 48],
  statuses: {
    16: "caries",
    26: "crown",
    36: "implant",
    46: "filled",
    22: "root-canal",
  },
  selectedSupernumerary: [],
};

const COLOR_CONTROLS: ReadonlyArray<{ name: ColorName; light: string; dark: string }> = [
  { name: "--tg-fg", light: "#171717", dark: "#f5f5f5" },
  { name: "--tg-bg", light: "#ffffff", dark: "#151515" },
  { name: "--tg-missing", light: "#a12832", dark: "#ff9b9d" },
  { name: "--tg-primary", light: "#16576c", dark: "#9ddded" },
];

const STATUS_MODES: ReadonlyArray<{ id: Exclude<ToothStatus, "healthy" | "missing">; label: string }> = [
  { id: "caries", label: "Caries" },
  { id: "filled", label: "Filled" },
  { id: "crown", label: "Crown" },
  { id: "implant", label: "Implant" },
  { id: "root-canal", label: "Root canal" },
  { id: "impacted", label: "Impacted" },
  { id: "pontic", label: "Pontic" },
  { id: "retained-root", label: "Retained root" },
];

const MIXED_DENTITION: readonly FdiTooth[] = [
  ...([16, 55, 54, 53, 12, 11, 21, 22, 63, 64, 65, 26] as const),
  ...([46, 85, 84, 83, 42, 41, 31, 32, 73, 74, 75, 36] as const),
];

const PRESETS: ReadonlyArray<{
  label: string;
  dentition?: Dentition;
  apply: (dentition: Dentition) => ChartState;
}> = [
  {
    label: "Clinical case",
    dentition: "permanent",
    apply: () => INITIAL_DEMO,
  },
  {
    label: "Wisdom teeth",
    dentition: "permanent",
    apply: () => ({ ...EMPTY, selected: [18, 28, 38, 48] }),
  },
  {
    label: "Upper anterior",
    apply: (dentition) => ({
      ...EMPTY,
      selected: dentition === "primary" ? [53, 52, 51, 61, 62, 63] : [13, 12, 11, 21, 22, 23],
    }),
  },
  {
    label: "Mixed dentition",
    dentition: "mixed",
    apply: () => ({ ...EMPTY, selected: MIXED_DENTITION }),
  },
];

function resolveTooth(tooth: FdiTooth, dentition: Dentition): FdiTooth | undefined {
  if (dentition !== "primary" || isPrimaryTooth(tooth)) return tooth;
  const primary = tooth % 10 <= 5 ? tooth + 40 : undefined;
  return isFdiTooth(primary) ? primary : undefined;
}

function toggle(teeth: readonly FdiTooth[], tooth: FdiTooth): FdiTooth[] {
  return teeth.includes(tooth) ? teeth.filter((other) => other !== tooth) : [...teeth, tooth];
}

function without(teeth: readonly FdiTooth[], tooth: FdiTooth): FdiTooth[] {
  return teeth.filter((other) => other !== tooth);
}

export function App() {
  const [dentition, setDentition] = useState<Dentition>("permanent");
  const [mode, setMode] = useState<EditMode>("select");
  const [chart, setChart] = useState<ChartState>(INITIAL_DEMO);
  const [theme, setTheme] = useState<ChartTheme>("clinical");
  const [scheme, setScheme] = useState<Scheme>("system");
  const [anatomicalLayout, setAnatomicalLayout] = useState<AnatomicalLayout>("arch");
  const [jawOpen, setJawOpen] = useState(0.28);
  const [hovered3D, setHovered3D] = useState<FdiTooth | null>(null);
  const [colors, setColors] = useState<Partial<Record<ColorName, string>>>({});
  const [width, setWidth] = useState(480);
  const [height, setHeight] = useState(120);
  const [showSupernumerary, setShowSupernumerary] = useState(false);
  const { selected, missing, statuses, selectedSupernumerary } = chart;
  // Stable reference: hover re-renders must not rebuild the 3D supernumerary meshes.
  const supernumerary = useMemo(() => {
    if (!showSupernumerary) return NO_SUPERNUMERARY;
    // S2 is anchored to permanent tooth 18, which the primary chart does not contain.
    return SAMPLE_SUPERNUMERARY.filter((tooth) => dentition !== "primary" || tooth.near === undefined).map((tooth) => ({
      ...tooth,
      selected: selectedSupernumerary.includes(tooth.id),
    }));
  }, [dentition, showSupernumerary, selectedSupernumerary]);

  useEffect(() => {
    document.documentElement.dataset.scheme = scheme;
  }, [scheme]);

  function handleToothClick(clicked: FdiTooth) {
    const tooth = resolveTooth(clicked, dentition);
    if (tooth === undefined) return;
    setChart((current) => {
      if (mode === "select") {
        return {
          ...current,
          selected: toggle(current.selected, tooth),
          missing: without(current.missing, tooth),
        };
      }
      if (mode === "missing") {
        const nextStatuses = { ...current.statuses };
        delete nextStatuses[tooth];
        return {
          ...current,
          selected: without(current.selected, tooth),
          missing: toggle(current.missing, tooth),
          statuses: nextStatuses,
        };
      }
      // Status brush toggle
      const nextStatuses = { ...current.statuses };
      if (nextStatuses[tooth] === mode) {
        delete nextStatuses[tooth];
      } else {
        nextStatuses[tooth] = mode;
      }
      return {
        ...current,
        selected: without(current.selected, tooth),
        missing: without(current.missing, tooth),
        statuses: nextStatuses,
      };
    });
  }

  function handleSupernumeraryClick({ id }: SupernumeraryTooth) {
    setChart((current) => ({
      ...current,
      selectedSupernumerary: current.selectedSupernumerary.includes(id)
        ? current.selectedSupernumerary.filter((other) => other !== id)
        : [...current.selectedSupernumerary, id],
    }));
  }

  function changeDentition(next: Dentition) {
    setDentition(next);
    setChart(EMPTY);
  }

  const schemeClass = scheme === "system" ? undefined : `tg--${scheme}`;
  const style: ChartStyle = { ...colors };
  const chartProps = { selected, missing, theme, width, height, style, className: schemeClass };
  const canvasKey = `${theme}:${scheme}:${colors["--tg-fg"] ?? ""}`;

  return (
    <main>
      <header>
        <h1>teeth-graph</h1>
        <p>
          Interactive 2D Grid, 2D Anatomical Odontogram, and Blender 3D Dental Arch — all synchronized via FDI (ISO
          3950) codes.
        </p>
      </header>

      <section className="panel" aria-label="Theme presets">
        <div className="toolbar">
          <fieldset>
            <legend>Theme preset</legend>
            {CHART_THEMES.map((item) => (
              <button key={item.id} type="button" aria-pressed={theme === item.id} onClick={() => setTheme(item.id)}>
                <span
                  className="swatch"
                  style={{ background: item.previewBg, borderColor: item.previewAccent }}
                  aria-hidden="true"
                />
                {item.label}
              </button>
            ))}
          </fieldset>
        </div>
      </section>

      <section className="panel" aria-label="Chart editor">
        <div className="toolbar">
          <fieldset>
            <legend>Edit brush</legend>
            <button type="button" aria-pressed={mode === "select"} onClick={() => setMode("select")}>
              Select
            </button>
            <button type="button" aria-pressed={mode === "missing"} onClick={() => setMode("missing")}>
              Missing (×)
            </button>
            {STATUS_MODES.map((s) => (
              <button key={s.id} type="button" aria-pressed={mode === s.id} onClick={() => setMode(s.id)}>
                <span className="dot" style={{ background: TOOTH_STATUS_COLORS[s.id] }} aria-hidden="true" />
                {s.label}
              </button>
            ))}
          </fieldset>
          <fieldset>
            <legend>Dentition</legend>
            <button type="button" aria-pressed={dentition === "permanent"} onClick={() => changeDentition("permanent")}>
              Permanent
            </button>
            <button type="button" aria-pressed={dentition === "primary"} onClick={() => changeDentition("primary")}>
              Primary
            </button>
            <button type="button" aria-pressed={dentition === "mixed"} onClick={() => changeDentition("mixed")}>
              Mixed
            </button>
          </fieldset>
          <fieldset>
            <legend>Supernumerary</legend>
            <button
              type="button"
              aria-pressed={showSupernumerary}
              onClick={() => setShowSupernumerary((shown) => !shown)}
            >
              Show samples (S1, S2)
            </button>
          </fieldset>
          <fieldset>
            <legend>Presets</legend>
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  const next = preset.dentition ?? dentition;
                  setDentition(next);
                  setChart(preset.apply(next));
                }}
              >
                {preset.label}
              </button>
            ))}
            <button type="button" onClick={() => setChart(EMPTY)}>
              Clear
            </button>
          </fieldset>
        </div>
        <div className="editor">
          <FdiTeethGraph {...chartProps} onToothClick={handleToothClick} />
        </div>
      </section>

      <section className="visual-grid" aria-label="Anatomical 2D and Blender 3D views">
        <article className="panel">
          <div className="panel-head">
            <h2>2D Anatomical Odontogram</h2>
            <div className="inline-controls">
              <button
                type="button"
                aria-pressed={anatomicalLayout === "arch"}
                onClick={() => setAnatomicalLayout("arch")}
              >
                Arch
              </button>
              <button
                type="button"
                aria-pressed={anatomicalLayout === "linear"}
                onClick={() => setAnatomicalLayout("linear")}
              >
                Linear
              </button>
            </div>
          </div>
          <div className="anatomical-wrap">
            <AnatomicalTeethGraph
              layout={anatomicalLayout}
              dentition={dentition}
              theme={theme}
              selected={selected}
              missing={missing}
              statuses={statuses}
              supernumerary={supernumerary}
              className={schemeClass}
              style={style}
              width="100%"
              height={anatomicalLayout === "arch" ? 360 : 220}
              onToothClick={handleToothClick}
              onSupernumeraryClick={handleSupernumeraryClick}
            />
          </div>
        </article>

        <article className="panel">
          <div className="panel-head">
            <h2>3D Dental Arch (Blender GLB)</h2>
            <div className="inline-controls">
              <label>
                Jaw {Math.round(jawOpen * 100)}%
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={jawOpen}
                  onChange={(event) => setJawOpen(Number(event.target.value))}
                />
              </label>
            </div>
          </div>
          <TeethGraph3D
            modelUrl={dentalArchUrl}
            dentition={dentition}
            theme={theme}
            selected={selected}
            missing={missing}
            statuses={statuses}
            supernumerary={supernumerary}
            jawOpen={jawOpen}
            height={360}
            onToothClick={handleToothClick}
            onToothHover={setHovered3D}
            onSupernumeraryClick={handleSupernumeraryClick}
          />
          <p className="muted caption-note">
            Drag to orbit · Scroll to zoom · Click any tooth {hovered3D !== null ? `· Hovering FDI #${hovered3D}` : ""}
          </p>
        </article>
      </section>

      <section className="compare" aria-label="Renderer comparison">
        <figure className="panel">
          <figcaption>FDI SVG</figcaption>
          <FdiTeethGraph {...chartProps} />
        </figure>
        <figure className="panel">
          <figcaption>FDI Canvas (HiDPI)</figcaption>
          <FdiTeethGraph key={canvasKey} {...chartProps} renderer="canvas" />
        </figure>
        <figure className="panel">
          <figcaption>Universal text</figcaption>
          <UniversalTeethGraph
            selected={selected}
            missing={missing}
            theme={theme}
            style={style}
            className={schemeClass}
          />
          {selected.length === 0 && <span className="muted">Nothing selected</span>}
        </figure>
      </section>

      <section className="panel" aria-label="Output">
        <h2>Output</h2>
        <dl>
          <dt>Selected (FDI)</dt>
          <dd>{formatToothRange(selected, "FDI") || "—"}</dd>
          <dt>Selected (Universal)</dt>
          <dd>{formatToothRange(selected, "UNIVERSAL") || "—"}</dd>
          <dt>Missing (FDI)</dt>
          <dd>{formatToothRange(missing, "FDI") || "—"}</dd>
          <dt>Selected supernumerary</dt>
          <dd>{(showSupernumerary && selectedSupernumerary.join(", ")) || "—"}</dd>
          <dt>Statuses</dt>
          <dd>{Object.keys(statuses).length > 0 ? JSON.stringify(statuses) : "—"}</dd>
        </dl>
        <h3>groupContiguousTeeth(selected)</h3>
        <pre>{JSON.stringify(groupContiguousTeeth(selected))}</pre>
      </section>

      <section className="panel" aria-label="Appearance">
        <h2>Appearance</h2>
        <div className="toolbar">
          <fieldset>
            <legend>Color scheme</legend>
            {(["system", "light", "dark"] as const).map((value) => (
              <button key={value} type="button" aria-pressed={scheme === value} onClick={() => setScheme(value)}>
                {value}
              </button>
            ))}
          </fieldset>
          <fieldset>
            <legend>CSS custom properties</legend>
            {COLOR_CONTROLS.map(({ name, light, dark }) => (
              <label key={name}>
                <code>{name}</code>
                <input
                  type="color"
                  value={colors[name] ?? (scheme === "dark" ? dark : light)}
                  onChange={(event) => {
                    const { value } = event.target;
                    setColors((current) => ({ ...current, [name]: value }));
                  }}
                />
              </label>
            ))}
            <button type="button" onClick={() => setColors({})}>
              Reset colors
            </button>
          </fieldset>
          <fieldset>
            <legend>Grid size</legend>
            <label>
              Width {width}px
              <input
                type="range"
                min={160}
                max={640}
                step={20}
                value={width}
                onChange={(event) => setWidth(Number(event.target.value))}
              />
            </label>
            <label>
              Height {height}px
              <input
                type="range"
                min={40}
                max={200}
                step={10}
                value={height}
                onChange={(event) => setHeight(Number(event.target.value))}
              />
            </label>
          </fieldset>
        </div>
      </section>
    </main>
  );
}
