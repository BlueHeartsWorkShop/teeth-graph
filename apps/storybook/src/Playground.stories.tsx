import {
  CHART_THEMES,
  type ChartTheme,
  DENTAL_ARCHES,
  type DentalNotation,
  type Dentition,
  describeTeethGraph,
  type FdiTooth,
  formatToothRange,
  isPrimaryTooth,
  type ToothStatus,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ClinicalStatusLegend } from "./ClinicalStatusLegend.js";
import { CLINICAL_PALETTE, THEME_LABELS } from "./clinical-samples.js";
import { getTranslator } from "./i18n.js";

const meta = {
  title: "Clinical/Playground",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;
type Brush = (typeof CLINICAL_PALETTE)[number]["status"] | "clear" | "select";

const ALL_TEETH = Object.values(DENTAL_ARCHES).flat();
const INITIAL_STATUSES: ToothStatusMap = { 16: "filled", 26: "crown", 48: "missing", 65: "caries" };

function Workbench({ locale }: { locale: unknown }) {
  const t = getTranslator(locale);
  const [brush, setBrush] = useState<Brush>("caries");
  const [dentition, setDentition] = useState<Dentition>("permanent");
  const [notation, setNotation] = useState<DentalNotation>("FDI");
  const [theme, setTheme] = useState<ChartTheme>("clinical");
  const [dark, setDark] = useState(false);
  const [statuses, setStatuses] = useState<ToothStatusMap>(INITIAL_STATUSES);
  const [selection, setSelection] = useState<FdiTooth[]>([]);
  const [lastTooth, setLastTooth] = useState<FdiTooth>();

  const teeth = ALL_TEETH.filter(
    (tooth) => dentition === "mixed" || isPrimaryTooth(tooth) === (dentition === "primary"),
  );
  const selected = teeth.filter((tooth) => selection.includes(tooth));
  const missing = teeth.filter((tooth) => statuses[tooth] === "missing");
  const chartStatuses = Object.fromEntries(
    teeth.flatMap((tooth) => {
      const status = statuses[tooth];
      return status && status !== "missing" ? [[tooth, status] as const] : [];
    }),
  );
  const lastStatus = lastTooth === undefined ? undefined : statuses[lastTooth];
  const statusLabel = (value: ToothStatus | undefined) => {
    const entry = CLINICAL_PALETTE.find(({ status }) => status === value);
    return entry ? t(entry.en, entry.ko) : t("Healthy", "건전");
  };
  const empty = t("None", "없음");

  function activateTooth(tooth: FdiTooth) {
    setLastTooth(tooth);
    if (brush === "select") {
      setSelection((current) =>
        current.includes(tooth) ? current.filter((item) => item !== tooth) : [...current, tooth],
      );
      return;
    }

    setSelection((current) => current.filter((item) => item !== tooth));
    setStatuses((current) => {
      const next = { ...current };
      if (brush === "clear") delete next[tooth];
      else next[tooth] = brush;
      return next;
    });
  }

  function resetChart() {
    setStatuses(INITIAL_STATUSES);
    setSelection([]);
    setLastTooth(undefined);
  }

  return (
    <section
      className={`clinical-story clinical-story__panel${dark ? " clinical-story--dark" : ""}`}
      style={{ maxInlineSize: 960 }}
    >
      <header className="clinical-story__heading">
        <h2>{t("Clinical charting workbench", "임상 차팅 워크벤치")}</h2>
        <p>
          {t(
            "Choose a brush, then click a tooth or activate it with Enter or Space. Use Select to build a tooth range.",
            "브러시를 선택한 후 치아를 클릭하거나 Enter 또는 Space를 누르세요. 선택 도구로 치아 범위를 만들 수 있습니다.",
          )}
        </p>
      </header>
      <div className="clinical-story__controls">
        <label>
          {t("Brush", "브러시")}
          <select value={brush} onChange={(event) => setBrush(event.currentTarget.value as Brush)}>
            {CLINICAL_PALETTE.map(({ status, en, ko }) => (
              <option key={status} value={status}>
                {t(en, ko)}
              </option>
            ))}
            <option value="clear">{t("Clear status", "상태 지우기")}</option>
            <option value="select">{t("Select tooth", "치아 선택")}</option>
          </select>
        </label>
        <label>
          {t("Dentition", "치열")}
          <select value={dentition} onChange={(event) => setDentition(event.currentTarget.value as Dentition)}>
            <option value="permanent">{t("Permanent", "영구치")}</option>
            <option value="primary">{t("Primary", "유치")}</option>
            <option value="mixed">{t("Mixed", "혼합")}</option>
          </select>
        </label>
        <label>
          {t("Notation", "표기법")}
          <select value={notation} onChange={(event) => setNotation(event.currentTarget.value as DentalNotation)}>
            <option value="FDI">FDI</option>
            <option value="UNIVERSAL">Universal</option>
          </select>
        </label>
        <label>
          {t("Theme", "테마")}
          <select value={theme} onChange={(event) => setTheme(event.currentTarget.value as ChartTheme)}>
            {CHART_THEMES.map(({ id }) => (
              <option key={id} value={id}>
                {t(...THEME_LABELS[id])}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={dark} onChange={(event) => setDark(event.currentTarget.checked)} />
          {t("Dark mode", "다크 모드")}
        </label>
        <button type="button" onClick={resetChart}>
          {t("Reset chart", "차트 초기화")}
        </button>
      </div>
      <AnatomicalTeethGraph
        ariaLabel={t("Editable dental chart", "편집 가능한 치아 차트")}
        className="clinical-story__chart"
        dentition={dentition}
        notation={notation}
        theme={theme}
        selected={selected}
        missing={missing}
        statuses={chartStatuses}
        onToothClick={activateTooth}
        width="100%"
        height="auto"
      />
      <ClinicalStatusLegend locale={locale} />
      <section className="clinical-story__panel">
        <h3>{t("Live chart output", "실시간 차트 출력")}</h3>
        <div role="status">
          {lastTooth !== undefined && teeth.includes(lastTooth)
            ? `${formatToothRange([lastTooth], notation)} · ${statusLabel(lastStatus)}`
            : t("Activate a tooth to inspect its status.", "치아를 선택해 상태를 확인하세요.")}
        </div>
        <dl className="clinical-story__readout">
          <div className="clinical-story__token">
            <dt>
              <code>describeTeethGraph</code>
            </dt>
            <dd lang="en">{describeTeethGraph({ notation, selected, missing })}</dd>
          </div>
          <div className="clinical-story__token">
            <dt>{t("Selected range", "선택 범위")}</dt>
            <dd>
              <code>{formatToothRange(selected, notation) || empty}</code>
            </dd>
          </div>
          <div className="clinical-story__token">
            <dt>{t("Missing range", "결손 범위")}</dt>
            <dd>
              <code>{formatToothRange(missing, notation) || empty}</code>
            </dd>
          </div>
          {CLINICAL_PALETTE.filter(({ status }) => status !== "missing").map(({ status, en, ko }) => {
            const range = formatToothRange(
              teeth.filter((tooth) => statuses[tooth] === status),
              notation,
            );
            if (!range) return null;
            return (
              <div key={status} className="clinical-story__token">
                <dt>{t(en, ko)}</dt>
                <dd>
                  <code>{range}</code>
                </dd>
              </div>
            );
          })}
        </dl>
      </section>
    </section>
  );
}

export const ChartingWorkbench: Story = {
  render: (_, { globals }) => <Workbench locale={globals.locale} />,
};
