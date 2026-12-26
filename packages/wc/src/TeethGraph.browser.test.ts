import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { defineTeethGraph, type TeethGraphElement } from "./index.js";

defineTeethGraph();
defineTeethGraph();

function mount(markup: string): TeethGraphElement {
  document.body.innerHTML = `<main>${markup}</main>`;
  const element = document.querySelector<TeethGraphElement>("teeth-graph");
  if (!element) throw new Error("Missing element");
  return element;
}

async function violations() {
  return (await axe.run(document.querySelector("main") as HTMLElement)).violations;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("<teeth-graph>", () => {
  it("renders an accessible SVG from attributes and follows changes", async () => {
    const element = mount('<teeth-graph selected="11,55" missing="21 99" aria-label="Chart"></teeth-graph>');
    expect(element.selected).toEqual([11, 55]);
    expect(element.missing).toEqual([21]);
    expect(element.querySelectorAll("text")).toHaveLength(3);
    element.selected = [18];
    element.missing = [];
    expect(element.querySelectorAll("text")).toHaveLength(1);
    element.setAttribute("selected", "17,16");
    element.setAttribute("missing", "15");
    expect(element.querySelectorAll("text")).toHaveLength(3);
    expect(await violations()).toEqual([]);
  });

  it("sizes a HiDPI canvas", async () => {
    const element = mount('<teeth-graph renderer="canvas" selected="11"></teeth-graph>');
    element.width = 200;
    element.height = 50;
    element.foreground = "#000000";
    element.background = "#ffffff";
    await expect.poll(() => element.querySelector("canvas")?.width).toBe(Math.round(200 * window.devicePixelRatio));
    expect(await violations()).toEqual([]);
  });

  it("renders Universal ranges as text", async () => {
    const element = mount('<teeth-graph selected="18,17"></teeth-graph>');
    element.notation = "UNIVERSAL";
    element.renderer = "svg";
    expect(element.textContent).toBe("#1-2");
    expect(await violations()).toEqual([]);
  });

  it("dispatches tooth-click and keeps focus across updates", async () => {
    const element = mount("<teeth-graph interactive></teeth-graph>");
    const listener = vi.fn((event: Event) => {
      element.selected = [(event as CustomEvent).detail.tooth];
    });
    element.addEventListener("tooth-click", listener);
    const target = () => element.querySelector<SVGRectElement>('[data-tooth="11"]') as SVGRectElement;
    await userEvent.click(target());
    target().focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(listener).toHaveBeenCalledTimes(3);
    expect(document.activeElement).toBe(target());
    expect(target().getAttribute("aria-pressed")).toBe("true");
    expect(await violations()).toEqual([]);
  });

  it("upgrades properties assigned before definition and supports another tag name", () => {
    const element = document.createElement("late-teeth-graph") as TeethGraphElement;
    element.selected = [11];
    element.interactive = true;
    document.body.append(element);
    defineTeethGraph("late-teeth-graph");
    expect(element.selected).toEqual([11]);
    expect(element.querySelectorAll("rect")).toHaveLength(32);
  });
});
