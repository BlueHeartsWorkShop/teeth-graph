import { CHART_THEMES } from "@blueheartsworkshop/teeth-graph";
import { AnatomicalTeethGraph, type AnatomicalTeethGraphProps } from "@blueheartsworkshop/teeth-graph-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { ClinicalStatusLegend } from "./ClinicalStatusLegend.js";
import { PALETTE_MISSING, PALETTE_STATUSES, THEME_LABELS } from "./clinical-samples.js";
import { getTranslator } from "./i18n.js";

const meta = {
  title: "Design System/Theming",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const COMPARISON_CHART = {
  layout: "arch",
  selected: [11, 21],
  missing: [48],
  statuses: { 16: "caries", 26: "implant", 36: "crown" },
  width: "100%",
  height: "auto",
} satisfies AnatomicalTeethGraphProps;

const BRAND_TOKENS = {
  "--tg-bg": "#eef9f6",
  "--tg-fg": "#123c39",
  "--tg-axis": "#43837c",
  "--tg-tooth-stroke": "#487c77",
  "--tg-selected-fill": "#0f766e",
  "--tg-selected-stroke": "#134e4a",
  "--tg-status-caries": "#be123c",
  "--tg-status-implant": "#0e7490",
} satisfies Record<`--tg-${string}`, string>;

export const AllPresets: Story = {
  render: (_, { globals }) => {
    const t = getTranslator(globals.locale);
    return (
      <section className="clinical-story">
        <h2>{t("Five presets on the same chart", "같은 차트에 적용한 5개 프리셋")}</h2>
        <div className="clinical-story__grid" style={{ "--story-card-width": "13rem" } as CSSProperties}>
          {CHART_THEMES.filter(({ id }) => id !== "default").map(({ id, previewBg, previewFg }) => (
            <figure key={id} className="clinical-story__panel" style={{ background: previewBg, color: previewFg }}>
              <figcaption>
                <strong>{t(...THEME_LABELS[id])}</strong> <code>{id}</code>
              </figcaption>
              <AnatomicalTeethGraph {...COMPARISON_CHART} theme={id} ariaLabel={t(...THEME_LABELS[id])} />
            </figure>
          ))}
        </div>
      </section>
    );
  },
};

export const LightVersusDark: Story = {
  render: (_, { globals }) => {
    const t = getTranslator(globals.locale);
    return (
      <section className="clinical-story">
        <h2>{t("Light and dark color schemes", "라이트와 다크 색상 모드")}</h2>
        <div className="clinical-story__grid">
          {[
            { scheme: "light", label: t("Light", "라이트"), background: "#ffffff", color: "#171717" },
            { scheme: "dark", label: t("Dark", "다크"), background: "#151515", color: "#f5f5f5" },
          ].map(({ scheme, label, background, color }) => (
            <figure key={scheme} className="clinical-story__panel" style={{ background, color, colorScheme: scheme }}>
              <figcaption>
                <strong>{label}</strong> <code>{`tg--${scheme}`}</code>
              </figcaption>
              <AnatomicalTeethGraph {...COMPARISON_CHART} className={`tg--${scheme}`} ariaLabel={label} />
            </figure>
          ))}
        </div>
      </section>
    );
  },
};

export const CustomCssTokenOverrides: Story = {
  render: (_, { globals }) => {
    const t = getTranslator(globals.locale);
    return (
      <section className="clinical-story">
        <h2>{t("Custom CSS token overrides", "CSS 토큰 재정의")}</h2>
        <p>
          {t(
            "Apply both chart and status tokens directly to the chart SVG. Compare the selected incisors, caries, and implant.",
            "차트 SVG에 차트 토큰과 상태 토큰을 직접 적용합니다. 선택한 절치, 우식, 임플란트의 색을 비교하세요.",
          )}
        </p>
        <div className="clinical-story__grid">
          <figure className="clinical-story__panel">
            <figcaption>{t("Clinical preset", "임상 프리셋")}</figcaption>
            <AnatomicalTeethGraph {...COMPARISON_CHART} theme="clinical" />
          </figure>
          <figure className="clinical-story__panel">
            <figcaption>{t("Clinical preset with clinic colors", "병원 색상을 적용한 임상 프리셋")}</figcaption>
            <AnatomicalTeethGraph {...COMPARISON_CHART} theme="clinical" style={BRAND_TOKENS as CSSProperties} />
          </figure>
        </div>
        <dl className="clinical-story__readout">
          {Object.entries(BRAND_TOKENS).map(([token, value]) => (
            <div key={token} className="clinical-story__token">
              <dt>
                <code>{token}</code>
              </dt>
              <dd>
                <code>{value}</code>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    );
  },
};

export const ClinicalStatusPalette: Story = {
  render: (_, { globals }) => {
    const t = getTranslator(globals.locale);
    return (
      <section className="clinical-story" style={{ maxInlineSize: 880 }}>
        <h2>{t("Nine clinical statuses", "임상 상태 9종")}</h2>
        <p>
          {t(
            "Match each FDI code in the legend to its crown on the chart. Unmarked teeth show the default healthy appearance.",
            "범례의 FDI 번호와 차트의 치관을 대조하세요. 별도 표시가 없는 치아는 기본 건전 상태입니다.",
          )}
        </p>
        <AnatomicalTeethGraph
          ariaLabel={t("Clinical status palette", "임상 상태 팔레트")}
          theme="clinical"
          statuses={PALETTE_STATUSES}
          missing={PALETTE_MISSING}
          width="100%"
          height="auto"
        />
        <ClinicalStatusLegend locale={globals.locale} withToothCodes />
      </section>
    );
  },
};
