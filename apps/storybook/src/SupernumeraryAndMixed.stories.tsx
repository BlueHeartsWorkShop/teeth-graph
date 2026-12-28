import type { AnatomicalLayout, SupernumeraryTooth } from "@blueheartsworkshop/teeth-graph";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { EXTRA_TEETH } from "./clinical-samples.js";
import "./clinical-stories.css";
import { getTranslator } from "./i18n.js";

const meta = {
  title: "Clinical/Supernumerary and Mixed Dentition",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const MixedArchAndLinear: Story = {
  render: (_, { globals }) => {
    const t = getTranslator(globals.locale);
    return (
      <section className="clinical-story">
        <h2>{t("Mixed dentition in two layouts", "두 가지 혼합 치열 배치")}</h2>
        <p>
          {t(
            "The same permanent and primary records appear in both views. Primary teeth 51 and 61 are marked missing.",
            "두 배치에 같은 영구치 및 유치 기록을 표시합니다. 51번과 61번 유치는 결손으로 표시됩니다.",
          )}
        </p>
        <div className="clinical-story__grid">
          {(["arch", "linear"] as const).map((layout) => {
            const label = layout === "arch" ? t("Curved arch", "곡선형 치열궁") : t("Linear rows", "직선형 치열");
            return (
              <figure key={layout} className="clinical-story__panel">
                <figcaption>{label}</figcaption>
                <AnatomicalTeethGraph
                  ariaLabel={label}
                  layout={layout}
                  dentition="mixed"
                  theme="pediatric"
                  missing={[51, 61]}
                  statuses={{ 16: "filled", 54: "caries", 75: "crown" }}
                  width="100%"
                  height="auto"
                />
              </figure>
            );
          })}
        </div>
      </section>
    );
  },
};

type SampleTooth = (typeof EXTRA_TEETH)[number];

function placement(tooth: SampleTooth) {
  return `${"between" in tooth ? `between [${tooth.between.join(", ")}]` : `near ${tooth.near}`} · ${tooth.side}`;
}

function PlacementInspector({ locale }: { locale: unknown }) {
  const t = getTranslator(locale);
  const [layout, setLayout] = useState<AnatomicalLayout>("arch");
  const [picked, setPicked] = useState<SupernumeraryTooth>();
  const supernumerary = EXTRA_TEETH.map((tooth) => ({ ...tooth, selected: tooth.id === picked?.id }));

  return (
    <section className="clinical-story" style={{ maxInlineSize: 880 }}>
      <h2>{t("Supernumerary placement and morphology", "과잉치 위치와 형태")}</h2>
      <p>
        {t(
          "Activate an extra tooth on the chart to inspect the object returned by onSupernumeraryClick.",
          "차트의 과잉치를 선택하면 onSupernumeraryClick이 전달한 객체를 확인할 수 있습니다.",
        )}
      </p>
      <div className="clinical-story__controls">
        <label>
          {t("Layout", "배치")}
          <select value={layout} onChange={(event) => setLayout(event.currentTarget.value as AnatomicalLayout)}>
            <option value="arch">{t("Arch", "치열궁")}</option>
            <option value="linear">{t("Linear", "직선형")}</option>
          </select>
        </label>
      </div>
      <AnatomicalTeethGraph
        ariaLabel={t("Mixed dentition with four supernumerary teeth", "과잉치 4개를 포함한 혼합 치열")}
        layout={layout}
        dentition="mixed"
        theme="clinical"
        width="100%"
        height="auto"
        supernumerary={supernumerary}
        onSupernumeraryClick={setPicked}
      />
      <dl className="clinical-story__readout">
        {EXTRA_TEETH.map((tooth) => (
          <div key={tooth.id} className="clinical-story__token">
            <dt>{tooth.label}</dt>
            <dd>
              <code>{tooth.kind}</code> · <code>{placement(tooth)}</code>
            </dd>
          </div>
        ))}
      </dl>
      <section className="clinical-story__panel">
        <h3>
          <code>onSupernumeraryClick</code>
        </h3>
        <div role="status">
          {picked ? (
            <pre>{JSON.stringify(picked, null, 2)}</pre>
          ) : (
            t("No extra tooth selected.", "선택한 과잉치가 없습니다.")
          )}
        </div>
      </section>
    </section>
  );
}

export const PlacementAndClickReadout: Story = {
  render: (_, { globals }) => <PlacementInspector locale={globals.locale} />,
};
