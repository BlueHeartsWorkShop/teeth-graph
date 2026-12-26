import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-vue";
import { FdiTeethGraph, TeethGraph, UniversalTeethGraph } from "./index.js";

describe("Vue TeethGraph", () => {
  it("renders an accessible SVG", async () => {
    const { container } = await render(FdiTeethGraph, { props: { selected: [11, 55], missing: [21] } });
    expect(container.querySelector("svg")?.getAttribute("role")).toBe("img");
    expect(container.querySelectorAll("text")).toHaveLength(3);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("sizes a HiDPI canvas", async () => {
    const { container } = await render(TeethGraph, {
      props: { renderer: "canvas", selected: [11], width: 200, height: 50 },
    });
    const canvas = container.querySelector("canvas");
    await expect.poll(() => canvas?.width).toBe(Math.round(200 * window.devicePixelRatio));
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("renders Universal ranges as text", async () => {
    const { container } = await render(UniversalTeethGraph, { props: { selected: [18, 17] } });
    expect(container.textContent).toBe("#1-2");
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it.each([
    ["TeethGraph", TeethGraph],
    ["FdiTeethGraph", FdiTeethGraph],
  ])("%s emits toothClick by click, Enter and Space", async (_, component) => {
    const onToothClick = vi.fn();
    const { container } = await render(component, { props: { selected: [11], onToothClick } });
    const target = container.querySelector<SVGRectElement>('[data-tooth="11"]');
    if (!target) throw new Error("Missing target");
    await userEvent.click(target);
    target.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onToothClick.mock.calls).toEqual([[11], [11], [11]]);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
