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

const supernumerary = [
  { id: "s1", label: "Mesiodens", arch: "upper", between: [11, 21] },
  { id: "s2", arch: "lower", near: 36, selected: true },
] as const;

describe("<teeth-graph>", () => {
  it("reads the supernumerary JSON attribute as read-only badges", async () => {
    const element = mount(`<teeth-graph supernumerary='${JSON.stringify(supernumerary)}'></teeth-graph>`);
    expect(element.supernumerary).toEqual(supernumerary);
    expect(element.querySelector("svg")?.getAttribute("aria-label")).toContain("Supernumerary: Mesiodens, s2.");
    expect(element.querySelectorAll(".tg__supernumerary > span")).toHaveLength(2);
    expect(element.querySelector("button")).toBeNull();
    expect(await violations()).toEqual([]);
    for (const invalid of ["not json", "{}", '[null, {"id": 1}]', "[]"]) {
      element.setAttribute("supernumerary", invalid);
      expect(element.supernumerary).toEqual([]);
      expect(element.children).toHaveLength(1);
    }
  });

  it("dispatches supernumerary-click and keeps focus across updates", async () => {
    const element = mount("<teeth-graph interactive></teeth-graph>");
    element.supernumerary = supernumerary;
    const listener = vi.fn((event: Event) => {
      expect((event as CustomEvent).detail.tooth).toBe(supernumerary[0]);
      expect(event.composed).toBe(true);
      element.supernumerary = [...supernumerary];
    });
    document.body.addEventListener("supernumerary-click", listener);
    const button = () => element.querySelector('button[data-supernumerary-id="s1"]') as HTMLButtonElement;
    await userEvent.click(button());
    button().focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    document.body.removeEventListener("supernumerary-click", listener);
    expect(listener).toHaveBeenCalledTimes(3);
    expect(document.activeElement).toBe(button());
    expect(button().getAttribute("aria-pressed")).toBe("false");
    expect(await violations()).toEqual([]);
  });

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

  it("applies preset theme classes and ignores non-array property assignments", () => {
    const element = mount('<teeth-graph theme="radiology" selected="11"></teeth-graph>');
    element.supernumerary = supernumerary;
    expect(element.querySelector("svg")?.classList.contains("tg--theme-radiology")).toBe(true);
    expect(element.querySelector(".tg__supernumerary")?.classList.contains("tg--theme-radiology")).toBe(true);
    element.theme = "clinical";
    expect(element.querySelector("svg")?.classList.contains("tg--theme-clinical")).toBe(true);
    element.selected = "invalid" as unknown as readonly [];
    element.missing = 123 as unknown as readonly [];
    element.supernumerary = null as unknown as readonly [];
    expect(element.selected).toEqual([11]);
    expect(element.missing).toEqual([]);
    expect(element.supernumerary).toEqual([]);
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

  it("applies a YAML spec attribute or property and lets explicit attributes override it", () => {
    const yaml = `
notation: UNIVERSAL
theme: clinical
supernumeraries:
  - id: s1
    label: M1
    arch: upper
`;
    const element = mount('<teeth-graph selected="18,17"></teeth-graph>');
    element.setAttribute("spec", yaml);
    expect(element.querySelector(".tg")?.classList.contains("tg--theme-clinical")).toBe(true);
    expect(element.querySelector(".tg")?.textContent).toBe("#1-2");
    expect(element.querySelectorAll(".tg__supernumerary > span")).toHaveLength(1);

    element.setAttribute("notation", "FDI");
    element.setAttribute("theme", "paper");
    expect(element.querySelector("svg")?.classList.contains("tg--theme-paper")).toBe(true);
    expect(element.querySelectorAll("text")).toHaveLength(2);

    const objElement = mount('<teeth-graph selected="11"></teeth-graph>');
    objElement.spec = { notation: "FDI", theme: "pediatric" };
    expect(objElement.querySelector("svg")?.classList.contains("tg--theme-pediatric")).toBe(true);
  });
});
