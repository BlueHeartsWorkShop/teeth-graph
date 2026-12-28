import type { Dentition, FdiTooth, SupernumeraryTooth, ToothStatus } from "@blueheartsworkshop/teeth-graph";
import { getToothQuadrant, isFdiTooth, isPrimaryTooth } from "@blueheartsworkshop/teeth-graph";
import * as THREE from "three";

export type Arch = SupernumeraryTooth["arch"];

export interface ArchLayout {
  archPositions: Map<FdiTooth, THREE.Vector3>;
  archBounds: Record<Arch, THREE.Box3>;
  archCenters: Record<Arch, THREE.Vector3>;
  archMixedOffsets: Map<FdiTooth, THREE.Vector3>;
  mixedOffsets: Map<FdiTooth, THREE.Vector3>;
  impactedOffsets: Map<FdiTooth, THREE.Vector3>;
}

export function getArch(tooth: FdiTooth): Arch {
  return getToothQuadrant(tooth) <= 2 ? "upper" : "lower";
}

export function archInward(position: THREE.Vector3, center: THREE.Vector3): THREE.Vector3 {
  const inward = new THREE.Vector3(center.x - position.x, 0, center.z - position.z);
  return inward.lengthSq() > 0 ? inward.normalize() : inward.set(0, 0, -1);
}

export function transformArchOffsetToParent(
  positionInArch: THREE.Vector3,
  offsetInArch: THREE.Vector3,
  group: THREE.Object3D,
  parent: THREE.Object3D,
): THREE.Vector3 {
  const toParent = new THREE.Matrix4().copy(parent.matrixWorld).invert().multiply(group.matrixWorld);
  return positionInArch
    .clone()
    .add(offsetInArch)
    .applyMatrix4(toParent)
    .sub(positionInArch.clone().applyMatrix4(toParent));
}

export function captureArchLayout(
  model: THREE.Object3D,
  lowerJawGroup: THREE.Object3D | null,
  toothMeshes: ReadonlyMap<FdiTooth, THREE.Object3D>,
): ArchLayout {
  const archPositions = new Map<FdiTooth, THREE.Vector3>();
  const archBounds = { upper: new THREE.Box3(), lower: new THREE.Box3() };
  const archCenters = { upper: new THREE.Vector3(), lower: new THREE.Vector3() };
  const archMixedOffsets = new Map<FdiTooth, THREE.Vector3>();
  const mixedOffsets = new Map<FdiTooth, THREE.Vector3>();
  const impactedOffsets = new Map<FdiTooth, THREE.Vector3>();

  model.updateWorldMatrix(true, true);

  for (const [tooth, mesh] of toothMeshes) {
    const arch = getArch(tooth);
    const group = arch === "lower" ? (lowerJawGroup ?? model) : model;
    const position = group.worldToLocal(mesh.getWorldPosition(new THREE.Vector3()));
    archPositions.set(tooth, position);
    archBounds[arch].expandByPoint(position);
  }

  for (const arch of ["upper", "lower"] as const) {
    archBounds[arch].getCenter(archCenters[arch]);
  }

  for (const [tooth, position] of archPositions) {
    const arch = getArch(tooth);
    const impactedInArch = new THREE.Vector3(0, arch === "upper" ? 0.18 : -0.18, 0);
    const impactedGroup = arch === "lower" ? (lowerJawGroup ?? model) : model;
    const impactedParent = toothMeshes.get(tooth)?.parent ?? model;
    impactedOffsets.set(tooth, transformArchOffsetToParent(position, impactedInArch, impactedGroup, impactedParent));

    if (isPrimaryTooth(tooth)) {
      const mixedInArch = archInward(position, archCenters[arch]).multiplyScalar(0.1);
      mixedInArch.y = arch === "upper" ? -0.06 : 0.06;
      archMixedOffsets.set(tooth, mixedInArch.clone());

      const mixedGroup = arch === "lower" ? (lowerJawGroup ?? model) : model;
      const mixedParent = toothMeshes.get(tooth)?.parent ?? model;
      mixedOffsets.set(tooth, transformArchOffsetToParent(position, mixedInArch, mixedGroup, mixedParent));
    }
  }

  return { archPositions, archBounds, archCenters, archMixedOffsets, mixedOffsets, impactedOffsets };
}

export function getEffectiveArchPosition(
  layout: ArchLayout,
  tooth: FdiTooth,
  dentition: Dentition,
): THREE.Vector3 | undefined {
  const base = layout.archPositions.get(tooth);
  if (base === undefined) return undefined;
  if (dentition === "mixed") {
    const offset = layout.archMixedOffsets.get(tooth);
    if (offset) return base.clone().add(offset);
  }
  return base.clone();
}

export function isToothVisible(tooth: FdiTooth, dentition: Dentition, missingSet: ReadonlySet<FdiTooth>): boolean {
  return !missingSet.has(tooth) && (dentition === "mixed" || isPrimaryTooth(tooth) === (dentition === "primary"));
}

export function applyToothTransform(
  mesh: THREE.Object3D,
  params: {
    dentition: Dentition;
    status: ToothStatus | undefined;
    basePosition: THREE.Vector3 | undefined;
    baseScale: THREE.Vector3 | undefined;
    mixedOffset: THREE.Vector3 | undefined;
    impactedOffset: THREE.Vector3 | undefined;
  },
): void {
  if (params.basePosition) mesh.position.copy(params.basePosition);
  if (params.baseScale) mesh.scale.copy(params.baseScale);
  if (params.dentition === "mixed" && params.mixedOffset) mesh.position.add(params.mixedOffset);
  if (params.status === "impacted" && params.impactedOffset) mesh.position.add(params.impactedOffset);
  if (params.status === "retained-root") mesh.scale.y *= 0.55;
}

export function computeSupernumeraryPosition(
  tooth: SupernumeraryTooth,
  layout: ArchLayout,
  dentition: Dentition,
): THREE.Vector3 {
  const { arch, between, near } = tooth;
  const reference = between?.[0] ?? near;
  const first =
    reference !== undefined && isFdiTooth(reference) && getArch(reference) === arch
      ? getEffectiveArchPosition(layout, reference, dentition)
      : undefined;
  const second =
    between && isFdiTooth(between[1]) && getArch(between[1]) === arch
      ? getEffectiveArchPosition(layout, between[1], dentition)
      : undefined;
  const center = layout.archCenters[arch];
  const position = center.clone();
  const front = layout.archBounds[arch].max.z;
  position.z = Number.isFinite(front) ? front : 0.5;
  if (first && !between) position.copy(first);
  if (first && second) position.copy(first).lerp(second, 0.5);

  const terminal = near !== undefined && isFdiTooth(near) && near % 10 === (isPrimaryTooth(near) ? 5 : 8);
  const side = tooth.side ?? (between ? "lingual" : terminal ? "distal" : near !== undefined ? "lingual" : "center");
  const inward = archInward(position, center);
  if (side === "mesial" || side === "distal") {
    const flank = Math.sign(position.x - center.x) || (first ? Math.sign(first.x - center.x) : 0);
    const tangent = new THREE.Vector3(-inward.z, 0, inward.x);
    position.addScaledVector(tangent, flank * (side === "distal" ? 0.19 : -0.19));
  } else if (side !== "center") {
    position.addScaledVector(inward, side === "buccal" ? -0.15 : 0.15);
  }

  if (tooth.status === "impacted") {
    position.y += arch === "upper" ? 0.18 : -0.18;
  }
  return position;
}
