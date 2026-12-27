import {
  CHART_THEMES,
  type ChartTheme,
  type FdiTooth,
  formatToothRange,
  getThemeClassName,
  type SupernumeraryTooth,
  type ToothStatus,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import { AnatomicalTeethGraph, type AnatomicalTeethGraphProps } from "@blueheartsworkshop/teeth-graph-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type CSSProperties, useState } from "react";
import { translate } from "./i18n.js";

const SAMPLE_STATUSES: ToothStatusMap = {
  16: "caries",
  22: "root-canal",
  26: "crown",
  36: "implant",
  46: "filled",
};

// Around age 9: first molars and incisors have erupted; primary canines and molars remain.
const MIXED_MISSING: FdiTooth[] = [
  18, 17, 15, 14, 13, 23, 24, 25, 27, 28, 38, 37, 35, 34, 33, 43, 44, 45, 47, 48, 51, 52, 61, 62, 71, 72, 81, 82,
];

const SAMPLE_SUPERNUMERARY: SupernumeraryTooth[] = [
  { id: "S1", arch: "upper", between: [11, 21], side: "palatal", kind: "conical" },
  { id: "S2", arch: "upper", near: 18, side: "distal", kind: "supplemental" },
];

const meta = {
  title: "Components/AnatomicalTeethGraph",
  component: AnatomicalTeethGraph,
  tags: ["autodocs"],
  argTypes: {
    layout: {
      control: "inline-radio",
      options: ["arch", "linear"],
      description: "2D anatomical geometry layout (horseshoe arch or crown+root linear row).",
    },
    dentition: {
      control: "inline-radio",
      options: ["permanent", "primary", "mixed"],
      description: "32 permanent teeth, 20 primary teeth, or both (mixed).",
    },
    notation: {
      control: "inline-radio",
      options: ["FDI", "UNIVERSAL"],
      description: "Displayed tooth code notation.",
    },
    theme: {
      control: "select",
      options: ["default", "clinical", "radiology", "pediatric", "high-contrast", "paper"] satisfies ChartTheme[],
      description: "Built-in theme preset.",
    },
    selected: { control: "object", description: "Selected FDI teeth." },
    missing: { control: "object", description: "Missing FDI teeth rendered with ×." },
    statuses: {
      control: "object",
      description:
        "Clinical ToothStatus map (caries, filled, crown, implant, root-canal, impacted, pontic, retained-root).",
    },
    supernumerary: { control: "object", description: "Supernumerary teeth, separate from FDI codes." },
    onSupernumeraryClick: { control: false },
    onToothClick: { control: false },
  },
} satisfies Meta<typeof AnatomicalTeethGraph>;

export default meta;
type Story = StoryObj<typeof meta>;

function InteractiveOdontogram(props: AnatomicalTeethGraphProps) {
  const [selected, setSelected] = useState<readonly FdiTooth[]>(props.selected ?? [11, 21]);
  const toggle = (tooth: FdiTooth) =>
    setSelected((prev) => (prev.includes(tooth) ? prev.filter((t) => t !== tooth) : [...prev, tooth]));
  const [supernumerary, setSupernumerary] = useState(props.supernumerary);
  const toggleSupernumerary = ({ id }: SupernumeraryTooth) =>
    setSupernumerary((prev) => prev?.map((t) => (t.id === id ? { ...t, selected: !t.selected } : t)));

  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "center" }}>
      <AnatomicalTeethGraph
        {...props}
        selected={selected}
        supernumerary={supernumerary}
        onToothClick={toggle}
        onSupernumeraryClick={toggleSupernumerary}
      />
      <div style={{ fontSize: 13, fontFamily: "ui-monospace, monospace", opacity: 0.85 }}>
        Selected ({props.notation ?? "FDI"}): {formatToothRange(selected, props.notation ?? "FDI") || "—"}
      </div>
    </div>
  );
}

export const InteractiveArch: Story = {
  args: {
    layout: "arch",
    dentition: "permanent",
    notation: "FDI",
    theme: "clinical",
    selected: [11, 21],
    missing: [18, 48],
    statuses: SAMPLE_STATUSES,
  },
  render: (args) => <InteractiveOdontogram {...args} />,
};

export const LinearLayout: Story = {
  args: {
    layout: "linear",
    dentition: "permanent",
    notation: "FDI",
    theme: "pediatric",
    selected: [11, 21],
    missing: [18, 48],
    statuses: SAMPLE_STATUSES,
  },
  render: (args) => <InteractiveOdontogram {...args} />,
};

export const PrimaryDentition: Story = {
  args: {
    layout: "arch",
    dentition: "primary",
    notation: "FDI",
    theme: "pediatric",
    selected: [51, 61],
    missing: [55],
    statuses: { 64: "caries", 74: "filled", 85: "crown" },
  },
  render: (args) => <InteractiveOdontogram {...args} />,
};

export const MixedDentition: Story = {
  args: {
    layout: "arch",
    dentition: "mixed",
    notation: "FDI",
    theme: "pediatric",
    selected: [16, 26, 36, 46],
    missing: MIXED_MISSING,
    statuses: { 54: "caries", 75: "filled", 85: "crown" },
  },
  render: (args) => <InteractiveOdontogram {...args} />,
};

export const SupernumeraryAndClinicalStatuses: Story = {
  args: {
    layout: "arch",
    dentition: "permanent",
    notation: "FDI",
    theme: "clinical",
    selected: [],
    missing: [],
    statuses: { 15: "pontic", 16: "caries", 36: "implant", 46: "retained-root", 48: "impacted" },
    supernumerary: SAMPLE_SUPERNUMERARY,
  },
  render: (args) => <InteractiveOdontogram {...args} />,
};

export const AllThemePresets: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
        gap: "1rem",
        maxWidth: 1140,
      }}
    >
      {CHART_THEMES.map((preset) => (
        <div
          key={preset.id}
          style={{
            border: "1px solid rgba(148, 163, 184, 0.35)",
            borderRadius: 12,
            padding: "0.75rem",
            background: preset.previewBg,
            color: preset.previewFg,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <strong>{preset.label}</strong>
            <code style={{ fontSize: 12, opacity: 0.8 }}>{preset.id}</code>
          </div>
          <AnatomicalTeethGraph
            layout="arch"
            theme={preset.id}
            selected={[11, 21]}
            missing={[18, 48]}
            statuses={SAMPLE_STATUSES}
            width="100%"
            height="auto"
          />
        </div>
      ))}
    </div>
  ),
};

type LegendKey = Exclude<ToothStatus, "healthy"> | "selected";

// One upper-arch tooth per entry, so the whole legend can be checked against a single arch.
// Swatch styles mirror the .tg-anatomical__crown rules in the core stylesheet.
const LEGEND: readonly { key: LegendKey; tooth: FdiTooth; en: string; ko: string; swatch: CSSProperties }[] = [
  { key: "caries", tooth: 17, en: "Caries", ko: "우식", swatch: { fill: "var(--tg-status-caries)" } },
  { key: "filled", tooth: 16, en: "Filled", ko: "수복", swatch: { fill: "var(--tg-status-filled)" } },
  { key: "crown", tooth: 15, en: "Crown", ko: "크라운", swatch: { fill: "var(--tg-status-crown)" } },
  { key: "implant", tooth: 14, en: "Implant", ko: "임플란트", swatch: { fill: "var(--tg-status-implant)" } },
  { key: "root-canal", tooth: 13, en: "Root canal", ko: "근관치료", swatch: { fill: "var(--tg-status-root-canal)" } },
  {
    key: "impacted",
    tooth: 23,
    en: "Impacted",
    ko: "매복",
    swatch: { stroke: "var(--tg-status-impacted)", strokeDasharray: "3 2", opacity: 0.8 },
  },
  {
    key: "pontic",
    tooth: 22,
    en: "Pontic",
    ko: "가공치",
    swatch: { stroke: "var(--tg-status-pontic)", strokeWidth: 2.5 },
  },
  {
    key: "retained-root",
    tooth: 24,
    en: "Retained root",
    ko: "잔존 치근",
    swatch: { fill: "var(--tg-status-retained-root)" },
  },
  {
    key: "missing",
    tooth: 26,
    en: "Missing",
    ko: "결손",
    swatch: { fill: "transparent", stroke: "var(--tg-missing)", strokeDasharray: "3 2" },
  },
  {
    key: "selected",
    tooth: 11,
    en: "Selected",
    ko: "선택",
    swatch: { fill: "var(--tg-selected-fill)", stroke: "var(--tg-selected-stroke)", strokeWidth: 2.2 },
  },
];

const LEGEND_STATUSES: ToothStatusMap = Object.fromEntries(
  LEGEND.flatMap(({ key, tooth }): [FdiTooth, ToothStatus][] =>
    key === "selected" || key === "missing" ? [] : [[tooth, key]],
  ),
);
const LEGEND_MISSING = LEGEND.flatMap(({ key, tooth }) => (key === "missing" ? [tooth] : []));

function StatusLegendDemo({ locale, ...props }: AnatomicalTeethGraphProps & { locale: unknown }) {
  const [selected, setSelected] = useState<readonly FdiTooth[]>(props.selected ?? []);
  const toggle = (tooth: FdiTooth) =>
    setSelected((prev) => (prev.includes(tooth) ? prev.filter((t) => t !== tooth) : [...prev, tooth]));
  const notation = props.notation ?? "FDI";

  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "center", maxWidth: 640 }}>
      <AnatomicalTeethGraph {...props} selected={selected} onToothClick={toggle} />
      <ul
        aria-label={translate(locale, "Clinical status legend", "임상 상태 범례")}
        className={["tg", getThemeClassName(props.theme)].filter(Boolean).join(" ")}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "0.5rem",
          width: "100%",
          boxSizing: "border-box",
          margin: 0,
          padding: "0.75rem",
          listStyle: "none",
          borderRadius: 10,
          background: "var(--tg-bg)",
          color: "var(--tg-fg)",
          fontSize: 13,
        }}
      >
        {LEGEND.map(({ key, tooth, en, ko, swatch }) => (
          <li key={key} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <svg width={20} height={20} viewBox="0 0 20 20" aria-hidden="true">
              <rect
                x={2}
                y={2}
                width={16}
                height={16}
                rx={4}
                style={{ fill: "var(--tg-tooth-fill)", stroke: "var(--tg-tooth-stroke)", ...swatch }}
              />
              {key === "missing" && <path d="M5 5l10 10M15 5L5 15" stroke="var(--tg-missing)" strokeWidth={2} />}
            </svg>
            <span>
              {translate(locale, en, ko)}{" "}
              <code>{formatToothRange(key === "selected" ? selected : [tooth], notation) || "—"}</code>
            </span>
          </li>
        ))}
      </ul>
      <small>
        {translate(
          locale,
          "Click a tooth to toggle selection; the selection color covers its status color.",
          "치아를 클릭해 선택을 전환하세요. 선택색은 상태색보다 우선합니다.",
        )}
      </small>
    </div>
  );
}

export const ClinicalStatusLegend: Story = {
  args: {
    layout: "arch",
    dentition: "permanent",
    notation: "FDI",
    theme: "clinical",
    selected: [11],
    missing: LEGEND_MISSING,
    statuses: LEGEND_STATUSES,
  },
  render: (args, { globals }) => <StatusLegendDemo {...args} locale={globals.locale} />,
};

export const LinearMixedWithSupernumerary: Story = {
  args: {
    layout: "linear",
    dentition: "mixed",
    notation: "FDI",
    theme: "clinical",
    selected: [11, 21],
    // #13 is unerupted rather than absent here, so it can be charted as impacted.
    missing: MIXED_MISSING.filter((tooth) => tooth !== 13),
    statuses: {
      13: "impacted",
      16: "caries",
      22: "pontic",
      26: "filled",
      36: "root-canal",
      46: "implant",
      64: "retained-root",
      85: "crown",
    },
    supernumerary: [
      { id: "S1", label: "Mesiodens", arch: "upper", between: [11, 21], side: "palatal", kind: "conical" },
      { id: "S2", arch: "lower", near: 36, side: "distal", kind: "odontoma", status: "impacted" },
    ],
    width: 960,
    height: "auto",
  },
  parameters: { layout: "padded" },
  render: (args) => <InteractiveOdontogram {...args} />,
};
