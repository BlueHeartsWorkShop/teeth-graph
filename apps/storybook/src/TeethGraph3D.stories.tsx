import {
  type AnatomicalLayout,
  CHART_THEMES,
  type ChartTheme,
  type FdiTooth,
  formatToothRange,
  type SupernumeraryTooth,
  TOOTH_STATUS_COLORS,
  type ToothStatus,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import { TeethGraph3D, type TeethGraph3DProps } from "@blueheartsworkshop/teeth-graph-3d/react";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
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
  { id: "S2", arch: "lower", near: 35, side: "lingual", kind: "supplemental" },
];

const MISSING_SUCCESSORS: readonly FdiTooth[] = [11, 21, 15, 25, 35, 45];
const PRIMARY_REF_SUPERNUMERARY: readonly SupernumeraryTooth[] = [
  { id: "S-prim", arch: "upper", near: 51, side: "palatal", kind: "conical" },
];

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
      options: ["permanent", "primary", "mixed"],
      description: "Visible tooth set inside the 52-tooth Blender GLB arch.",
    },
    jawOpen: {
      control: { type: "range", min: 0, max: 1, step: 0.02 },
      description: "Articulated jaw opening factor (0 = closed, 1 = fully open).",
    },
    selected: { control: "object" },
    missing: { control: "object" },
    statuses: { control: "object" },
    supernumerary: { control: "object" },
    onSupernumeraryClick: { control: false },
    onSupernumeraryHover: { control: false },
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
  // Kept in state: a new array on every render would rebuild the supernumerary meshes.
  const [supernumerary, setSupernumerary] = useState(props.supernumerary);
  const toggleSupernumerary = ({ id }: SupernumeraryTooth) =>
    setSupernumerary((prev) => prev?.map((t) => (t.id === id ? { ...t, selected: !t.selected } : t)));

  return (
    <div style={{ width: 640, maxWidth: "100%", display: "grid", gap: "0.5rem" }}>
      <TeethGraph3D
        {...props}
        selected={selected}
        supernumerary={supernumerary}
        onToothClick={toggle}
        onToothHover={setHovered}
        onSupernumeraryClick={toggleSupernumerary}
      />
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

export const MixedDentition3D: Story = {
  args: {
    theme: "pediatric",
    dentition: "mixed",
    jawOpen: 0.35,
    selected: [16, 26, 36, 46],
    missing: MIXED_MISSING,
    statuses: { 54: "caries", 75: "filled", 85: "crown" },
    height: 400,
  },
  render: (args) => <Interactive3DViewer {...args} />,
};

function MixedMissingSuccessorsViewer({ locale, ...props }: TeethGraph3DProps & { locale: unknown }) {
  const [dentition, setDentition] = useState<"primary" | "mixed">("mixed");
  const [successorsMissing, setSuccessorsMissing] = useState(true);

  return (
    <div style={{ width: 720, maxWidth: "100%", display: "grid", gap: "0.75rem", fontSize: 13 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
          Dentition
          <select value={dentition} onChange={(event) => setDentition(event.target.value as "primary" | "mixed")}>
            <option value="primary">{translate(locale, "Primary", "유치")}</option>
            <option value="mixed">{translate(locale, "Mixed", "혼합치열")}</option>
          </select>
        </label>
        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input
            type="checkbox"
            checked={successorsMissing}
            onChange={(event) => setSuccessorsMissing(event.target.checked)}
          />
          {translate(locale, "Mark permanent successors missing", "영구 치계승 치아를 결손으로 표시")}
        </label>
      </div>
      <TeethGraph3D
        {...props}
        dentition={dentition}
        missing={successorsMissing ? MISSING_SUCCESSORS : []}
        supernumerary={PRIMARY_REF_SUPERNUMERARY}
      />
      <output>
        {translate(locale, "Dentition", "치열")}: {dentition} ·{" "}
        {translate(locale, "Successors missing", "계승 치아 결손")}:{" "}
        {successorsMissing ? translate(locale, "yes", "예") : translate(locale, "no", "아니오")}
      </output>
    </div>
  );
}

export const MixedMissingSuccessors3D: Story = {
  args: {
    theme: "pediatric",
    dentition: "mixed",
    jawOpen: 0.35,
    selected: [],
    missing: MISSING_SUCCESSORS,
    supernumerary: PRIMARY_REF_SUPERNUMERARY,
    height: 400,
  },
  parameters: { controls: { exclude: ["dentition", "missing", "supernumerary"] } },
  render: (args, { globals }) => <MixedMissingSuccessorsViewer {...args} locale={globals.locale} />,
};

export const SupernumeraryAndClinicalStatuses3D: Story = {
  args: {
    theme: "clinical",
    dentition: "permanent",
    jawOpen: 0.4,
    selected: [],
    missing: [],
    statuses: { 15: "pontic", 46: "retained-root", 48: "impacted" },
    supernumerary: SAMPLE_SUPERNUMERARY,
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

type ClinicalStatus = Exclude<ToothStatus, "healthy" | "missing">;

const STATUS_CATALOG: readonly { status: ClinicalStatus; tooth: FdiTooth; en: string; ko: string }[] = [
  { status: "caries", tooth: 16, en: "Caries", ko: "우식" },
  { status: "filled", tooth: 14, en: "Filled", ko: "수복" },
  { status: "crown", tooth: 26, en: "Crown", ko: "크라운" },
  { status: "implant", tooth: 36, en: "Implant", ko: "임플란트" },
  { status: "root-canal", tooth: 22, en: "Root canal", ko: "근관치료" },
  { status: "impacted", tooth: 48, en: "Impacted", ko: "매복" },
  { status: "pontic", tooth: 45, en: "Pontic", ko: "가공치" },
  { status: "retained-root", tooth: 43, en: "Retained root", ko: "잔존 치근" },
];
// Module constants keep the references stable across slider and theme re-renders.
const CATALOG_STATUSES: ToothStatusMap = Object.fromEntries(
  STATUS_CATALOG.map(({ status, tooth }): [FdiTooth, ToothStatus] => [tooth, status]),
);
const CATALOG_MISSING: FdiTooth[] = [12, 46];

function StatusInspector3D({ locale, ...props }: TeethGraph3DProps & { locale: unknown }) {
  const [theme, setTheme] = useState<ChartTheme>(props.theme ?? "clinical");
  const [jawOpen, setJawOpen] = useState(props.jawOpen ?? 0.5);
  const [selected, setSelected] = useState<readonly FdiTooth[]>(props.selected ?? []);
  const [supernumerary, setSupernumerary] = useState(props.supernumerary);
  const toggle = (tooth: FdiTooth) =>
    setSelected((prev) => (prev.includes(tooth) ? prev.filter((t) => t !== tooth) : [...prev, tooth]));
  const toggleSupernumerary = ({ id }: SupernumeraryTooth) =>
    setSupernumerary((prev) => prev?.map((t) => (t.id === id ? { ...t, selected: !t.selected } : t)));
  const control = { display: "flex", gap: 6, alignItems: "center" } as const;

  return (
    <div style={{ width: 720, maxWidth: "100%", display: "grid", gap: "0.75rem", fontSize: 13 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
        <label style={control}>
          {translate(locale, "Theme", "테마")}
          <select
            value={theme}
            onChange={(event) => {
              const next = CHART_THEMES.find((preset) => preset.id === event.target.value);
              if (next) setTheme(next.id);
            }}
          >
            {CHART_THEMES.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>
        <label style={control}>
          {translate(locale, "Jaw open", "개구량")} {Math.round(jawOpen * 100)}%
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={jawOpen}
            onChange={(event) => setJawOpen(Number(event.target.value))}
          />
        </label>
        <button type="button" onClick={() => setSelected([])}>
          {translate(locale, "Clear selection", "선택 해제")}
        </button>
      </div>
      <TeethGraph3D
        {...props}
        theme={theme}
        jawOpen={jawOpen}
        selected={selected}
        supernumerary={supernumerary}
        onToothClick={toggle}
        onSupernumeraryClick={toggleSupernumerary}
      />
      <ul
        aria-label={translate(locale, "Clinical status legend", "임상 상태 범례")}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "0.5rem",
          margin: 0,
          padding: 0,
          listStyle: "none",
        }}
      >
        {STATUS_CATALOG.map(({ status, tooth, en, ko }) => (
          <li key={status} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <span
              aria-hidden="true"
              style={{ width: 14, height: 14, borderRadius: 4, background: TOOTH_STATUS_COLORS[status] }}
            />
            {translate(locale, en, ko)} <code>#{tooth}</code>
          </li>
        ))}
      </ul>
      <output>
        {translate(locale, "Missing", "결손")}: {formatToothRange(props.missing ?? [])}
        {" · "}
        {translate(locale, "Supernumerary", "과잉치")}: {supernumerary?.map((t) => t.label ?? t.id).join(", ")}
        {" · "}
        {translate(locale, "Selected", "선택")}: {formatToothRange(selected) || translate(locale, "none", "없음")}
      </output>
    </div>
  );
}

export const AllClinicalStatuses3D: Story = {
  args: {
    theme: "clinical",
    dentition: "permanent",
    jawOpen: 0.5,
    selected: [],
    missing: CATALOG_MISSING,
    statuses: CATALOG_STATUSES,
    supernumerary: SAMPLE_SUPERNUMERARY,
    height: 440,
  },
  // Theme and jaw opening are driven by the in-story controls instead.
  parameters: { controls: { exclude: ["theme", "jawOpen"] } },
  render: (args, { globals }) => <StatusInspector3D {...args} locale={globals.locale} />,
};
