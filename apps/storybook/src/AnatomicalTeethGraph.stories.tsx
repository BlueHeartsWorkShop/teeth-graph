import {
  CHART_THEMES,
  type ChartTheme,
  type FdiTooth,
  formatToothRange,
  type SupernumeraryTooth,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import { AnatomicalTeethGraph, type AnatomicalTeethGraphProps } from "@blueheartsworkshop/teeth-graph-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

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
