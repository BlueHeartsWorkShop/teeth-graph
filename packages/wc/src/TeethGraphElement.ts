import {
  AXIS_STROKE,
  activateTooth,
  CELL_HEIGHT,
  CELL_WIDTH,
  CHART_AXES,
  CHART_VIEW_BOX,
  type ChartOptions,
  type ChartRenderer,
  chartCells,
  chartPresentation,
  type DentalNotation,
  type FdiTooth,
  isFdiTooth,
  observeFdiCanvas,
  universalChartText,
} from "@blueheartsworkshop/teeth-graph";

const SVG_NS = "http://www.w3.org/2000/svg";
const PROPERTIES = [
  "notation",
  "renderer",
  "selected",
  "missing",
  "width",
  "height",
  "foreground",
  "background",
  "interactive",
] as const;

// Lets the module be imported where there is no DOM, for example during server rendering.
const Base = globalThis.HTMLElement ?? (class {} as typeof HTMLElement);

function parseTeeth(value: string | null): FdiTooth[] {
  return (value ?? "")
    .split(/[\s,]+/)
    .map(Number)
    .filter(isFdiTooth);
}

function svg(name: string, attributes: Record<string, string | number>): SVGElement {
  const element = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

/**
 * `<teeth-graph>`. Renders into light DOM so that the package stylesheet applies.
 * Add the `interactive` attribute to make SVG teeth buttons that dispatch `tooth-click`.
 */
export class TeethGraphElement extends Base {
  static readonly observedAttributes = [...PROPERTIES, "aria-label"];

  #selected: readonly FdiTooth[] | undefined;
  #missing: readonly FdiTooth[] | undefined;
  #stop: (() => void) | undefined;

  get notation(): DentalNotation {
    return this.getAttribute("notation")?.toUpperCase() === "UNIVERSAL" ? "UNIVERSAL" : "FDI";
  }
  set notation(value: DentalNotation) {
    this.setAttribute("notation", value);
  }

  get renderer(): ChartRenderer {
    return this.getAttribute("renderer") === "canvas" ? "canvas" : "svg";
  }
  set renderer(value: ChartRenderer) {
    this.setAttribute("renderer", value);
  }

  get selected(): readonly FdiTooth[] {
    return this.#selected ?? parseTeeth(this.getAttribute("selected"));
  }
  set selected(value: readonly FdiTooth[]) {
    this.#selected = value;
    this.#render();
  }

  get missing(): readonly FdiTooth[] {
    return this.#missing ?? parseTeeth(this.getAttribute("missing"));
  }
  set missing(value: readonly FdiTooth[]) {
    this.#missing = value;
    this.#render();
  }

  get width(): number | undefined {
    return this.#number("width");
  }
  set width(value: number | undefined) {
    this.#reflect("width", value);
  }

  get height(): number | undefined {
    return this.#number("height");
  }
  set height(value: number | undefined) {
    this.#reflect("height", value);
  }

  get foreground(): string | undefined {
    return this.getAttribute("foreground") ?? undefined;
  }
  set foreground(value: string | undefined) {
    this.#reflect("foreground", value);
  }

  get background(): string | undefined {
    return this.getAttribute("background") ?? undefined;
  }
  set background(value: string | undefined) {
    this.#reflect("background", value);
  }

  get interactive(): boolean {
    return this.hasAttribute("interactive");
  }
  set interactive(value: boolean) {
    this.toggleAttribute("interactive", value);
  }

  connectedCallback(): void {
    // A property assigned before the element was upgraded shadows the accessor; hand it back to the setter.
    for (const name of PROPERTIES) {
      if (!Object.hasOwn(this, name)) continue;
      const own = this as unknown as Record<string, unknown>;
      const value = own[name];
      delete own[name];
      own[name] = value;
    }
    this.#render();
  }

  disconnectedCallback(): void {
    this.#stop?.();
    this.#stop = undefined;
  }

  attributeChangedCallback(name: string): void {
    if (name === "selected") this.#selected = undefined;
    if (name === "missing") this.#missing = undefined;
    this.#render();
  }

  #number(name: string): number | undefined {
    const value = Number.parseFloat(this.getAttribute(name) ?? "");
    return Number.isFinite(value) ? value : undefined;
  }

  #reflect(name: string, value: string | number | undefined): void {
    if (value === undefined) this.removeAttribute(name);
    else this.setAttribute(name, String(value));
  }

  #render(): void {
    if (!this.isConnected) return;
    const focused = this.contains(document.activeElement) ? document.activeElement?.getAttribute("data-tooth") : null;
    this.#stop?.();
    this.#stop = undefined;

    const options: ChartOptions = {
      notation: this.notation,
      renderer: this.renderer,
      selected: this.selected,
      missing: this.missing,
      width: this.width,
      height: this.height,
      foreground: this.foreground,
      background: this.background,
      ariaLabel: this.getAttribute("aria-label") ?? undefined,
    };
    const view = chartPresentation(options, this.interactive);
    // A label is only valid on an element that has a role.
    if (this.hasAttribute("aria-label") && !this.hasAttribute("role")) this.setAttribute("role", "group");

    const element: HTMLElement | SVGElement =
      view.surface === "svg"
        ? this.#svg(options, view)
        : document.createElement(view.surface === "canvas" ? "canvas" : "span");
    element.setAttribute("class", "tg");
    element.setAttribute("aria-label", view.label);
    element.style.color = view.color;
    element.style.backgroundColor = view.backgroundColor;
    element.style.fontFamily = view.fontFamily;
    if (view.surface !== "svg") {
      element.setAttribute("role", "img");
      if (view.width !== undefined) element.style.width = `${view.width}px`;
      if (view.height !== undefined) element.style.height = `${view.height}px`;
    }
    if (view.surface === "text") element.textContent = universalChartText(options);
    this.replaceChildren(element);
    if (view.surface === "canvas") this.#stop = observeFdiCanvas(element as HTMLCanvasElement, options);
    if (focused) this.querySelector<SVGElement>(`[data-tooth="${focused}"]`)?.focus();
  }

  #svg(options: ChartOptions, view: ReturnType<typeof chartPresentation>): SVGElement {
    const root = svg("svg", { viewBox: CHART_VIEW_BOX, role: this.interactive ? "group" : "img" });
    if (view.width !== undefined) root.setAttribute("width", String(view.width));
    if (view.height !== undefined) root.setAttribute("height", String(view.height));
    const { cells, targets } = chartCells(options, this.interactive);

    for (const { tooth, x, y, label, pressed } of targets) {
      const target = svg("rect", {
        class: "tg__target",
        "data-tooth": tooth,
        x,
        y,
        width: CELL_WIDTH,
        height: CELL_HEIGHT,
        fill: "transparent",
        role: "button",
        tabindex: 0,
        "aria-label": label,
        "aria-pressed": String(pressed),
      });
      const activate = () => {
        this.dispatchEvent(new CustomEvent("tooth-click", { detail: { tooth }, bubbles: true, composed: true }));
      };
      target.addEventListener("click", activate);
      target.addEventListener("keydown", (event) => activateTooth(event as KeyboardEvent, activate));
      root.append(target);
    }

    root.append(
      svg("path", {
        class: "tg__axes",
        d: CHART_AXES,
        fill: "none",
        stroke: "currentColor",
        "stroke-width": AXIS_STROKE,
        "pointer-events": "none",
      }),
    );
    for (const cell of cells) {
      const glyph = svg("text", {
        class: "tg__glyph",
        "data-kind": cell.kind,
        x: cell.x,
        y: cell.y,
        fill: "currentColor",
        "font-size": view.glyphSize,
        "font-weight": "bold",
        "text-anchor": "middle",
        "dominant-baseline": "central",
        "pointer-events": "none",
        "aria-hidden": "true",
      });
      glyph.textContent = cell.symbol;
      root.append(glyph);
    }
    return root;
  }
}

export function defineTeethGraph(tagName = "teeth-graph"): void {
  if (!globalThis.customElements || customElements.get(tagName)) return;
  // A constructor can be registered only once, so other tag names get their own subclass.
  customElements.define(tagName, tagName === "teeth-graph" ? TeethGraphElement : class extends TeethGraphElement {});
}
