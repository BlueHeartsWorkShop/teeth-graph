import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { TeethGraph3D } from "./react.js";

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
});
