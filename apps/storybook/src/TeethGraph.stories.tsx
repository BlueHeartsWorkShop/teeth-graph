import {
  CHART_THEMES,
  describeTeethGraph,
  type FdiTooth,
  formatToothRange,
  type SupernumeraryTooth,
} from "@blueheartsworkshop/teeth-graph";
import {
  FdiTeethGraph,
  TeethGraph,
  type TeethGraphProps,
  UniversalTeethGraph,
} from "@blueheartsworkshop/teeth-graph-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type CSSProperties, type ReactNode, useState } from "react";
import { translate } from "./i18n.js";

// reactDocgen is off (TypeScript 7), so the controls are declared by hand.
const meta = {
  title: "Components/TeethGraph",
  component: TeethGraph,
  tags: ["autodocs"],
  argTypes: {
    notation: {
      control: "inline-radio",
      options: ["FDI", "UNIVERSAL"],
      description: "Display notation. Tooth inputs are always FDI codes.",
    },
    renderer: { control: "inline-radio", options: ["svg", "canvas"], description: "FDI drawing surface." },
    selected: { control: "object", description: "Selected teeth (FDI codes)." },
    missing: { control: "object", description: "Missing teeth (FDI codes)." },
    supernumerary: { control: "object", description: "Supernumerary teeth listed below the chart." },
    theme: {
      control: "select",
      options: ["clinical", "radiology", "pediatric", "high-contrast", "paper"],
      description: "CSS theme preset applied to the chart.",
    },
    width: { control: { type: "number", min: 0, step: 10 }, description: "Width in CSS pixels." },
    height: { control: { type: "number", min: 0, step: 10 }, description: "Height in CSS pixels." },
    foreground: { control: "color", description: "Overrides --tg-fg." },
    background: { control: "color", description: "Overrides --tg-bg." },
    ariaLabel: { control: "text", description: "Replaces the generated accessible description." },
    className: { control: "text" },
    style: { control: "object" },
    onToothClick: { control: false, description: "Makes the SVG chart interactive." },
    onSupernumeraryClick: { control: false, description: "Makes supernumerary teeth interactive." },
  },
} satisfies Meta<typeof TeethGraph>;

export default meta;

type Story = StoryObj<typeof meta>;

const UPPER_ANTERIOR: FdiTooth[] = [13, 12, 11, 21, 22, 23];

export const DefaultFdiSvg: Story = {
  args: { selected: [11, 12, 13, 21, 36], width: 320, height: 80 },
};

export const HiDpiCanvas: Story = {
  args: { renderer: "canvas", selected: [11, 12, 13, 21, 36], width: 320, height: 80 },
};

export const UniversalNotation: Story = {
  args: { notation: "UNIVERSAL", selected: [11, 12, 13, 21] },
};

export const PrimaryDentition: Story = {
  args: { selected: [55, 54, 53, 63, 64, 75, 85], width: 320, height: 80 },
};

export const MissingTeeth: Story = {
  args: { selected: [16, 26], missing: [18, 28, 38, 48], width: 320, height: 80 },
};

function SelectionDemo({ locale, ...props }: TeethGraphProps & { locale: unknown }) {
  const [selected, setSelected] = useState<readonly FdiTooth[]>(props.selected ?? []);
  const toggle = (tooth: FdiTooth) =>
    setSelected((current) =>
      current.includes(tooth) ? current.filter((other) => other !== tooth) : [...current, tooth],
    );

  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "center" }}>
      <p>
        {translate(
          locale,
          "Click a cell, or focus it and press Enter or Space.",
          "칸을 클릭하거나 Enter·Space를 누르세요.",
        )}
      </p>
      <TeethGraph {...props} selected={selected} onToothClick={toggle} />
      <output>
        {formatToothRange(selected, props.notation) || translate(locale, "Nothing selected", "선택 없음")}
      </output>
    </div>
  );
}

export const InteractiveSelection: Story = {
  args: { selected: [11, 21], width: 480, height: 120 },
  render: (args, { globals }) => <SelectionDemo {...args} locale={globals.locale} />,
};

const MIXED_SUPERNUMERARY: SupernumeraryTooth[] = [
  { id: "S1", label: "Mesiodens", arch: "upper", between: [11, 21], side: "palatal", kind: "conical" },
  { id: "S2", label: "Paramolar", arch: "upper", near: 16, side: "buccal", kind: "tuberculate" },
];

function MixedAndSupernumeraryDemo({ locale, ...props }: TeethGraphProps & { locale: unknown }) {
  const [selected, setSelected] = useState<readonly FdiTooth[]>(props.selected ?? []);
  const [supernumerary, setSupernumerary] = useState<readonly SupernumeraryTooth[]>(props.supernumerary ?? []);

  const toggleTooth = (tooth: FdiTooth) =>
    setSelected((current) =>
      current.includes(tooth) ? current.filter((other) => other !== tooth) : [...current, tooth],
    );
  const toggleSupernumerary = ({ id }: SupernumeraryTooth) =>
    setSupernumerary((current) =>
      current.map((tooth) => (tooth.id === id ? { ...tooth, selected: !tooth.selected } : tooth)),
    );

  const selectedSupernumerary = supernumerary.filter((tooth) => tooth.selected).map((tooth) => tooth.label ?? tooth.id);

  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "center" }}>
      <p>
        {translate(
          locale,
          "Mixed dentition: click a tooth or supernumerary tooth to toggle it.",
          "혼합 치열: 치아 또는 과잉치를 클릭해 선택을 전환하세요.",
        )}
      </p>
      <TeethGraph
        {...props}
        selected={selected}
        supernumerary={supernumerary}
        onToothClick={toggleTooth}
        onSupernumeraryClick={toggleSupernumerary}
      />
      <output>
        {translate(locale, "Selected", "선택")}: {formatToothRange(selected) || translate(locale, "none", "없음")}
        {" · "}
        {translate(locale, "Supernumerary", "과잉치")}:{" "}
        {selectedSupernumerary.join(", ") || translate(locale, "none", "없음")}
      </output>
    </div>
  );
}

export const MixedAndSupernumerary: Story = {
  args: {
    selected: [16, 11, 21, 55, 65, 36],
    missing: [48],
    supernumerary: MIXED_SUPERNUMERARY,
    width: 480,
    height: 120,
  },
  render: (args, { globals }) => <MixedAndSupernumeraryDemo {...args} locale={globals.locale} />,
};

export const CustomCssVariables: Story = {
  args: {
    selected: [16, 55, 11, 21],
    missing: [48],
    width: 320,
    height: 80,
    style: {
      "--tg-fg": "#0b3d2e",
      "--tg-bg": "#e8f5ee",
      "--tg-missing": "#b3261e",
      "--tg-primary": "#7a4dbf",
    } as CSSProperties,
  },
};

export const DarkMode: Story = {
  args: { selected: UPPER_ANTERIOR, missing: [48], width: 320, height: 80, className: "tg--dark" },
};

function Sized({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure style={{ display: "grid", gap: "0.25rem", justifyItems: "center", margin: 0 }}>
      {children}
      <figcaption>{label}</figcaption>
    </figure>
  );
}

export const SizeGallery: Story = {
  args: { selected: UPPER_ANTERIOR },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "center" }}>
      {[
        [160, 40],
        [320, 80],
        [480, 120],
      ].map(([width = 0, height = 0]) => (
        <Sized key={width} label={`${width} × ${height}`}>
          <TeethGraph {...args} width={width} height={height} />
        </Sized>
      ))}
    </div>
  ),
};

// Every named preset; "default" follows the system color scheme and is left out.
const NAMED_THEMES = CHART_THEMES.filter((preset) => preset.id !== "default");
const PRESET_SELECTED: FdiTooth[] = [16, 11, 21, 55, 65, 36];
const PRESET_MISSING: FdiTooth[] = [48];

export const AllThemePresetsGrid: Story = {
  parameters: { layout: "padded" },
  render: (_args, { globals }) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
      {NAMED_THEMES.map((preset) => (
        <figure
          key={preset.id}
          style={{
            display: "grid",
            gap: "0.5rem",
            justifyItems: "center",
            alignContent: "start",
            margin: 0,
            padding: "0.75rem",
            border: "1px solid rgba(148, 163, 184, 0.35)",
            borderRadius: 12,
            background: preset.previewBg,
            color: preset.previewFg,
          }}
        >
          <figcaption>
            <strong>{preset.label}</strong> <code style={{ fontSize: 12 }}>{preset.id}</code>
          </figcaption>
          <TeethGraph
            theme={preset.id}
            selected={PRESET_SELECTED}
            missing={PRESET_MISSING}
            supernumerary={MIXED_SUPERNUMERARY}
            width={200}
            height={50}
          />
          <small>
            {translate(globals.locale, "Mixed dentition · missing #48", "혼합 치열 · #48 결손")}
            <br />
            {translate(globals.locale, "2 supernumerary teeth", "과잉치 2개")}
          </small>
        </figure>
      ))}
    </div>
  ),
};

function FixedNotationDemo({ locale }: { locale: unknown }) {
  const [selected, setSelected] = useState<readonly FdiTooth[]>(PRESET_SELECTED);
  const toggle = (tooth: FdiTooth) =>
    setSelected((current) =>
      current.includes(tooth) ? current.filter((other) => other !== tooth) : [...current, tooth],
    );
  const shared = {
    selected,
    missing: PRESET_MISSING,
    supernumerary: MIXED_SUPERNUMERARY,
    width: 480,
    height: 120,
    onToothClick: toggle,
  };
  const wrappers = [
    { name: "FdiTeethGraph", notation: "FDI", Chart: FdiTeethGraph },
    { name: "UniversalTeethGraph", notation: "UNIVERSAL", Chart: UniversalTeethGraph },
  ] as const;

  return (
    <div style={{ display: "grid", gap: "1.5rem", justifyItems: "center" }}>
      <p>
        {translate(
          locale,
          "Both charts share one FDI selection; click a cell in either to update both.",
          "두 차트는 하나의 FDI 선택을 공유합니다. 어느 쪽이든 칸을 클릭하면 함께 갱신됩니다.",
        )}
      </p>
      {wrappers.map(({ name, notation, Chart }) => (
        <section key={name} style={{ display: "grid", gap: "0.5rem", justifyItems: "center", maxWidth: 520 }}>
          <code>{`<${name} />`}</code>
          <Chart {...shared} />
          <small>{translate(locale, "describeTeethGraph() summary", "describeTeethGraph() 접근성 요약")}</small>
          <output lang="en">{describeTeethGraph({ ...shared, notation })}</output>
        </section>
      ))}
    </div>
  );
}

export const FixedNotationWrappers: Story = {
  render: (_args, { globals }) => <FixedNotationDemo locale={globals.locale} />,
};
