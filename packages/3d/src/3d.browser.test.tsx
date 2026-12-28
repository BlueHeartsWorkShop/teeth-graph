import type { SupernumeraryTooth, ToothStatusMap } from "@blueheartsworkshop/teeth-graph";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { TeethGraph3D } from "./react.js";

const SUPERNUMERARY: readonly SupernumeraryTooth[] = [
  { id: "S1", arch: "upper", between: [11, 21], side: "palatal", kind: "conical" },
  { id: "S2", arch: "lower", near: 48, side: "distal", kind: "supplemental" },
];

const EXTENDED_STATUSES: ToothStatusMap = { 13: "impacted", 15: "pontic", 46: "retained-root" };

describe("TeethGraph3D", () => {
  it("mounts a WebGL canvas, loads the Blender GLB, and updates state cleanly", async () => {
    let loaded = false;
    const { container, rerender, unmount } = await render(
      <TeethGraph3D
        width={320}
        height={240}
        selected={[11, 21]}
        missing={[48]}
        statuses={{ 16: "caries" }}
        jawOpen={0.3}
        theme="clinical"
        onLoad={() => {
          loaded = true;
        }}
      />,
    );

    const canvas = container.querySelector("canvas");
    expect(canvas).not.toBeNull();
    await expect.poll(() => loaded, { timeout: 5000 }).toBe(true);

    await rerender(
      <TeethGraph3D
        width={320}
        height={240}
        selected={[16]}
        missing={[18]}
        dentition="primary"
        jawOpen={0.6}
        theme="radiology"
      />,
    );

    await unmount();
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("renders mixed dentition with supernumerary teeth and extended statuses", async () => {
    let loaded = false;
    const { container, rerender, unmount } = await render(
      <TeethGraph3D
        width={320}
        height={240}
        dentition="mixed"
        supernumerary={SUPERNUMERARY}
        statuses={EXTENDED_STATUSES}
        onLoad={() => {
          loaded = true;
        }}
      />,
    );

    expect(container.querySelector("canvas")).not.toBeNull();
    await expect.poll(() => loaded, { timeout: 5000 }).toBe(true);

    await rerender(
      <TeethGraph3D
        width={320}
        height={240}
        dentition="permanent"
        supernumerary={SUPERNUMERARY}
        statuses={EXTENDED_STATUSES}
      />,
    );
    expect(container.querySelector("canvas")).not.toBeNull();

    await unmount();
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("transitions primary to mixed with missing successors and a primary supernumerary", async () => {
    const supernumerary: readonly SupernumeraryTooth[] = [
      { id: "S-primary", arch: "upper", near: 51, side: "palatal", kind: "conical" },
    ];
    let loaded = false;
    const { container, rerender, unmount } = await render(
      <TeethGraph3D
        width={320}
        height={240}
        dentition="primary"
        missing={[11, 15, 35, 41]}
        supernumerary={supernumerary}
        onLoad={() => {
          loaded = true;
        }}
      />,
    );

    expect(container.querySelector("canvas")).not.toBeNull();
    await expect.poll(() => loaded, { timeout: 5000 }).toBe(true);

    await rerender(
      <TeethGraph3D
        width={320}
        height={240}
        dentition="mixed"
        missing={[11, 15, 35, 41]}
        supernumerary={supernumerary}
      />,
    );
    expect(container.querySelector("canvas")).not.toBeNull();

    await rerender(
      <TeethGraph3D
        width={320}
        height={240}
        dentition="primary"
        missing={[11, 15, 35, 41]}
        supernumerary={supernumerary}
      />,
    );
    expect(container.querySelector("canvas")).not.toBeNull();

    await unmount();
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("handles invalid inputs and early dispose safely without throwing", async () => {
    const invalidExtra: readonly SupernumeraryTooth[] = [
      { id: "bad", arch: "upper", kind: "unknown" as never, near: 99 as never, status: "toString" as never },
    ];
    let loaded = false;
    const { container, unmount } = await render(
      <TeethGraph3D
        width={320}
        height={240}
        jawOpen={Number.NaN}
        theme={"invalid" as never}
        statuses={{ 11: "not-a-status" as never }}
        supernumerary={invalidExtra}
        onLoad={() => {
          loaded = true;
        }}
      />,
    );
    await expect.poll(() => loaded, { timeout: 5000 }).toBe(true);
    await unmount();
    expect(container.querySelector("canvas")).toBeNull();

    // Immediate unmount before GLB resolves should dispose cleanly without callbacks.
    const { unmount: unmountEarly } = await render(<TeethGraph3D width={200} height={150} />);
    await unmountEarly();
  });
});
