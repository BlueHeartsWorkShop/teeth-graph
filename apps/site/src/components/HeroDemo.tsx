import {
  CHART_THEMES,
  type ChartTheme,
  type Dentition,
  type FdiTooth,
  type ToothStatus,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import { lazy, Suspense, useState } from "react";
import type { Copy } from "../i18n.js";
import { GridChart } from "./GridChart.js";

const Chart3D = lazy(() => import("./Chart3D.js"));
const views = ["anatomy", "grid", "scene"] as const;
const dentitions = ["permanent", "primary", "mixed"] as const;
export const clinicalStatuses = [
  "caries",
  "filled",
  "crown",
  "implant",
  "root-canal",
  "missing",
  "impacted",
  "pontic",
  "retained-root",
] as const;
type Brush = "select" | ToothStatus;

export function toggleTooth(current: readonly FdiTooth[], tooth: FdiTooth) {
  return current.includes(tooth) ? current.filter((entry) => entry !== tooth) : [...current, tooth];
}

export function HeroDemo({ t }: { t: Copy }) {
  const [view, setView] = useState<(typeof views)[number]>("anatomy");
  const [dentition, setDentition] = useState<Dentition>("permanent");
  const [theme, setTheme] = useState<ChartTheme>("default");
  const [brush, setBrush] = useState<Brush>("select");
  const [selected, setSelected] = useState<readonly FdiTooth[]>([11, 31, 51, 71]);
  const [statuses, setStatuses] = useState<ToothStatusMap>({
    16: "filled",
    24: "caries",
    36: "implant",
    48: "missing",
    54: "filled",
    64: "caries",
  });
  const [last, setLast] = useState<{ tooth: FdiTooth; action: Brush | "deselected" }>();

  function paint(tooth: FdiTooth) {
    if (brush === "select") {
      setLast({ tooth, action: selected.includes(tooth) ? "deselected" : "select" });
      setSelected((current) => toggleTooth(current, tooth));
      return;
    }
    setSelected((current) => current.filter((entry) => entry !== tooth));
    setStatuses((current) => {
      const next = { ...current };
      if (brush === "healthy") delete next[tooth];
      else next[tooth] = brush;
      return next;
    });
    setLast({ tooth, action: brush });
  }

  const chart = { dentition, theme, selected, statuses, onToothClick: paint };
  const announcement = last
    ? `${t.hero.tooth} ${last.tooth} · ${last.action === "select" ? t.hero.selected : last.action === "deselected" ? t.hero.deselected : t.statuses[last.action]}`
    : "";

  return (
    <section className="demo-card" aria-labelledby="demo-heading">
      <div className="demo-top">
        <h2 id="demo-heading">{t.hero.demo}</h2>
        <fieldset className="segments" aria-label={t.hero.view}>
          {views.map((mode) => (
            <button key={mode} type="button" aria-pressed={view === mode} onClick={() => setView(mode)}>
              {t.hero[mode]}
            </button>
          ))}
        </fieldset>
      </div>
      <div className="demo-chart">
        {view === "anatomy" && (
          <AnatomicalTeethGraph {...chart} width="100%" height="100%" ariaLabel={t.hero.anatomy} />
        )}
        {view === "grid" && (
          <div className="demo-grid">
            {dentition !== "primary" && <GridChart {...chart} label={`${t.hero.grid} · ${t.dentitions.permanent}`} />}
            {dentition !== "permanent" && (
              <GridChart {...chart} primary label={`${t.hero.grid} · ${t.dentitions.primary}`} />
            )}
          </div>
        )}
        {view === "scene" && (
          <Suspense
            fallback={
              <p role="status" className="scene-message">
                {t.hero.loading}
              </p>
            }
          >
            <Chart3D
              {...chart}
              height="100%"
              ariaLabel={t.hero.scene}
              fallback={
                <p role="status" className="scene-message">
                  {t.hero.threeUnavailable}
                </p>
              }
            />
          </Suspense>
        )}
      </div>
      <div className="demo-controls">
        <label>
          {t.hero.dentition}
          <select
            aria-label={t.hero.dentition}
            value={dentition}
            onChange={(event) => setDentition(event.target.value as Dentition)}
          >
            {dentitions.map((item) => (
              <option value={item} key={item}>
                {t.dentitions[item]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t.hero.preset}
          <select
            aria-label={t.hero.preset}
            value={theme}
            onChange={(event) => setTheme(event.target.value as ChartTheme)}
          >
            {CHART_THEMES.map(({ id }) => (
              <option value={id} key={id}>
                {t.presets[id]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t.hero.brush}
          <select aria-label={t.hero.brush} value={brush} onChange={(event) => setBrush(event.target.value as Brush)}>
            <option value="select">{t.hero.select}</option>
            {clinicalStatuses.map((status) => (
              <option value={status} key={status}>
                {t.statuses[status]}
              </option>
            ))}
            <option value="healthy">{t.hero.clearStatus}</option>
          </select>
        </label>
      </div>
      <p className="demo-hint">
        {view === "scene"
          ? t.hero.orbit
          : view === "grid" && dentition === "mixed"
            ? t.hero.gridNote
            : t.hero.instruction}
      </p>
      <output className="sr-only">{announcement}</output>
    </section>
  );
}
