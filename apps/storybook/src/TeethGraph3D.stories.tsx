import type { AnatomicalLayout, ChartTheme, FdiTooth, ToothStatusMap } from "@blueheartsworkshop/teeth-graph";
import { TeethGraph3D, type TeethGraph3DProps } from "@blueheartsworkshop/teeth-graph-3d/react";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

const SAMPLE_STATUSES: ToothStatusMap = {
  16: "caries",
  22: "root-canal",
  26: "crown",
  36: "implant",
  46: "filled",
};

const meta = {
  title: "Components/TeethGraph3D",
  component: TeethGraph3D,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    theme: {
      control: "select",
      options: ["default", "clinical", "radiology", "pediatric", "high-contrast", "paper"] satisfies ChartTheme[],
      description: "Scene background and selection highlight preset.",
    },
    dentition: {
      control: "inline-radio",
      options: ["permanent", "primary"],
      description: "Visible tooth set inside the 52-tooth Blender GLB arch.",
    },
    jawOpen: {
      control: { type: "range", min: 0, max: 1, step: 0.02 },
      description: "Articulated jaw opening factor (0 = closed, 1 = fully open).",
    },
    selected: { control: "object" },
    missing: { control: "object" },
    statuses: { control: "object" },
    height: { control: { type: "number", min: 220, max: 720, step: 20 } },
    onToothClick: { control: false },
    onToothHover: { control: false },
  },
} satisfies Meta<typeof TeethGraph3D>;

export default meta;
type Story = StoryObj<typeof meta>;

function Interactive3DViewer(props: TeethGraph3DProps) {
  const [selected, setSelected] = useState<readonly FdiTooth[]>(props.selected ?? [11, 21]);
  const [hovered, setHovered] = useState<FdiTooth | null>(null);
  const toggle = (tooth: FdiTooth) =>
    setSelected((prev) => (prev.includes(tooth) ? prev.filter((t) => t !== tooth) : [...prev, tooth]));

  return (
    <div style={{ width: 640, maxWidth: "100%", display: "grid", gap: "0.5rem" }}>
      <TeethGraph3D {...props} selected={selected} onToothClick={toggle} onToothHover={setHovered} />
      <div style={{ fontSize: 13, fontFamily: "ui-monospace, monospace", opacity: 0.8 }}>
        Drag to orbit · Scroll to zoom · Click tooth | Selected: [{selected.join(", ")}]
        {hovered !== null ? ` · Hover: #${hovered}` : ""}
      </div>
    </div>
  );
}

export const Interactive3D: Story = {
  args: {
    theme: "clinical",
    dentition: "permanent",
    jawOpen: 0.28,
    selected: [11, 21],
    missing: [18, 48],
    statuses: SAMPLE_STATUSES,
    height: 400,
  },
  render: (args) => <Interactive3DViewer {...args} />,
};

export const RadiologyDark: Story = {
  args: {
    theme: "radiology",
    dentition: "permanent",
    jawOpen: 0.35,
    selected: [11, 21],
    missing: [18, 48],
    statuses: SAMPLE_STATUSES,
    height: 400,
  },
  render: (args) => <Interactive3DViewer {...args} />,
};

function SyncedShowcase() {
  const [selected, setSelected] = useState<readonly FdiTooth[]>([11, 21]);
  const [layout, setLayout] = useState<AnatomicalLayout>("arch");
  const [theme, setTheme] = useState<ChartTheme>("clinical");
  const [jawOpen, setJawOpen] = useState(0.28);

  const toggle = (tooth: FdiTooth) =>
    setSelected((prev) => (prev.includes(tooth) ? prev.filter((t) => t !== tooth) : [...prev, tooth]));

  return (
    <div style={{ display: "grid", gap: "1rem", maxWidth: 1080 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
        <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 13 }}>
          Theme
          <select value={theme} onChange={(e) => setTheme(e.target.value as ChartTheme)}>
            <option value="clinical">clinical</option>
            <option value="radiology">radiology</option>
            <option value="pediatric">pediatric</option>
            <option value="high-contrast">high-contrast</option>
            <option value="paper">paper</option>
          </select>
        </label>
        <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 13 }}>
          2D Layout
          <select value={layout} onChange={(e) => setLayout(e.target.value as AnatomicalLayout)}>
            <option value="arch">arch</option>
            <option value="linear">linear</option>
          </select>
        </label>
        <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 13 }}>
          Jaw {Math.round(jawOpen * 100)}%
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={jawOpen}
            onChange={(e) => setJawOpen(Number(e.target.value))}
          />
        </label>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "1rem" }}>
        <AnatomicalTeethGraph
          layout={layout}
          theme={theme}
          selected={selected}
          missing={[18, 48]}
          statuses={SAMPLE_STATUSES}
          width="100%"
          height="auto"
          onToothClick={toggle}
        />
        <TeethGraph3D
          theme={theme}
          jawOpen={jawOpen}
          selected={selected}
          missing={[18, 48]}
          statuses={SAMPLE_STATUSES}
          height={360}
          onToothClick={toggle}
        />
      </div>
    </div>
  );
}

export const Synced2DAnd3D: Story = {
  render: () => <SyncedShowcase />,
};
