import { describe, expect, it } from "vitest";
import {
  createTeethChartFromSpec,
  serializeTeethChartSpec,
  type SpecValidationIssue,
  type TeethChartSpec,
  TeethChartSpecError,
  validateTeethChartSpec,
} from "./index.js";

function issuesOf(input: unknown): readonly SpecValidationIssue[] {
  try {
    validateTeethChartSpec(input);
  } catch (error) {
    expect(error).toBeInstanceOf(TeethChartSpecError);
    const specError = error as TeethChartSpecError;
    expect(specError.name).toBe("TeethChartSpecError");
    expect(specError.issues.length).toBeGreaterThan(0);
    expect(specError.message).toContain("Invalid teeth chart spec");
    return specError.issues;
  }
  throw new Error("Expected validation to fail");
}

describe("teeth chart spec validation", () => {
  it("accepts and clones a complete valid spec", () => {
    const spec = {
      version: 1,
      name: "Patient A",
      dentition: "mixed",
      notation: "UNIVERSAL",
      renderer: "canvas",
      theme: "clinical",
      statuses: { 16: "caries", 26: "crown", 51: "missing" },
      supernumeraries: [
        {
          id: "mesiodens",
          label: "Mesiodens",
          arch: "upper",
          between: [11, 21],
          side: "palatal",
          kind: "conical",
          status: "healthy",
          selected: false,
        },
        {
          id: "distomolar",
          arch: "lower",
          near: 38,
          side: "distal",
          kind: "supplemental",
          status: "caries",
          selected: true,
        },
      ],
      notes: { 16: "Occlusal caries", 26: "Full coverage" },
    } satisfies TeethChartSpec;

    const validated = validateTeethChartSpec(spec);
    expect(validated).toEqual(spec);
    expect(validated).not.toBe(spec);
    expect(validated.statuses).not.toBe(spec.statuses);
    expect(validated.supernumeraries).not.toBe(spec.supernumeraries);
    expect(validated.supernumeraries?.[0]?.between).not.toBe(spec.supernumeraries?.[0]?.between);
    expect(validated.notes).not.toBe(spec.notes);
  });

  it("accepts an empty spec, null-prototype records and optional supernumerary fields", () => {
    expect(validateTeethChartSpec({})).toEqual({});
    const nullPrototype = Object.assign(Object.create(null) as Record<string, unknown>, {
      notation: "FDI",
      statuses: Object.assign(Object.create(null) as Record<string, unknown>, { 11: "filled" }),
      notes: Object.assign(Object.create(null) as Record<string, unknown>, { 11: "Filled" }),
      supernumeraries: [Object.assign(Object.create(null) as Record<string, unknown>, { id: "extra", arch: "upper" })],
    });
    expect(validateTeethChartSpec(nullPrototype)).toEqual({
      notation: "FDI",
      statuses: { 11: "filled" },
      supernumeraries: [{ id: "extra", arch: "upper" }],
      notes: { 11: "Filled" },
    });
    const minimal = validateTeethChartSpec({
      version: 1,
      name: "",
      supernumeraries: [{ id: "only-id", arch: "lower", label: "", selected: false }],
    });
    expect(minimal).toEqual({
      version: 1,
      name: "",
      supernumeraries: [{ id: "only-id", arch: "lower", label: "", selected: false }],
    });
  });

  it("creates default chart state and maps a validated spec without name or version", () => {
    expect(createTeethChartFromSpec({})).toEqual({
      dentition: "permanent",
      notation: "FDI",
      renderer: "svg",
      theme: "default",
      statuses: {},
      supernumeraries: [],
      notes: {},
    });
    const state = createTeethChartFromSpec({
      version: 1,
      name: "Ignored in adapter state",
      dentition: "primary",
      notation: "UNIVERSAL",
      renderer: "canvas",
      theme: "pediatric",
      statuses: { 51: "root-canal" },
      supernumeraries: [{ id: "p1", arch: "upper", near: 51, kind: "odontoma" }],
      notes: { 51: "Primary tooth" },
    });
    expect(state).toEqual({
      dentition: "primary",
      notation: "UNIVERSAL",
      renderer: "canvas",
      theme: "pediatric",
      statuses: { 51: "root-canal" },
      supernumeraries: [{ id: "p1", arch: "upper", near: 51, kind: "odontoma" }],
      notes: { 51: "Primary tooth" },
    });
    expect(() => createTeethChartFromSpec({ dentition: "unknown" })).toThrow(TeethChartSpecError);
  });

  it("rejects invalid root types and unknown or invalid top-level fields", () => {
    for (const input of [null, undefined, "spec", 42, [], new Date(), new Map()]) {
      expect(issuesOf(input)[0]).toMatchObject({ path: "$", code: "invalid-type" });
    }

    const issues = issuesOf({
      version: 2,
      name: 12,
      dentition: "adult",
      notation: "ADA",
      renderer: "webgl",
      theme: "dark",
      unknownField: true,
    });
    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: "$.unknownField", code: "unknown-key" }),
        expect.objectContaining({ path: "$.version", code: "invalid-version" }),
        expect.objectContaining({ path: "$.name", code: "invalid-name" }),
        expect.objectContaining({ path: "$.dentition", code: "invalid-dentition" }),
        expect.objectContaining({ path: "$.notation", code: "invalid-notation" }),
        expect.objectContaining({ path: "$.renderer", code: "invalid-renderer" }),
        expect.objectContaining({ path: "$.theme", code: "invalid-theme" }),
      ]),
    );
    expect(validateTeethChartSpec({ statuses: {} })).toEqual({ statuses: {} });
  });

  it("rejects invalid FDI tooth codes in statuses and notes", () => {
    const invalidKeys = ["19", "86", "011", "11.0", "abc", "56"];
    for (const key of invalidKeys) {
      const issue = issuesOf({ statuses: { [key]: "caries" } })[0];
      expect(issue).toMatchObject({ path: `$.statuses.${key}`, code: "invalid-tooth-code" });
      expect(issuesOf({ notes: { [key]: "note" } })[0]).toMatchObject({
        path: `$.notes.${key}`,
        code: "invalid-tooth-code",
      });
    }
    expect(validateTeethChartSpec({ statuses: { 85: "impacted" }, notes: { 11: "" } })).toEqual({
      statuses: { 85: "impacted" },
      notes: { 11: "" },
    });
  });

  it("rejects invalid status values, map shapes and note values", () => {
    for (const status of ["bogus", "toString", 42, null]) {
      expect(issuesOf({ statuses: { 16: status } })[0]).toMatchObject({
        path: "$.statuses.16",
        code: "invalid-status",
      });
    }
    expect(issuesOf({ statuses: [] })[0]).toMatchObject({ path: "$.statuses", code: "invalid-statuses" });
    expect(issuesOf({ statuses: "caries" })[0]).toMatchObject({ path: "$.statuses", code: "invalid-statuses" });
    expect(issuesOf({ notes: null })[0]).toMatchObject({ path: "$.notes", code: "invalid-notes" });
    expect(issuesOf({ notes: { 16: 42 } })[0]).toMatchObject({ path: "$.notes.16", code: "invalid-note" });
  });

  it("rejects duplicate supernumerary ids and invalid supernumerary entries", () => {
    const duplicate = issuesOf({
      supernumeraries: [
        { id: "mesiodens", arch: "upper", near: 11 },
        { id: "mesiodens", arch: "lower", near: 41 },
      ],
    });
    expect(duplicate).toEqual([
      expect.objectContaining({
        path: "$.supernumeraries[1].id",
        code: "duplicate-supernumerary-id",
      }),
    ]);

    expect(issuesOf({ supernumeraries: {} })[0]).toMatchObject({
      path: "$.supernumeraries",
      code: "invalid-supernumeraries",
    });
    expect(issuesOf({ supernumeraries: [null] })[0]).toMatchObject({
      path: "$.supernumeraries[0]",
      code: "invalid-supernumerary",
    });
    expect(issuesOf({ supernumeraries: [{ arch: "upper" }] })[0]).toMatchObject({
      path: "$.supernumeraries[0].id",
      code: "missing-required-field",
    });
    expect(issuesOf({ supernumeraries: [{ id: "a" }] })[0]).toMatchObject({
      path: "$.supernumeraries[0].arch",
      code: "missing-required-field",
    });

    const invalid = issuesOf({
      supernumeraries: [
        {
          id: "",
          label: 7,
          arch: "left",
          between: [11],
          near: "11",
          side: "up",
          kind: "fang",
          status: "bogus",
          selected: "yes",
          extra: true,
        },
      ],
    });
    expect(invalid).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: "$.supernumeraries[0].extra", code: "unknown-key" }),
        expect.objectContaining({ path: "$.supernumeraries[0].id", code: "invalid-id" }),
        expect.objectContaining({ path: "$.supernumeraries[0].arch", code: "invalid-arch" }),
        expect.objectContaining({ path: "$.supernumeraries[0].label", code: "invalid-label" }),
        expect.objectContaining({ path: "$.supernumeraries[0].between", code: "invalid-between" }),
        expect.objectContaining({ path: "$.supernumeraries[0].near", code: "invalid-tooth-code" }),
        expect.objectContaining({ path: "$.supernumeraries[0].side", code: "invalid-side" }),
        expect.objectContaining({ path: "$.supernumeraries[0].kind", code: "invalid-kind" }),
        expect.objectContaining({ path: "$.supernumeraries[0].status", code: "invalid-status" }),
        expect.objectContaining({ path: "$.supernumeraries[0].selected", code: "invalid-selected" }),
      ]),
    );
  });

  it("rejects invalid and non-finite supernumerary tooth codes", () => {
    for (const near of [19, 11.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(issuesOf({ supernumeraries: [{ id: "s", arch: "upper", near }] })[0]).toMatchObject({
        path: "$.supernumeraries[0].near",
        code: typeof near === "number" && Number.isFinite(near) ? "invalid-tooth-code" : "non-finite-number",
      });
    }
    expect(issuesOf({ supernumeraries: [{ id: "s", arch: "upper", between: "11-21" }] })[0]).toMatchObject({
      path: "$.supernumeraries[0].between",
      code: "invalid-between",
    });
    const betweenIssues = issuesOf({ supernumeraries: [{ id: "s", arch: "upper", between: [19, Number.NaN] }] });
    expect(betweenIssues).toEqual([
      expect.objectContaining({ path: "$.supernumeraries[0].between[0]", code: "invalid-tooth-code" }),
      expect.objectContaining({ path: "$.supernumeraries[0].between[1]", code: "non-finite-number" }),
    ]);
  });

  it("rejects prototype pollution keys at every nesting level", () => {
    for (const key of ["__proto__", "constructor", "prototype"]) {
      const root = JSON.parse(`{"${key}":{"polluted":true}}`) as unknown;
      expect(issuesOf(root)[0]).toMatchObject({ path: `$.${key}`, code: "prototype-pollution" });
    }
    expect(issuesOf(JSON.parse('{"statuses":{"__proto__":"caries"}}'))[0]).toMatchObject({
      path: "$.statuses.__proto__",
      code: "prototype-pollution",
    });
    expect(issuesOf(JSON.parse('{"notes":{"constructor":"note"}}'))[0]).toMatchObject({
      path: "$.notes.constructor",
      code: "prototype-pollution",
    });
    expect(
      issuesOf(JSON.parse('{"supernumeraries":[{"id":"x","arch":"upper","prototype":"bad"}]}'))[0],
    ).toMatchObject({
      path: "$.supernumeraries[0].prototype",
      code: "prototype-pollution",
    });
    expect(issuesOf(Object.assign(Object.create({ dentition: "primary" }) as object, {}))[0]).toMatchObject({
      path: "$",
      code: "invalid-type",
    });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it("exposes issues on manually constructed errors", () => {
    const empty = new TeethChartSpecError([]);
    expect(empty.issues).toEqual([]);
    expect(empty.message).toBe("Invalid teeth chart spec.");
    const custom = new TeethChartSpecError([], "Custom message");
    expect(custom.message).toBe("Custom message");
  });
});

describe("teeth chart spec serialization", () => {
  it("round-trips state through serialize and create as JSON-safe data", () => {
    const originalSpec = {
      version: 1,
      name: "Round trip",
      dentition: "mixed",
      notation: "FDI",
      renderer: "svg",
      theme: "paper",
      statuses: { 11: "filled", 46: "implant" },
      supernumeraries: [
        { id: "s1", label: "Extra", arch: "upper", between: [11, 21], side: "palatal", kind: "tuberculate" },
      ],
      notes: { 11: "Composite", 46: "Implant placed" },
    } satisfies TeethChartSpec;

    const state = createTeethChartFromSpec(originalSpec);
    const serialized = serializeTeethChartSpec(state);
    expect(serialized).toEqual({
      version: 1,
      dentition: "mixed",
      notation: "FDI",
      renderer: "svg",
      theme: "paper",
      statuses: { 11: "filled", 46: "implant" },
      supernumeraries: [
        { id: "s1", label: "Extra", arch: "upper", between: [11, 21], side: "palatal", kind: "tuberculate" },
      ],
      notes: { 11: "Composite", 46: "Implant placed" },
    });
    expect(serialized.version).toBe(1);
    expect(JSON.parse(JSON.stringify(serialized))).toEqual(serialized);
    expect(createTeethChartFromSpec(serialized)).toEqual(state);
    expect(createTeethChartFromSpec(JSON.parse(JSON.stringify(serialized)))).toEqual(state);
    expect(serializeTeethChartSpec(createTeethChartFromSpec(serialized))).toEqual(serialized);
  });

  it("adds version 1, strips undefined optional fields and rejects invalid input", () => {
    expect(serializeTeethChartSpec({})).toEqual({ version: 1 });
    expect(
      serializeTeethChartSpec({
        version: 1,
        name: undefined,
        dentition: undefined,
        statuses: { 11: "caries" },
      } as unknown as Omit<TeethChartSpec, "version"> & { version?: 1 }),
    ).toEqual({ version: 1, statuses: { 11: "caries" } });
    const invalidStatus = { statuses: { 19: "caries" } } as unknown as TeethChartSpec;
    expect(() => serializeTeethChartSpec(invalidStatus)).toThrow(TeethChartSpecError);
    const invalidVersion = { version: 2 } as unknown as Omit<TeethChartSpec, "version"> & { version?: 1 };
    expect(() => serializeTeethChartSpec(invalidVersion)).toThrow(TeethChartSpecError);
    expect(() => serializeTeethChartSpec(null as unknown as TeethChartSpec)).toThrow(TeethChartSpecError);
  });
});
