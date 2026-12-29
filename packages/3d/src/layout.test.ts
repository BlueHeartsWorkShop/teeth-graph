import type { FdiTooth, SupernumeraryTooth } from "@blueheartsworkshop/teeth-graph";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  applyToothTransform,
  archInward,
  captureArchLayout,
  computeSupernumeraryPosition,
  getArch,
  getEffectiveArchPosition,
  isToothVisible,
} from "./layout.js";

const PRIMARY_PERMANENT_PAIRS: readonly (readonly [FdiTooth, FdiTooth])[] = [
  [51, 11],
  [55, 15],
  [75, 35],
  [81, 41],
];

function createFixture(rotatedAndScaled = false) {
  const model = new THREE.Group();
  const lowerJaw = new THREE.Group();
  lowerJaw.name = "lower_jaw";
  lowerJaw.position.set(0, 0.5, 0.2);
  model.add(lowerJaw);

  const upperNested = rotatedAndScaled ? new THREE.Group() : model;
  if (rotatedAndScaled) {
    upperNested.position.set(0.3, 0.1, -0.2);
    upperNested.rotation.set(0.22, -0.31, 0.17);
    upperNested.scale.set(1.4, 0.8, 1.2);
    model.add(upperNested);
  }

  const toothMeshes = new Map<FdiTooth, THREE.Mesh>();
  const basePositions = new Map<FdiTooth, THREE.Vector3>();
  const baseScales = new Map<FdiTooth, THREE.Vector3>();

  const coords: Readonly<Partial<Record<FdiTooth, readonly [number, number, number]>>> = {
    11: [0.15, 0.1, 0.8],
    15: [0.55, 0.1, 0.2],
    51: [0.12, 0.08, 0.65],
    61: [-0.12, 0.08, 0.65],
    55: [0.48, 0.08, 0.15],
    35: [-0.55, -0.1, 0.2],
    41: [0.15, -0.1, 0.8],
    75: [-0.48, -0.08, 0.15],
    81: [0.12, -0.08, 0.65],
  };

  for (const [key, pos] of Object.entries(coords)) {
    const tooth = Number(key) as FdiTooth;
    const mesh = new THREE.Mesh();
    mesh.name = `tooth_${tooth}`;
    mesh.position.set(pos[0], pos[1], pos[2]);
    const arch = getArch(tooth);
    if (arch === "lower") lowerJaw.add(mesh);
    else upperNested.add(mesh);
    toothMeshes.set(tooth, mesh);
    basePositions.set(tooth, mesh.position.clone());
    baseScales.set(tooth, mesh.scale.clone());
  }

  model.updateWorldMatrix(true, true);
  return { model, lowerJaw, toothMeshes, basePositions, baseScales };
}

function cloneVectorMap(map: ReadonlyMap<FdiTooth, THREE.Vector3>): Map<FdiTooth, THREE.Vector3> {
  const copy = new Map<FdiTooth, THREE.Vector3>();
  for (const [k, v] of map) copy.set(k, v.clone());
  return copy;
}

describe("3D layout helpers", () => {
  it("shifts primary teeth consistently in mixed mode whether permanent successor is present or missing (Issue #1)", () => {
    const { model, lowerJaw, toothMeshes, basePositions, baseScales } = createFixture();
    const layout = captureArchLayout(model, lowerJaw, toothMeshes);

    for (const [primary, permanent] of PRIMARY_PERMANENT_PAIRS) {
      const mesh = toothMeshes.get(primary);
      const basePos = basePositions.get(primary);
      const baseScale = baseScales.get(primary);
      const mixedOffset = layout.mixedOffsets.get(primary);
      if (!mesh || !basePos || !baseScale || !mixedOffset) {
        throw new Error(`Missing fixture data for ${primary}`);
      }

      // Apply in mixed mode (missing set is irrelevant to transform, matching 2D & Issue #1 fix)
      applyToothTransform(mesh, {
        dentition: "mixed",
        status: undefined,
        basePosition: basePos,
        baseScale,
        mixedOffset,
        impactedOffset: layout.impactedOffsets.get(primary),
      });
      const expected = basePos.clone().add(mixedOffset);
      expect(mesh.position.distanceTo(expected)).toBeLessThan(1e-6);
      expect(mixedOffset.length()).toBeGreaterThan(0);

      // Permanent successor visibility respects missingSet independently
      expect(isToothVisible(permanent, "mixed", new Set())).toBe(true);
      expect(isToothVisible(permanent, "mixed", new Set([permanent]))).toBe(false);
      expect(isToothVisible(primary, "mixed", new Set([permanent]))).toBe(true);
    }
  });

  it("hides all permanent teeth and keeps all primary teeth shifted when every permanent tooth is missing", () => {
    const { model, lowerJaw, toothMeshes, basePositions, baseScales } = createFixture();
    const layout = captureArchLayout(model, lowerJaw, toothMeshes);
    const allPermanentMissing = new Set<FdiTooth>([11, 15, 35, 41]);

    for (const permanent of allPermanentMissing) {
      expect(isToothVisible(permanent, "mixed", allPermanentMissing)).toBe(false);
    }
    for (const [primary] of PRIMARY_PERMANENT_PAIRS) {
      expect(isToothVisible(primary, "mixed", allPermanentMissing)).toBe(true);
      const mesh = toothMeshes.get(primary);
      const basePos = basePositions.get(primary);
      const baseScale = baseScales.get(primary);
      const mixedOffset = layout.mixedOffsets.get(primary);
      if (!mesh || !basePos || !baseScale || !mixedOffset) {
        throw new Error(`Missing fixture data for ${primary}`);
      }
      applyToothTransform(mesh, {
        dentition: "mixed",
        status: undefined,
        basePosition: basePos,
        baseScale,
        mixedOffset,
        impactedOffset: layout.impactedOffsets.get(primary),
      });
      expect(mesh.position.distanceTo(basePos)).toBeGreaterThan(0.05);
    }
  });

  it("resets cleanly without drift across primary -> mixed -> primary -> permanent -> mixed transitions", () => {
    const { model, lowerJaw, toothMeshes, basePositions, baseScales } = createFixture();
    const layout = captureArchLayout(model, lowerJaw, toothMeshes);

    for (const [tooth, mesh] of toothMeshes) {
      const basePos = basePositions.get(tooth);
      const baseScale = baseScales.get(tooth);
      if (!basePos || !baseScale) throw new Error(`Missing base for ${tooth}`);
      const mixedOffset = layout.mixedOffsets.get(tooth);
      const impactedOffset = layout.impactedOffsets.get(tooth);

      for (const dentition of ["primary", "mixed", "primary", "permanent", "mixed"] as const) {
        applyToothTransform(mesh, {
          dentition,
          status: undefined,
          basePosition: basePos,
          baseScale,
          mixedOffset,
          impactedOffset,
        });
        const expected = dentition === "mixed" && mixedOffset ? basePos.clone().add(mixedOffset) : basePos.clone();
        expect(mesh.position.distanceTo(expected)).toBeLessThan(1e-6);
        expect(mesh.scale.distanceTo(baseScale)).toBeLessThan(1e-6);
      }
    }
  });

  it("combines mixed + impacted offsets and mixed + retained-root scaling", () => {
    const { model, lowerJaw, toothMeshes, basePositions, baseScales } = createFixture();
    const layout = captureArchLayout(model, lowerJaw, toothMeshes);
    const mesh = toothMeshes.get(51);
    const basePos = basePositions.get(51);
    const baseScale = baseScales.get(51);
    const mixedOffset = layout.mixedOffsets.get(51);
    const impactedOffset = layout.impactedOffsets.get(51);
    if (!mesh || !basePos || !baseScale || !mixedOffset || !impactedOffset) {
      throw new Error("Missing fixture data for 51");
    }

    applyToothTransform(mesh, {
      dentition: "mixed",
      status: "impacted",
      basePosition: basePos,
      baseScale,
      mixedOffset,
      impactedOffset,
    });
    expect(mesh.position.distanceTo(basePos.clone().add(mixedOffset).add(impactedOffset))).toBeLessThan(1e-6);
    expect(mesh.scale.distanceTo(baseScale)).toBeLessThan(1e-6);

    applyToothTransform(mesh, {
      dentition: "mixed",
      status: "retained-root",
      basePosition: basePos,
      baseScale,
      mixedOffset,
      impactedOffset,
    });
    expect(mesh.position.distanceTo(basePos.clone().add(mixedOffset))).toBeLessThan(1e-6);
    expect(mesh.scale.y).toBeCloseTo(baseScale.y * 0.55, 6);
  });

  it("transforms mixed and impacted offsets accurately into rotated/scaled nested parent space", () => {
    const { model, lowerJaw, toothMeshes, basePositions, baseScales } = createFixture(true);
    const layout = captureArchLayout(model, lowerJaw, toothMeshes);

    for (const primary of [51, 55] as const) {
      const mesh = toothMeshes.get(primary);
      const basePos = basePositions.get(primary);
      const baseScale = baseScales.get(primary);
      const archPos = layout.archPositions.get(primary);
      const mixedOffset = layout.mixedOffsets.get(primary);
      const impactedOffset = layout.impactedOffsets.get(primary);
      if (!mesh || !basePos || !baseScale || !archPos || !mixedOffset || !impactedOffset) {
        throw new Error(`Missing fixture data for ${primary}`);
      }

      model.updateWorldMatrix(true, true);
      const baseWorld = mesh.getWorldPosition(new THREE.Vector3());

      // Expected mixed displacement in upper arch frame (model world space)
      const expectedMixed = archInward(archPos, layout.archCenters.upper).multiplyScalar(0.1);
      expectedMixed.y = -0.06;
      applyToothTransform(mesh, {
        dentition: "mixed",
        status: undefined,
        basePosition: basePos,
        baseScale,
        mixedOffset,
        impactedOffset,
      });
      model.updateWorldMatrix(true, true);
      const mixedWorldDelta = mesh.getWorldPosition(new THREE.Vector3()).sub(baseWorld);
      expect(mixedWorldDelta.distanceTo(expectedMixed)).toBeLessThan(1e-5);

      // Expected impacted displacement in upper arch frame
      const expectedImpacted = new THREE.Vector3(0, 0.18, 0);
      applyToothTransform(mesh, {
        dentition: "primary",
        status: "impacted",
        basePosition: basePos,
        baseScale,
        mixedOffset,
        impactedOffset,
      });
      model.updateWorldMatrix(true, true);
      const impactedWorldDelta = mesh.getWorldPosition(new THREE.Vector3()).sub(baseWorld);
      expect(impactedWorldDelta.distanceTo(expectedImpacted)).toBeLessThan(1e-5);
    }
  });

  it("moves supernumerary teeth referencing primary teeth in mixed mode without mutating layout", () => {
    const { model, lowerJaw, toothMeshes } = createFixture();
    const layout = captureArchLayout(model, lowerJaw, toothMeshes);
    const savedPositions = cloneVectorMap(layout.archPositions);
    const savedOffsets = cloneVectorMap(layout.archMixedOffsets);

    const primaryNear: SupernumeraryTooth = { id: "near-51", arch: "upper", near: 51, side: "palatal" };
    const primaryBetween: SupernumeraryTooth = {
      id: "between-51-61",
      arch: "upper",
      between: [51, 61],
      side: "palatal",
    };
    const mixedBetween: SupernumeraryTooth = {
      id: "between-11-51",
      arch: "upper",
      between: [11, 51],
      side: "palatal",
    };
    const permanentNear: SupernumeraryTooth = { id: "near-11", arch: "upper", near: 11, side: "palatal" };

    expect(
      computeSupernumeraryPosition(primaryNear, layout, "mixed").distanceTo(
        computeSupernumeraryPosition(primaryNear, layout, "primary"),
      ),
    ).toBeGreaterThan(0.05);
    expect(
      computeSupernumeraryPosition(primaryBetween, layout, "mixed").distanceTo(
        computeSupernumeraryPosition(primaryBetween, layout, "primary"),
      ),
    ).toBeGreaterThan(0.05);
    expect(
      computeSupernumeraryPosition(mixedBetween, layout, "mixed").distanceTo(
        computeSupernumeraryPosition(mixedBetween, layout, "primary"),
      ),
    ).toBeGreaterThan(0.02);
    expect(
      computeSupernumeraryPosition(permanentNear, layout, "mixed").distanceTo(
        computeSupernumeraryPosition(permanentNear, layout, "primary"),
      ),
    ).toBeLessThan(1e-6);

    // Verify getEffectiveArchPosition returns clones and never mutates layout
    const effective = getEffectiveArchPosition(layout, 51, "mixed");
    effective?.set(999, 999, 999);

    for (const [tooth, orig] of savedPositions) {
      expect(layout.archPositions.get(tooth)?.distanceTo(orig)).toBeLessThan(1e-6);
    }
    for (const [tooth, orig] of savedOffsets) {
      expect(layout.archMixedOffsets.get(tooth)?.distanceTo(orig)).toBeLessThan(1e-6);
    }
  });
});
