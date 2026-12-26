import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { AnatomicalTeethGraph, FdiTeethGraph, TeethGraph, UniversalTeethGraph } from "./index.js";

describe("React TeethGraph", () => {
  it("renders an accessible SVG", async () => {
    const { container } = await render(<FdiTeethGraph selected={[11, 55]} missing={[21]} className="extra" />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("class")).toBe("tg extra");
    expect(svg?.getAttribute("role")).toBe("img");
    expect(container.querySelectorAll("text")).toHaveLength(3);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("sizes a HiDPI canvas", async () => {
    const { container } = await render(<TeethGraph renderer="canvas" selected={[11]} width={200} height={50} />);
    const canvas = container.querySelector("canvas");
    await expect.poll(() => canvas?.width).toBe(Math.round(200 * window.devicePixelRatio));
    expect(canvas?.height).toBe(Math.round(50 * window.devicePixelRatio));
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("renders Universal ranges as text", async () => {
    const { container } = await render(<UniversalTeethGraph selected={[18, 17]} />);
    expect(container.textContent).toBe("#1-2");
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("reports teeth by click, Enter and Space", async () => {
    const onToothClick = vi.fn();
    const { container } = await render(<TeethGraph selected={[11]} onToothClick={onToothClick} />);
    const target = container.querySelector<SVGRectElement>('[data-tooth="11"]');
    if (!target) throw new Error("Missing target");
    await userEvent.click(target);
    target.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onToothClick.mock.calls).toEqual([[11], [11], [11]]);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("applies built-in theme classes and renders interactive AnatomicalTeethGraph", async () => {
    const onToothClick = vi.fn();
    const { container } = await render(
      <AnatomicalTeethGraph
        layout="arch"
        theme="clinical"
        selected={[11]}
        missing={[48]}
        statuses={{ 16: "caries" }}
        onToothClick={onToothClick}
      />,
    );
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("class")).toContain("tg--theme-clinical");
    expect(container.querySelectorAll("[data-tooth]")).toHaveLength(32);
    expect(container.querySelector('[data-tooth="16"]')?.getAttribute("data-status")).toBe("caries");
    expect(container.querySelector('[data-tooth="48"]')?.getAttribute("data-missing")).toBe("true");

    const tooth11 = container.querySelector<SVGGElement>('[data-tooth="11"]');
    if (!tooth11) throw new Error("Missing tooth 11");
    await userEvent.click(tooth11);
    tooth11.focus();
    await userEvent.keyboard("{Enter}");
    expect(onToothClick.mock.calls).toEqual([[11], [11]]);
    expect((await axe.run(container)).violations).toEqual([]);

    const staticView = await render(<AnatomicalTeethGraph layout="linear" dentition="primary" theme="pediatric" />);
    expect(staticView.container.querySelector("svg")?.getAttribute("role")).toBe("img");
    expect(staticView.container.querySelectorAll("[data-tooth]")).toHaveLength(20);
  });
});
