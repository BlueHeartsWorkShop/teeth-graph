import {
  AXIS_STROKE,
  activateTooth,
  CELL_HEIGHT,
  CELL_WIDTH,
  CHART_AXES,
  CHART_VIEW_BOX,
  type ChartOptions,
  type ChartRenderer,
  type ChartTheme,
  chartCells,
  chartPresentation,
  createTeethChartFromSpec,
  type DentalNotation,
  type FdiTooth,
  getThemeClassName,
  isFdiTooth,
  observeFdiCanvas,
  type SupernumeraryTooth,
  type TeethChartSpec,
  type TeethChartState,
  universalChartText,
} from "@blueheartsworkshop/teeth-graph";

const SVG_NS = "http://www.w3.org/2000/svg";
const PROPERTIES = [
  "spec",
  "notation",
  "renderer",
  "selected",
  "missing",
  "supernumerary",
  "width",
  "height",
  "foreground",
  "background",
  "theme",
  "interactive",
] as const;

const BADGE_STYLE =
  "margin: 0 0.15em; padding: 0 0.35em; border: 1px solid currentcolor; border-radius: 0.35em; font: inherit; color: inherit; background: transparent";

// Lets the module be imported where there is no DOM, for example during server rendering.
const Base = globalThis.HTMLElement ?? (class {} as typeof HTMLElement);

function parseTeeth(value: string | null): FdiTooth[] {
  return (value ?? "")
    .split(/[\s,]+/)
    .map(Number)
    .filter(isFdiTooth);
}

function parseSupernumerary(value: string | null): SupernumeraryTooth[] {
  try {
    const parsed: unknown = JSON.parse(value ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (tooth): tooth is SupernumeraryTooth =>
        typeof tooth?.id === "string" && (tooth.arch === "upper" || tooth.arch === "lower"),
    );
  } catch {
    return [];
  }
}

function svg(name: string, attributes: Record<string, string | number>): SVGElement {
  const element = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

/**
 * 라이트 DOM에 격자 차트를 렌더링하는 `<teeth-graph>` 커스텀 요소.
 *
 * `interactive`를 지정한 SVG에서 치아를 클릭하거나 Enter 또는 Space를 누르면
 * `detail.tooth`에 FDI 코드를 담은 `tooth-click` 이벤트가 발생합니다. 이벤트는 버블링하며
 * shadow DOM 경계를 넘습니다. 선택 상태는 호출자가 관리합니다. Canvas는 읽기 전용이며,
 * Universal 표기는 상호작용을 활성화한 SVG 외에는 선택 범위 텍스트로 표시됩니다.
 *
 * 과잉치가 있으면 차트 뒤에 목록을 표시합니다. `interactive`이면 각 항목이 버튼이며, 활성화할 때
 * `detail.tooth`에 SupernumeraryTooth를 담은 `supernumerary-click` 이벤트가 발생합니다.
 *
 * @example
 * ```html
 * <teeth-graph notation="UNIVERSAL" selected="11, 21" interactive></teeth-graph>
 * ```
 */
export class TeethGraphElement extends Base {
  /** 변경 시 차트가 다시 그려지는 속성 이름. 접근성 이름의 aria-label도 포함합니다. */
  static readonly observedAttributes = [...PROPERTIES, "aria-label"];

  #selected: readonly FdiTooth[] | undefined;
  #missing: readonly FdiTooth[] | undefined;
  #stop: (() => void) | undefined;
  #supernumerary: readonly SupernumeraryTooth[] | undefined;
  #spec: string | TeethChartSpec | undefined;
  #specCache: { input: string | TeethChartSpec; state: TeethChartState } | undefined;

  /** 선언형 YAML 문자열 또는 TeethChartSpec 객체. 명시적 속성/프로퍼티가 있으면 spec 값보다 우선합니다. */
  get spec(): string | TeethChartSpec | undefined {
    return this.#spec ?? this.getAttribute("spec") ?? undefined;
  }
  /** 선언형 차트 스펙을 프로퍼티에 보관합니다. 이후 spec 속성이 변경되면 속성값을 다시 사용합니다. */
  set spec(value: string | TeethChartSpec | undefined) {
    this.#spec = value;
    this.#specCache = undefined;
    this.#render();
  }

  /** 표시 표기법. notation 속성을 대문자로 바꿨을 때 "UNIVERSAL"이면 Universal이며, 그 외에는 FDI입니다. */
  get notation(): DentalNotation {
    return this.getAttribute("notation")?.toUpperCase() === "UNIVERSAL" ? "UNIVERSAL" : "FDI";
  }
  /** 표시 표기법을 notation 속성에 반영합니다. 선택·결손 데이터는 FDI 코드를 사용합니다. */
  set notation(value: DentalNotation) {
    this.setAttribute("notation", value);
  }

  /** 요청한 격자 렌더러. renderer 속성값이 정확히 "canvas"일 때만 Canvas를 선택합니다. */
  get renderer(): ChartRenderer {
    return this.getAttribute("renderer") === "canvas" ? "canvas" : "svg";
  }
  /** 요청한 렌더러를 renderer 속성에 반영합니다. */
  set renderer(value: ChartRenderer) {
    this.setAttribute("renderer", value);
  }

  /** 선택 FDI 코드. 프로퍼티로 설정한 배열이 있으면 사용하고, 그 외에는 selected 속성의 쉼표 또는 공백 구분 값을 검증해 읽습니다. */
  get selected(): readonly FdiTooth[] {
    return this.#selected ?? parseTeeth(this.getAttribute("selected"));
  }
  /** 선택 FDI 배열을 프로퍼티에 보관합니다. 이후 selected 속성이 변경되면 속성값을 다시 사용합니다. */
  set selected(value: readonly FdiTooth[]) {
    this.#selected = Array.isArray(value) ? value : undefined;
    this.#render();
  }

  /** 결손 FDI 코드. 프로퍼티로 설정한 배열이 있으면 사용하고, 그 외에는 missing 속성의 쉼표 또는 공백 구분 값을 검증해 읽습니다. */
  get missing(): readonly FdiTooth[] {
    return this.#missing ?? parseTeeth(this.getAttribute("missing"));
  }
  /** 결손 FDI 배열을 프로퍼티에 보관합니다. 이후 missing 속성이 변경되면 속성값을 다시 사용합니다. */
  set missing(value: readonly FdiTooth[]) {
    this.#missing = Array.isArray(value) ? value : undefined;
    this.#render();
  }

  /** 과잉치 목록. 프로퍼티 배열이 없으면 supernumerary 속성의 JSON 배열을 읽으며, 잘못된 값은 제외합니다. */
  get supernumerary(): readonly SupernumeraryTooth[] {
    return this.#supernumerary ?? parseSupernumerary(this.getAttribute("supernumerary"));
  }
  /** 과잉치 배열을 프로퍼티에 보관합니다. 이후 supernumerary 속성이 변경되면 속성값을 다시 사용합니다. */
  set supernumerary(value: readonly SupernumeraryTooth[]) {
    this.#supernumerary = Array.isArray(value) ? value : undefined;
    this.#render();
  }

  /** width 속성에서 읽은 유한한 너비(px). 숫자로 해석할 수 없으면 undefined입니다. */
  get width(): number | undefined {
    return this.#number("width");
  }
  /** 표시 너비를 width 속성에 반영합니다. undefined로 설정하면 속성을 제거합니다. */
  set width(value: number | undefined) {
    this.#reflect("width", value);
  }

  /** height 속성에서 읽은 유한한 높이(px). 숫자로 해석할 수 없으면 undefined입니다. */
  get height(): number | undefined {
    return this.#number("height");
  }
  /** 표시 높이를 height 속성에 반영합니다. undefined로 설정하면 속성을 제거합니다. */
  set height(value: number | undefined) {
    this.#reflect("height", value);
  }

  /** foreground 속성에서 읽은 CSS 전경색. */
  get foreground(): string | undefined {
    return this.getAttribute("foreground") ?? undefined;
  }
  /** 전경색을 foreground 속성에 반영합니다. undefined로 설정하면 속성을 제거합니다. */
  set foreground(value: string | undefined) {
    this.#reflect("foreground", value);
  }

  /** background 속성에서 읽은 CSS 배경색. */
  get background(): string | undefined {
    return this.getAttribute("background") ?? undefined;
  }
  /** 배경색을 background 속성에 반영합니다. undefined로 설정하면 속성을 제거합니다. */
  set background(value: string | undefined) {
    this.#reflect("background", value);
  }

  /** theme 속성에서 읽은 프리셋 테마 식별자. */
  get theme(): ChartTheme | undefined {
    return (this.getAttribute("theme") as ChartTheme | null) ?? undefined;
  }
  /** 프리셋 테마를 theme 속성에 반영합니다. undefined로 설정하면 속성을 제거합니다. */
  set theme(value: ChartTheme | undefined) {
    this.#reflect("theme", value);
  }

  /** interactive 속성의 존재 여부. 속성값이 빈 문자열이어도 활성화됩니다. */
  get interactive(): boolean {
    return this.hasAttribute("interactive");
  }
  /** 값에 따라 interactive 속성을 추가하거나 제거합니다. 활성화는 SVG 치아에 적용됩니다. */
  set interactive(value: boolean) {
    this.toggleAttribute("interactive", value);
  }

  /**
   * DOM에 연결되면 요소 업그레이드 전에 할당한 프로퍼티 값을 setter로 옮기고 차트를 그립니다.
   *
   * @returns 반환값은 없습니다. 브라우저가 호출하는 생명주기 메서드입니다.
   */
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

  /**
   * DOM에서 분리될 때 Canvas 크기 관찰과 창 이벤트 구독을 해제합니다.
   *
   * @returns 반환값은 없습니다. 브라우저가 호출하는 생명주기 메서드입니다.
   */
  disconnectedCallback(): void {
    this.#stop?.();
    this.#stop = undefined;
  }

  /**
   * 관찰 대상 속성이 변경되면 차트를 다시 그립니다. selected, missing 또는 supernumerary 속성의 변경은 해당 프로퍼티의 배열 재정의를 지웁니다.
   *
   * @param name - 브라우저가 전달한 변경 속성 이름.
   * @returns 반환값은 없습니다. 요소가 연결된 동안에만 다시 그립니다.
   */
  attributeChangedCallback(name: string): void {
    if (name === "spec") {
      this.#spec = undefined;
      this.#specCache = undefined;
    }
    if (name === "selected") this.#selected = undefined;
    if (name === "missing") this.#missing = undefined;
    if (name === "supernumerary") this.#supernumerary = undefined;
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
    const focusedExtra = this.contains(document.activeElement)
      ? document.activeElement?.getAttribute("data-supernumerary-id")
      : null;
    this.#stop?.();
    this.#stop = undefined;

    const rawSpec = this.spec;
    let resolved: TeethChartState | undefined;
    if (rawSpec !== undefined) {
      if (this.#specCache && this.#specCache.input === rawSpec) {
        resolved = this.#specCache.state;
      } else {
        resolved = createTeethChartFromSpec(rawSpec);
        this.#specCache = { input: rawSpec, state: resolved };
      }
    }

    const hasExplicitSupernumerary = this.#supernumerary !== undefined || this.hasAttribute("supernumerary");
    const supernumerary = hasExplicitSupernumerary ? this.supernumerary : (resolved?.supernumeraries ?? []);
    const notation = this.hasAttribute("notation") ? this.notation : (resolved?.notation ?? "FDI");
    const renderer = this.hasAttribute("renderer") ? this.renderer : (resolved?.renderer ?? "svg");
    const theme = this.hasAttribute("theme") ? this.theme : resolved?.theme;
    const options: ChartOptions = {
      supernumerary,
      notation,
      renderer,
      selected: this.selected,
      missing: this.missing,
      width: this.width,
      height: this.height,
      foreground: this.foreground,
      background: this.background,
      theme,
      ariaLabel: this.getAttribute("aria-label") ?? undefined,
    };
    const themeClass = getThemeClassName(theme);
    const view = chartPresentation(options, this.interactive);
    // A label is only valid on an element that has a role.
    if (this.hasAttribute("aria-label") && !this.hasAttribute("role")) this.setAttribute("role", "group");

    const element: HTMLElement | SVGElement =
      view.surface === "svg"
        ? this.#svg(options, view)
        : document.createElement(view.surface === "canvas" ? "canvas" : "span");
    element.setAttribute("class", ["tg", themeClass].filter(Boolean).join(" "));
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
    this.replaceChildren(element, ...(supernumerary.length ? [this.#strip(supernumerary, view, themeClass)] : []));
    if (view.surface === "canvas") this.#stop = observeFdiCanvas(element as HTMLCanvasElement, options);
    if (focused) {
      // Compared as data rather than interpolating an attribute value into a selector.
      const targets = this.querySelectorAll<SVGElement>("[data-tooth]");
      Array.from(targets)
        .find((target) => target.getAttribute("data-tooth") === focused)
        ?.focus();
    }
    if (focusedExtra) {
      // Compared as data: an id may contain characters that are not valid in a selector.
      const buttons = this.querySelectorAll<HTMLButtonElement>("button[data-supernumerary-id]");
      Array.from(buttons)
        .find((button) => button.dataset.supernumeraryId === focusedExtra)
        ?.focus();
    }
  }

  #strip(
    teeth: readonly SupernumeraryTooth[],
    view: ReturnType<typeof chartPresentation>,
    themeClass: string,
  ): HTMLElement {
    const strip = document.createElement("span");
    strip.className = ["tg", "tg__supernumerary", themeClass].filter(Boolean).join(" ");
    strip.setAttribute("role", "group");
    strip.setAttribute("aria-label", "Supernumerary teeth");
    strip.style.color = view.color;
    strip.style.backgroundColor = view.backgroundColor;
    strip.style.fontFamily = view.fontFamily;
    for (const tooth of teeth) {
      const badge = document.createElement(this.interactive ? "button" : "span");
      badge.dataset.supernumeraryId = tooth.id;
      badge.style.cssText = `${BADGE_STYLE}${tooth.selected ? "; text-decoration: underline" : ""}`;
      badge.textContent = tooth.label ?? tooth.id;
      if (this.interactive) {
        badge.setAttribute("type", "button");
        badge.setAttribute("aria-pressed", String(tooth.selected ?? false));
        badge.addEventListener("click", () => {
          this.dispatchEvent(
            new CustomEvent("supernumerary-click", { detail: { tooth }, bubbles: true, composed: true }),
          );
        });
      }
      strip.append(badge);
    }
    return strip;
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

/**
 * 격자 차트 커스텀 요소를 브라우저의 레지스트리에 등록합니다.
 *
 * 기본 태그에는 TeethGraphElement를 등록하며, 다른 태그에는 각 태그의 별도 서브클래스를
 * 등록합니다. 레지스트리가 없는 SSR 환경이나 태그가 이미 등록된 경우에는 아무 동작도 하지 않습니다.
 *
 * @param tagName - 유효한 커스텀 요소 이름. 기본값은 "teeth-graph"입니다.
 * @returns 반환값은 없습니다. 브라우저의 레지스트리에 등록합니다.
 *
 * @example
 * ```ts
 * defineTeethGraph();
 * ```
 */
export function defineTeethGraph(tagName = "teeth-graph"): void {
  if (!globalThis.customElements || customElements.get(tagName)) return;
  // A constructor can be registered only once, so other tag names get their own subclass.
  customElements.define(tagName, tagName === "teeth-graph" ? TeethGraphElement : class extends TeethGraphElement {});
}
