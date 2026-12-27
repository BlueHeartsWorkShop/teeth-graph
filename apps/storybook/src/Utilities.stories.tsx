import {
  DENTAL_ARCHES,
  describeTeethGraph,
  type FdiTooth,
  fdiToUniversal,
  formatToothRange,
  groupContiguousTeeth,
  type SupernumeraryTooth,
  universalToFdi,
} from "@blueheartsworkshop/teeth-graph";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { translate } from "./i18n.js";

const meta = {
  title: "Core/Utilities",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function Table({ head, rows }: { head: readonly string[]; rows: ReadonlyArray<readonly string[]> }) {
  const cell = { border: "1px solid currentcolor", padding: "0.25rem 0.75rem", textAlign: "left" } as const;
  return (
    <table style={{ borderCollapse: "collapse", fontFamily: "ui-monospace, monospace" }}>
      <thead>
        <tr>
          {head.map((title) => (
            <th key={title} scope="col" style={cell}>
              {title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.join("|")}>
            {row.map((value, column) => (
              <td key={head[column]} style={cell}>
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export const FdiToUniversal: Story = {
  render: (_, { globals }) => (
    <Table
      head={[translate(globals.locale, "Arch", "치열"), "FDI", "Universal"]}
      rows={Object.entries(DENTAL_ARCHES).map(([arch, teeth]) => [
        arch,
        teeth.join(" "),
        fdiToUniversal(teeth).join(" "),
      ])}
    />
  ),
};

export const UniversalToFdi: Story = {
  render: (_, { globals }) => (
    <Table
      head={[translate(globals.locale, "Input", "입력"), translate(globals.locale, "Result", "결과")]}
      rows={["1", "8", "32", "a", "T", "33"].map((code) => [`universalToFdi("${code}")`, String(universalToFdi(code))])}
    />
  ),
};

const SAMPLES: ReadonlyArray<readonly FdiTooth[]> = [
  [11, 12, 13, 21],
  [12, 11, 21, 48],
  [18, 17, 16, 26, 27],
  [55, 54, 53, 85],
  [16, 11, 21, 55, 65],
];

export const GroupContiguousTeeth: Story = {
  render: (_, { globals }) => (
    <Table
      head={[translate(globals.locale, "Teeth", "치아"), translate(globals.locale, "Groups", "그룹")]}
      rows={SAMPLES.map((teeth) => [JSON.stringify(teeth), JSON.stringify(groupContiguousTeeth(teeth))])}
    />
  ),
};

export const FormatToothRange: Story = {
  render: (_, { globals }) => (
    <Table
      head={[translate(globals.locale, "Teeth", "치아"), "FDI", "Universal"]}
      rows={SAMPLES.map((teeth) => [
        JSON.stringify(teeth),
        formatToothRange(teeth),
        formatToothRange(teeth, "UNIVERSAL"),
      ])}
    />
  ),
};

const SUPERNUMERARY_SAMPLE: SupernumeraryTooth[] = [
  { id: "S1", arch: "upper", between: [11, 21], side: "palatal", kind: "conical" },
];

export const DescribeTeethGraph: Story = {
  render: (_, { globals }) => (
    <Table
      head={[translate(globals.locale, "Options", "옵션"), "describeTeethGraph()"]}
      rows={[
        [
          JSON.stringify({ selected: [11, 21], missing: [48] }),
          describeTeethGraph({ selected: [11, 21], missing: [48] }),
        ],
        [JSON.stringify({ selected: [16, 11, 21, 55, 65] }), describeTeethGraph({ selected: [16, 11, 21, 55, 65] })],
        [
          JSON.stringify({ selected: [11, 21], supernumerary: SUPERNUMERARY_SAMPLE }),
          describeTeethGraph({ selected: [11, 21], supernumerary: SUPERNUMERARY_SAMPLE }),
        ],
      ]}
    />
  ),
};
