/// <reference types="vite/client" />

import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import {
  AnatomicalTeethGraph,
  FdiTeethGraph,
  type SupernumeraryTooth,
  TeethGraph,
  UniversalTeethGraph,
} from "./index.js";
import "./styles.css";

const mesiodens: SupernumeraryTooth = {
  id: "mesiodens",
  label: "Mesiodens",
  arch: "upper",
  between: [11, 21],
  kind: "conical",
  status: "impacted",
  selected: true,
};

describe("React TeethGraph", () => {
  it("renders an accessible SVG", async () => {
    const { container } = await render(<FdiTeethGraph selected={[11, 55]} missing={[21]} className="extra" />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("class")).toBe("tg extra");
    expect(svg?.getAttribute("role")).toBe("img");
    expect(container.querySelectorAll("text")).toHaveLength(3);
    expect(container.querySelectorAll('text[aria-hidden="true"]')).toHaveLength(3);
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

  it("renders accessible supernumerary buttons beside the grid", async () => {
    const onSupernumeraryClick = vi.fn();
    const { container, getByRole } = await render(
      <FdiTeethGraph selected={[11]} supernumerary={[mesiodens]} onSupernumeraryClick={onSupernumeraryClick} />,
    );
    const chart = getByRole("img", { name: /Supernumerary: Mesiodens/ });
    const strip = getByRole("region", { name: "Supernumerary teeth" });
    const button = strip.getByRole("button", { name: "Supernumerary tooth Mesiodens, impacted", pressed: true });
    await expect.element(chart).toBeVisible();
    await expect.element(strip).toHaveClass("tg__supernumerary");
    await expect.element(button).toHaveAttribute("type", "button");
    await expect.element(button).toHaveAttribute("data-supernumerary-id", mesiodens.id);
    await button.click();
    await userEvent.keyboard("{Enter}");
    expect(onSupernumeraryClick).toHaveBeenCalledTimes(2);
    expect(onSupernumeraryClick.mock.calls[0]?.[0]).toBe(mesiodens);
    expect(onSupernumeraryClick.mock.calls[1]?.[0]).toBe(mesiodens);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("preserves the grid DOM for empty supernumerary lists and renders read-only badges", async () => {
    const { container, rerender } = await render(<TeethGraph selected={[11]} />);
    const original = container.innerHTML;
    await rerender(<TeethGraph selected={[11]} supernumerary={[]} onSupernumeraryClick={vi.fn()} />);
    expect(container.innerHTML).toBe(original);

    await rerender(<TeethGraph selected={[11]} supernumerary={[{ id: "extra", arch: "lower" }]} />);
    expect(container.querySelector('.tg__supernumerary > span[data-supernumerary-id="extra"]')?.textContent).toBe(
      "extra",
    );
    expect(container.querySelector("button")).toBeNull();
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

  it("renders mixed dentition, clinical statuses and interactive anatomical supernumerary teeth", async () => {
    const onSupernumeraryClick = vi.fn();
    const { container, getByRole } = await render(
      <AnatomicalTeethGraph
        dentition="mixed"
        statuses={{ 18: "impacted", 21: "pontic", 51: "retained-root" }}
        supernumerary={[mesiodens, { id: "extra", arch: "lower", status: "missing" }]}
        onSupernumeraryClick={onSupernumeraryClick}
      />,
    );
    const chart = getByRole("group", { name: /Supernumerary: Mesiodens, extra/ });
    const tooth = chart.getByRole("button", { name: "Supernumerary tooth Mesiodens, impacted", pressed: true });
    await expect.element(tooth).toHaveAttribute("data-supernumerary-id", mesiodens.id);
    await expect.element(tooth).toHaveAttribute("data-supernumerary-kind", "conical");
    await expect.element(tooth).toHaveAttribute("data-selected", "true");
    await expect.element(tooth).toHaveAttribute("data-status", "impacted");
    await expect
      .element(chart.getByRole("button", { name: "Supernumerary tooth extra, missing", pressed: false }))
      .toHaveAttribute("data-missing", "true");
    expect(container.querySelectorAll("[data-tooth]")).toHaveLength(52);
    expect(container.querySelectorAll('[data-tooth][role="button"]')).toHaveLength(0);
    for (const [code, status] of [
      [18, "impacted"],
      [21, "pontic"],
      [51, "retained-root"],
    ]) {
      expect(container.querySelector(`[data-tooth="${code}"]`)?.getAttribute("data-status")).toBe(status);
    }

    const target = tooth.element() as SVGGElement;
    await tooth.click();
    target.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onSupernumeraryClick).toHaveBeenCalledTimes(3);
    for (const [tooth] of onSupernumeraryClick.mock.calls) expect(tooth).toBe(mesiodens);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
