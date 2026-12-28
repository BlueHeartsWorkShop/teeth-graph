import {
  CHART_THEMES,
  type ChartTheme,
  type FdiTooth,
  getThemeClassName,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { CopyButton } from "../components/CopyButton.js";
import { GridChart } from "../components/GridChart.js";
import { clinicalStatuses, toggleTooth } from "../components/HeroDemo.js";
import type { Copy } from "../i18n.js";

const presets = CHART_THEMES.filter(({ id }) => id !== "default");
const schemes = ["light", "dark"] as const;
type Scheme = (typeof schemes)[number];
const tokens = [
  "--tg-bg",
  "--tg-fg",
  "--tg-axis",
  "--tg-primary",
  "--tg-hover-bg",
  "--tg-focus-ring",
  "--tg-tooth-fill",
  "--tg-tooth-stroke",
  "--tg-gum-stroke",
  "--tg-selected-fill",
  "--tg-selected-stroke",
] as const;
type Token = (typeof tokens)[number] | `--tg-status-${(typeof clinicalStatuses)[number]}`;
type Colors = Partial<Record<Token, string>>;
const statusTokens = clinicalStatuses.map((status) => `--tg-status-${status}` as const);
const allTokens = [...tokens, ...statusTokens];
const sample: ToothStatusMap = {
  16: "caries",
  15: "filled",
  14: "crown",
  13: "implant",
  23: "root-canal",
  24: "missing",
  25: "impacted",
  26: "pontic",
  27: "retained-root",
};
const initialSelection: readonly FdiTooth[] = [11, 21, 36, 46];

// Presets define fixed palettes. In the opposite mode, tint neutral roles with
// the preset accent while retaining the original clinical status colors.
const oppositeSurfaces: Partial<Record<Token, readonly [string, string, number]>> = {
  "--tg-bg": ["#f8fafc", "#0f172a", 0.09],
  "--tg-fg": ["#111827", "#f8fafc", 0.07],
  "--tg-hover-bg": ["#e2e8f0", "#263449", 0.25],
  "--tg-tooth-fill": ["#ffffff", "#182338", 0.12],
  "--tg-tooth-stroke": ["#475569", "#a8b7cf", 0.24],
  "--tg-gum-stroke": ["#cbd5e1", "#475569", 0.22],
  "--tg-axis": ["#334155", "#dbeafe", 0.45],
  "--tg-primary": ["#25354d", "#f1f5f9", 0.5],
  "--tg-focus-ring": ["#1e293b", "#e2e8f0", 0.5],
  "--tg-selected-stroke": ["#1e293b", "#f8fafc", 0.34],
};

function mixHex(base: string, accent: string, amount: number) {
  return `#${[1, 3, 5]
    .map((offset) => {
      const from = Number.parseInt(base.slice(offset, offset + 2), 16);
      const to = Number.parseInt(accent.slice(offset, offset + 2), 16);
      return Math.round(from + (to - from) * amount)
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;
}

export function ThemeBuilderPage({ t }: { t: Copy }) {
  const [preset, setPreset] = useState<ChartTheme>("clinical");
  const [scheme, setScheme] = useState<Scheme>("light");
  const [base, setBase] = useState<Colors>({});
  const [overrides, setOverrides] = useState<Colors>({});
  const [selected, setSelected] = useState(initialSelection);
  const source = useRef<HTMLSpanElement>(null);
  const metadata = presets.find(({ id }) => id === preset);

  useLayoutEffect(() => {
    if (!source.current || !metadata) return;
    const computed = getComputedStyle(source.current);
    const palette: Colors = {};
    for (const token of allTokens) {
      const surface = oppositeSurfaces[token];
      const libraryToken = token === "--tg-status-missing" ? "--tg-missing" : token;
      palette[token] =
        surface && metadata.colorScheme !== scheme
          ? mixHex(surface[scheme === "light" ? 0 : 1], metadata.previewAccent, surface[2])
          : computed.getPropertyValue(libraryToken).trim();
    }
    setBase(palette);
  }, [metadata, scheme]);

  function changePreset(value: ChartTheme) {
    const next = presets.find(({ id }) => id === value);
    if (!next) return;
    setPreset(value);
    setScheme(next.colorScheme === "dark" ? "dark" : "light");
    setOverrides({});
  }

  const colors = { ...base, ...overrides };
  // The chart stylesheet consumes --tg-missing for the dashed crown and cross.
  const missingAlias = "var(--tg-status-missing)";
  const style: CSSProperties = { ...colors, colorScheme: scheme, ...{ "--tg-missing": missingAlias } };
  const css = [
    ".my-teeth-theme {",
    `  color-scheme: ${scheme};`,
    ...allTokens.map((token) => `  ${token}: ${colors[token]};`),
    `  --tg-missing: ${missingAlias};`,
    "}",
  ].join("\n");

  function pickers(entries: readonly Token[], name: (token: Token) => string) {
    return (
      <div className="token-list">
        {entries.map((token) => (
          <label key={token} className="token-row">
            <input
              type="color"
              value={colors[token] ?? "#000000"}
              onChange={(event) => setOverrides((current) => ({ ...current, [token]: event.target.value }))}
            />
            <span>
              <strong>{name(token)}</strong>
              <code>{token}</code>
            </span>
            <code className="hex-value">{colors[token]}</code>
          </label>
        ))}
      </div>
    );
  }

  function activate(tooth: FdiTooth) {
    setSelected((current) => toggleTooth(current, tooth));
  }

  return (
    <div className="page-width builder-page">
      <span ref={source} className={`tg ${getThemeClassName(preset)}`} hidden />
      <header className="page-heading">
        <h1>{t.builder.title}</h1>
        <p>{t.builder.description}</p>
      </header>
      <div className="builder-toolbar">
        <label>
          {t.builder.base}
          <select
            aria-label={t.builder.base}
            value={preset}
            onChange={(event) => changePreset(event.target.value as ChartTheme)}
          >
            {presets.map(({ id }) => (
              <option key={id} value={id}>
                {t.presets[id]}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="segments" aria-label={t.builder.appearance}>
          {schemes.map((mode) => (
            <button key={mode} type="button" aria-pressed={scheme === mode} onClick={() => setScheme(mode)}>
              {t.builder[mode]}
            </button>
          ))}
        </fieldset>
        <div className="builder-actions">
          <button type="button" className="button" onClick={() => setOverrides({})}>
            {t.builder.reset}
          </button>
          <CopyButton t={t} value={css} label={t.builder.copy} />
        </div>
      </div>

      <section className="preview-section" aria-labelledby="preview-heading">
        <h2 id="preview-heading">{t.builder.preview}</h2>
        <p>{t.builder.previewHint}</p>
        <div className="preview-pair">
          <figure>
            <figcaption>{t.hero.anatomy}</figcaption>
            <div className="preview-chart" style={style}>
              <AnatomicalTeethGraph
                width="100%"
                height="100%"
                selected={selected}
                statuses={sample}
                missing={[24]}
                style={style}
                onToothClick={activate}
                ariaLabel={t.hero.anatomy}
              />
            </div>
          </figure>
          <figure>
            <figcaption>{t.hero.grid}</figcaption>
            <div className="preview-chart" style={style}>
              <GridChart
                selected={selected}
                statuses={sample}
                style={style}
                label={t.hero.grid}
                onToothClick={activate}
              />
            </div>
          </figure>
        </div>
      </section>

      <div className="token-groups">
        <section>
          <h2>{t.builder.core}</h2>
          {pickers(tokens, (token) => t.builder.tokens[token as (typeof tokens)[number]])}
        </section>
        <section>
          <h2>{t.builder.statuses}</h2>
          {pickers(
            statusTokens,
            (token) => t.statuses[token.slice("--tg-status-".length) as (typeof clinicalStatuses)[number]],
          )}
        </section>
      </div>
      <section className="css-output">
        <h2>{t.builder.output}</h2>
        <div className="code-block">
          <pre>
            <code>{css}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
