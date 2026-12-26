import {
  type Dentition,
  type FdiTooth,
  formatToothRange,
  groupContiguousTeeth,
  isFdiTooth,
  isPrimaryTooth,
} from "@blueheartsworkshop/teeth-graph";
import { FdiTeethGraph, UniversalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import { type CSSProperties, useEffect, useState } from "react";

type EditMode = "select" | "missing";
type Scheme = "system" | "light" | "dark";
type ColorName = "--tg-fg" | "--tg-bg" | "--tg-missing" | "--tg-primary";
type ChartStyle = CSSProperties & Partial<Record<ColorName, string>>;

interface ChartState {
  selected: readonly FdiTooth[];
  missing: readonly FdiTooth[];
}

const EMPTY: ChartState = { selected: [], missing: [] };

const COLOR_CONTROLS: ReadonlyArray<{ name: ColorName; light: string; dark: string }> = [
  { name: "--tg-fg", light: "#171717", dark: "#f5f5f5" },
  { name: "--tg-bg", light: "#ffffff", dark: "#151515" },
  { name: "--tg-missing", light: "#a12832", dark: "#ff9b9d" },
  { name: "--tg-primary", light: "#16576c", dark: "#9ddded" },
];

const MIXED_DENTITION: readonly FdiTooth[] = [
  ...([16, 55, 54, 53, 12, 11, 21, 22, 63, 64, 65, 26] as const),
  ...([46, 85, 84, 83, 42, 41, 31, 32, 73, 74, 75, 36] as const),
];

const PRESETS: ReadonlyArray<{
  label: string;
  /** Dentition the preset switches to. Without it, the current one is kept. */
  dentition?: Dentition;
  teeth: (dentition: Dentition) => readonly FdiTooth[];
}> = [
  { label: "Wisdom teeth", dentition: "permanent", teeth: () => [18, 28, 38, 48] },
  {
    label: "Upper anterior",
    teeth: (dentition) => (dentition === "primary" ? [53, 52, 51, 61, 62, 63] : [13, 12, 11, 21, 22, 23]),
  },
  { label: "Mixed dentition", dentition: "permanent", teeth: () => MIXED_DENTITION },
];

/** Empty cells report permanent teeth, so primary mode maps positions 1-5 to the matching primary tooth. */
function resolveTooth(tooth: FdiTooth, dentition: Dentition): FdiTooth | undefined {
  if (dentition === "permanent" || isPrimaryTooth(tooth)) return tooth;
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
  const [chart, setChart] = useState<ChartState>(EMPTY);
  const [scheme, setScheme] = useState<Scheme>("system");
  const [colors, setColors] = useState<Partial<Record<ColorName, string>>>({});
  const [width, setWidth] = useState(480);
  const [height, setHeight] = useState(120);
  const { selected, missing } = chart;

  useEffect(() => {
    document.documentElement.dataset.scheme = scheme;
  }, [scheme]);

  function handleToothClick(clicked: FdiTooth) {
    const tooth = resolveTooth(clicked, dentition);
    if (tooth === undefined) return;
    setChart((current) =>
      mode === "select"
        ? { selected: toggle(current.selected, tooth), missing: without(current.missing, tooth) }
        : { selected: without(current.selected, tooth), missing: toggle(current.missing, tooth) },
    );
  }

  function changeDentition(next: Dentition) {
    setDentition(next);
    setChart(EMPTY);
  }

  const themeClass = scheme === "system" ? undefined : `tg--${scheme}`;
  const style: ChartStyle = { ...colors };
  const chartProps = { selected, missing, width, height, style, className: themeClass };
  // Canvas reads its color when it is painted, so remount it when the theme changes.
  const canvasKey = `${scheme}:${colors["--tg-fg"] ?? ""}`;

  return (
    <main>
      <header>
        <h1>teeth-graph</h1>
        <p>Click a cell to edit the chart. Teeth are stored as FDI (ISO 3950) codes.</p>
      </header>

      <section className="panel" aria-label="Chart editor">
        <div className="toolbar">
          <fieldset>
            <legend>Edit mode</legend>
            <button type="button" aria-pressed={mode === "select"} onClick={() => setMode("select")}>
              Select
            </button>
            <button type="button" aria-pressed={mode === "missing"} onClick={() => setMode("missing")}>
              Mark missing
            </button>
          </fieldset>
          <fieldset>
            <legend>Dentition</legend>
            <button type="button" aria-pressed={dentition === "permanent"} onClick={() => changeDentition("permanent")}>
              Permanent
            </button>
            <button type="button" aria-pressed={dentition === "primary"} onClick={() => changeDentition("primary")}>
              Primary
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
                  setChart({ selected: preset.teeth(next), missing: [] });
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
          <UniversalTeethGraph selected={selected} missing={missing} style={style} className={themeClass} />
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
          <dt>Missing (Universal)</dt>
          <dd>{formatToothRange(missing, "UNIVERSAL") || "—"}</dd>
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
            <legend>Size</legend>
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
