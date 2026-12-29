import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-vue";
import { FdiTeethGraph, TeethGraph, UniversalTeethGraph } from "./index.js";

const supernumerary = [
  { id: "s1", label: "Mesiodens", arch: "upper", between: [11, 21] },
  { id: "s2", arch: "lower", near: 36, selected: true },
] as const;

describe("Vue TeethGraph", () => {
  it("renders nothing extra for an empty supernumerary list", async () => {
    const { container } = await render(TeethGraph, { props: { supernumerary: [] } });
    expect(container.querySelector(".tg__supernumerary")).toBeNull();
    expect(container.children).toHaveLength(1);
  });

  it.each(["svg", "canvas"] as const)("renders read-only supernumerary badges after the %s chart", async (renderer) => {
    const { container } = await render(TeethGraph, { props: { renderer, supernumerary }, attrs: { class: "extra" } });
    expect(container.querySelector(".extra")?.getAttribute("aria-label")).toContain("Supernumerary: Mesiodens, s2.");
    expect(container.querySelector(".tg__supernumerary")?.classList.contains("extra")).toBe(false);
    expect(container.querySelectorAll(".tg__supernumerary > span")).toHaveLength(2);
    expect(container.querySelector("button")).toBeNull();
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it.each([
    ["TeethGraph", TeethGraph],
    ["FdiTeethGraph", FdiTeethGraph],
    ["UniversalTeethGraph", UniversalTeethGraph],
  ])("%s emits supernumeraryClick by click, Enter and Space", async (_, component) => {
    const onSupernumeraryClick = vi.fn();
    const { container } = await render(component, { props: { supernumerary, onSupernumeraryClick } });
    const button = container.querySelector<HTMLButtonElement>('button[data-supernumerary-id="s1"]');
    if (!button) throw new Error("Missing button");
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(container.querySelector('[data-supernumerary-id="s2"]')?.getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(button);
    button.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onSupernumeraryClick.mock.calls).toEqual([[supernumerary[0]], [supernumerary[0]], [supernumerary[0]]]);
    expect((await axe.run(container)).violations).toEqual([]);
  });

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

  it("applies preset theme classes without leaking the theme attribute", async () => {
    const { container } = await render(TeethGraph, { props: { theme: "radiology", supernumerary } });
    const svg = container.querySelector("svg");
    const strip = container.querySelector(".tg__supernumerary");
    expect(svg?.classList.contains("tg--theme-radiology")).toBe(true);
    expect(strip?.classList.contains("tg--theme-radiology")).toBe(true);
    expect(svg?.hasAttribute("theme")).toBe(false);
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

  it("applies a YAML spec string and lets explicit props override it", async () => {
    const yaml = `
notation: UNIVERSAL
theme: clinical
supernumeraries:
  - id: s1
    label: M1
    arch: upper
`;
    const { container, rerender } = await render(TeethGraph, { props: { spec: yaml, selected: [18, 17] } });
    expect(container.querySelector(".tg")?.classList.contains("tg--theme-clinical")).toBe(true);
    expect(container.querySelector(".tg")?.textContent).toBe("#1-2");
    expect(container.querySelectorAll(".tg__supernumerary > span")).toHaveLength(1);

    await rerender({ spec: yaml, selected: [18, 17], notation: "FDI", theme: "paper" });
    expect(container.querySelector("svg")?.classList.contains("tg--theme-paper")).toBe(true);
    expect(container.querySelectorAll("text")).toHaveLength(2);
  });
});
