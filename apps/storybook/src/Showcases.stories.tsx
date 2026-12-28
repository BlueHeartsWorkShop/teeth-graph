import {
  CHART_THEMES,
  type FdiTooth,
  formatToothRange,
  type SupernumeraryTooth,
} from "@blueheartsworkshop/teeth-graph";
import { AnatomicalTeethGraph, type AnatomicalTeethGraphProps } from "@blueheartsworkshop/teeth-graph-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ClinicalStatusLegend } from "./ClinicalStatusLegend.js";
import { EXTRA_TEETH } from "./clinical-samples.js";
import { getTranslator } from "./i18n.js";

const meta = {
  title: "Clinical/Showcases",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

interface Scenario {
  title: readonly [string, string];
  notes: readonly [string, string];
  chart: Pick<
    AnatomicalTeethGraphProps,
    "theme" | "layout" | "dentition" | "notation" | "statuses" | "missing" | "supernumerary"
  >;
}

function ScenarioChart({ scenario, locale }: { scenario: Scenario; locale: unknown }) {
  const t = getTranslator(locale);
  const [selected, setSelected] = useState<FdiTooth[]>([]);
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const { chart } = scenario;
  const theme = CHART_THEMES.find(({ id }) => id === chart.theme);
  const supernumerary = chart.supernumerary?.map((tooth) => ({ ...tooth, selected: extraIds.includes(tooth.id) }));
  const statuses = [
    ...Object.values(chart.statuses ?? {}),
    ...(chart.missing?.length ? (["missing"] as const) : []),
    ...(supernumerary ?? []).flatMap(({ status }) => (status ? [status] : [])),
  ];
  const empty = t("None", "없음");

  function selectTooth(tooth: FdiTooth) {
    setSelected((current) =>
      current.includes(tooth) ? current.filter((item) => item !== tooth) : [...current, tooth],
    );
  }

  function selectExtra({ id }: SupernumeraryTooth) {
    setExtraIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <article className="clinical-story" style={{ maxInlineSize: 880 }}>
      <header className="clinical-story__heading">
        <h2>{t(...scenario.title)}</h2>
        <p>{t(...scenario.notes)}</p>
        <p>{t("Select teeth with a click or with Tab and Enter.", "치아를 클릭하거나 Tab과 Enter로 선택하세요.")}</p>
      </header>
      <section className="clinical-story__panel" style={{ background: theme?.previewBg, color: theme?.previewFg }}>
        <AnatomicalTeethGraph
          {...chart}
          ariaLabel={t(...scenario.title)}
          width="100%"
          height="auto"
          selected={selected}
          supernumerary={supernumerary}
          onToothClick={selectTooth}
          onSupernumeraryClick={chart.supernumerary ? selectExtra : undefined}
        />
        <ClinicalStatusLegend locale={locale} statuses={statuses} />
      </section>
      <div role="status">
        <strong>{t("Selected", "선택 치아")}</strong>{" "}
        {[formatToothRange(selected, chart.notation), ...extraIds].filter(Boolean).join(" · ") || empty}
      </div>
    </article>
  );
}

function scenarioStory(scenario: Scenario): Story {
  return {
    name: scenario.title[0],
    render: (_, { globals }) => <ScenarioChart scenario={scenario} locale={globals.locale} />,
  };
}

export const AdultRestorativeAndImplantPlan = scenarioStory({
  title: ["Adult Restorative & Implant Plan", "성인 수복 및 임플란트 계획"],
  notes: [
    "Review the upper-left bridge at 24–26, the root canal at 36, and the implant at 46 before recording follow-up sites.",
    "추적 관찰 부위를 기록하기 전에 상악 좌측 24–26번 브리지, 36번 근관치료, 46번 임플란트를 확인합니다.",
  ],
  chart: {
    theme: "clinical",
    statuses: { 16: "filled", 24: "crown", 25: "pontic", 26: "crown", 36: "root-canal", 46: "implant" },
    missing: [18, 48],
  },
});

export const PediatricMixedDentition = scenarioStory({
  title: ["Pediatric Mixed Dentition", "소아 혼합 치열"],
  notes: [
    "Compare the erupting permanent incisors with the primary arch. Review caries at 54 and the filling at 75.",
    "맹출 중인 영구 절치와 유치열을 비교하고 54번 우식과 75번 충전을 확인합니다.",
  ],
  chart: {
    theme: "pediatric",
    dentition: "mixed",
    statuses: { 54: "caries", 75: "filled" },
    missing: [51, 61, 71, 81],
  },
});

export const SupernumeraryAndOrthodonticCase = scenarioStory({
  title: ["Supernumerary & Orthodontic Case", "과잉치 및 교정 증례"],
  notes: [
    "Inspect the palatal mesiodens (S1) between 11 and 21 and the impacted upper-left canine (23).",
    "11번과 21번 사이 구개측 정중과잉치(S1)와 상악 좌측 매복 견치(23번)를 확인합니다.",
  ],
  chart: { theme: "clinical", statuses: { 23: "impacted" }, supernumerary: [EXTRA_TEETH[0]] },
});

export const RadiologyDarkReview = scenarioStory({
  title: ["Radiology Dark Review", "영상 판독용 다크 차트"],
  notes: [
    "Use the dark chart beside the radiograph to flag the impacted third molars at 28 and 38 and the retained root at 47.",
    "방사선 영상 옆에 다크 차트를 두고 28번과 38번 매복 사랑니, 47번 잔존 치근을 표시합니다.",
  ],
  chart: { theme: "radiology", statuses: { 28: "impacted", 38: "impacted", 47: "retained-root" }, missing: [18] },
});

export const PrintPaperChart = scenarioStory({
  title: ["Print/Paper Chart", "인쇄용 치아 차트"],
  notes: [
    "Use the linear Universal chart for a referral handoff. The text legend identifies the restoration and missing sites.",
    "의뢰서에는 직선형 Universal 차트를 사용합니다. 텍스트 범례에서 수복 부위와 결손 부위를 확인할 수 있습니다.",
  ],
  chart: { theme: "paper", layout: "linear", notation: "UNIVERSAL", statuses: { 26: "crown" }, missing: [18, 48] },
});
