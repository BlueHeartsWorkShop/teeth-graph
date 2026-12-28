/**
 * WebGL 치열궁 뷰의 생성, 상태 관리 및 리소스 해제 API.
 *
 * @packageDocumentation
 */

import {
  type ChartTheme,
  type Dentition,
  type FdiTooth,
  getToothQuadrant,
  isFdiTooth,
  isPrimaryTooth,
  type SupernumeraryKind,
  type SupernumeraryTooth,
  TOOTH_STATUS_COLORS,
  type ToothStatus,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createDentalPbrTextures } from "./textures.js";

/**
 * 3D 장면의 표시 상태. 과잉치는 별도의 문자열 식별자를 사용합니다.
 *
 * 컨트롤러에서 일부 필드만 갱신할 수 있습니다. 필드를 생략하면 현재 값을 유지하며,
 * 명시적으로 undefined를 전달하면 해당 필드의 장면 기본값을 사용합니다.
 */
export interface TeethGraph3DState {
  /** 선택 강조를 적용할 FDI 코드. 보이는 치아에서는 선택색이 상태색보다 우선합니다. */
  selected?: readonly FdiTooth[] | undefined;
  /** 메시를 숨기고 포인터 선택 대상에서 제외할 FDI 코드. */
  missing?: readonly FdiTooth[] | undefined;
  /**
   * 보이는 치아에 적용할 FDI 상태 맵. 치아를 숨기려면 missing 목록에 포함하세요.
   * 이 맵의 "missing" 상태에는 기본 법랑질 재질을 사용합니다.
   */
  statuses?: ToothStatusMap | undefined;
  /** 지정한 악궁에 표시할 과잉치 목록. 변경 시 새 배열을 전달하세요. */
  supernumerary?: readonly SupernumeraryTooth[] | undefined;
  /** 표시할 치열. 기본값은 "permanent"이며 "mixed"는 영구치와 유치를 함께 표시합니다. */
  dentition?: Dentition | undefined;
  /**
   * lower_jaw 노드에 적용할 하악 회전 비율. 0은 닫힘, 1은 최대 열림이며
   * 범위를 벗어난 값은 경계값으로 제한합니다.
   */
  jawOpen?: number | undefined;
  /** 장면 배경색과 선택 강조색을 정하는 테마. 기본값은 default입니다. */
  theme?: ChartTheme | undefined;
  /** 테마 배경색 대신 사용할 Three.js 색상 문자열. */
  background?: string | undefined;
}

/**
 * 초기 3D 장면 상태, 모델 URL 및 로딩·포인터 콜백.
 *
 * 초기에 턱 벌림 값을 생략하면 0.25를 사용합니다. 콜백은 컨트롤러 생성 시 전달합니다.
 */
export interface TeethGraph3DOptions extends TeethGraph3DState {
  /**
   * 사용자 지정 GLB 모델의 URL. 생략하면 번들에 포함된 치열궁 모델을 사용합니다.
   * 치아와 하악 노드의 명명 규칙은 {@link createTeethGraph3D}를 참조하세요.
   */
  modelUrl?: string | undefined;
  /**
   * 포인터를 누른 위치와 뗀 위치 사이의 거리가 5 CSS 픽셀 이하이고, 뗀 위치에서
   * 보이는 치아가 감지되면 해당 치아의 FDI 코드로 호출합니다.
   */
  onToothClick?: ((tooth: FdiTooth) => void) | undefined;
  /**
   * 포인터 이동 중 감지된 치아가 바뀌면 호출합니다. 보이는 치아를 감지하면 FDI 코드를,
   * 이전에 감지하던 치아에서 벗어나 감지되는 치아가 없으면 null을 전달합니다.
   */
  onToothHover?: ((tooth: FdiTooth | null) => void) | undefined;
  /** 보이는 과잉치를 클릭하면 해당 과잉치 데이터로 호출합니다. */
  onSupernumeraryClick?: ((tooth: SupernumeraryTooth) => void) | undefined;
  /** 포인터가 감지한 과잉치가 바뀌면 호출하며, 감지되는 과잉치가 없으면 null을 전달합니다. */
  onSupernumeraryHover?: ((tooth: SupernumeraryTooth | null) => void) | undefined;
  /** GLB를 장면에 추가하고 현재 치아 및 턱 상태를 적용한 뒤 호출합니다. */
  onLoad?: (() => void) | undefined;
  /** GLB 로더가 오류를 보고하면 호출합니다. WebGL 초기화 중의 예외는 호출자에게 전파됩니다. */
  onError?: ((error: unknown) => void) | undefined;
}

/**
 * 생성된 3D 장면의 상태, 카메라 및 생명주기를 제어하는 핸들.
 *
 * 뷰를 제거할 때 dispose()를 호출해 프레임 루프와 WebGL 리소스를 해제해야 합니다.
 */
export interface TeethGraph3DController {
  /**
   * 전달한 필드를 현재 상태에 얕게 병합한 뒤 장면에 적용합니다. 배열과 상태 맵은 필드 단위로 교체합니다.
   *
   * @param next - 변경할 상태 필드. 생략한 필드는 유지합니다.
   * @returns 반환값은 없습니다.
   */
  setState(next: TeethGraph3DState): void;
  /**
   * 카메라 위치와 OrbitControls의 주시점을 초기값으로 되돌립니다.
   *
   * @returns 반환값은 없습니다.
   */
  resetCamera(): void;
  /**
   * 프레임 루프를 종료하고 구독, 컨트롤 및 GPU 리소스를 해제한 뒤 Canvas를 제거합니다.
   * 진행 중인 GLB 요청이 완료된 후의 로드·오류 콜백은 호출하지 않습니다.
   *
   * @returns 반환값은 없습니다. 반복 호출은 아무 동작도 하지 않습니다.
   */
  dispose(): void;
}

const THEME_SCENE_BG: Readonly<Record<ChartTheme, string>> = {
  default: "#f8fafc",
  clinical: "#eef6ff",
  radiology: "#070c14",
  pediatric: "#fff8ee",
  "high-contrast": "#000000",
  paper: "#f5f2eb",
};

const THEME_SELECTED_COLOR: Readonly<Record<ChartTheme, number>> = {
  default: 0x2563eb,
  clinical: 0x0284c7,
  radiology: 0x38bdf8,
  pediatric: 0xf97316,
  "high-contrast": 0xfde047,
  paper: 0x44403c,
};

// Neutral white tint lets baked vertex-color enamel gradients (cervical dentin -> incisal white + groove AO) shine through
const DEFAULT_ENAMEL = 0xffffff;

// Radius and height pairs from the root tip to the occlusal surface (+Y).
const SUPERNUMERARY_PROFILES: Readonly<Record<SupernumeraryKind, readonly (readonly [number, number])[]>> = {
  conical: [
    [0, -0.08],
    [0.027, -0.055],
    [0.046, -0.01],
    [0.054, 0.025],
    [0.042, 0.055],
    [0.015, 0.11],
    [0, 0.12],
  ],
  tuberculate: [
    [0, -0.07],
    [0.036, -0.052],
    [0.047, -0.01],
    [0.069, 0.03],
    [0.064, 0.067],
    [0.039, 0.091],
    [0, 0.084],
  ],
  supplemental: [
    [0, -0.09],
    [0.036, -0.067],
    [0.052, -0.02],
    [0.076, 0.024],
    [0.074, 0.078],
    [0.05, 0.101],
    [0, 0.105],
  ],
  odontoma: [
    [0, -0.061],
    [0.046, -0.057],
    [0.072, -0.035],
    [0.077, 0.012],
    [0.066, 0.046],
    [0.041, 0.061],
    [0, 0.055],
  ],
};

type Arch = SupernumeraryTooth["arch"];
type ToothMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;

function getArch(tooth: FdiTooth): Arch {
  return getToothQuadrant(tooth) <= 2 ? "upper" : "lower";
}

function archInward(position: THREE.Vector3, center: THREE.Vector3): THREE.Vector3 {
  const inward = new THREE.Vector3(center.x - position.x, 0, center.z - position.z);
  return inward.lengthSq() > 0 ? inward.normalize() : inward.set(0, 0, -1);
}

function createEnamelMaterial(maps: ReturnType<typeof createDentalPbrTextures> | undefined, vertexColors = false) {
  const roughnessMap = maps?.enamelRoughnessMap ?? null;
  return new THREE.MeshPhysicalMaterial({
    color: DEFAULT_ENAMEL,
    vertexColors,
    normalMap: maps?.enamelNormalMap ?? null,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughness: roughnessMap ? 1.0 : 0.18,
    roughnessMap,
    metalness: 0.0,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
    ior: 1.62,
    sheen: 0.15,
    sheenColor: new THREE.Color(0xfff8ee),
    sheenRoughness: 0.5,
    envMapIntensity: 0.72,
  });
}

function getSceneBackground(theme: ChartTheme | undefined, background: string | undefined): string {
  if (background !== undefined) return background;
  return theme && Object.hasOwn(THEME_SCENE_BG, theme) ? THEME_SCENE_BG[theme] : THEME_SCENE_BG.default;
}

function getSelectedColor(theme: ChartTheme | undefined): number {
  return theme && Object.hasOwn(THEME_SELECTED_COLOR, theme)
    ? THEME_SELECTED_COLOR[theme]
    : THEME_SELECTED_COLOR.default;
}

function disposeMaterial(material: THREE.Material | THREE.Material[]): void {
  if (Array.isArray(material)) {
    for (const item of material) item.dispose();
  } else {
    material.dispose();
  }
}

function disposeObjectResources(target: THREE.Object3D): void {
  target.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      disposeMaterial(obj.material);
    }
  });
}

function tintEnamel(
  mesh: ToothMesh,
  status: ToothStatus | undefined,
  selected: boolean,
  hovered: boolean,
  selectedHex: number,
) {
  const mat = mesh.material;
  if (selected) {
    mat.color.setHex(selectedHex);
    mat.emissive.setHex(selectedHex);
    mat.emissiveIntensity = hovered ? 0.35 : 0.18;
  } else if (status && status !== "healthy" && status !== "missing" && Object.hasOwn(TOOTH_STATUS_COLORS, status)) {
    mat.color.set(TOOTH_STATUS_COLORS[status]);
    mat.emissive.copy(mat.color);
    mat.emissiveIntensity = hovered ? 0.28 : 0.08;
  } else {
    mat.color.setHex(DEFAULT_ENAMEL);
    mat.emissive.setHex(hovered ? selectedHex : 0x000000);
    mat.emissiveIntensity = hovered ? 0.22 : 0;
  }
}

function parseToothFromName(name: string): FdiTooth | undefined {
  const match = /^tooth_(\d{2})$/.exec(name);
  if (!match) return undefined;
  const code = Number(match[1]);
  return isFdiTooth(code) ? code : undefined;
}

/**
 * 모듈 기준으로 패키지에 포함된 치열궁 GLB의 주소를 계산합니다.
 *
 * @returns 기본 모델의 절대 URL 문자열.
 */
export function getDefaultDentalArchModelUrl(): string {
  return new URL("../assets/dental-arch.glb", import.meta.url).href;
}

/**
 * 컨테이너에 WebGL Canvas를 추가하고 치열궁 GLB를 비동기로 불러옵니다.
 *
 * @remarks
 * 브라우저 DOM, WebGL 및 ResizeObserver가 필요합니다. 성공적인 초기화 후에는 호스트
 * 요소를 제거하기 전에 컨트롤러의 dispose()를 호출하세요. GLB 로드 실패는 onError로 전달됩니다.
 *
 * 사용자 지정 모델에서는 각 치아를 `tooth_11`처럼 `tooth_` 뒤에 유효한 두 자리 FDI
 * 코드가 붙은 메시로 제공합니다. 하나의 코드에는 하나의 메시를 사용하세요. 이름이
 * 일치하지 않는 메시는 잇몸 재질로 처리됩니다. 턱 움직임을 적용하려면 하악에 속하는
 * 치아와 잇몸을 원하는 회전 피벗에 놓은 `lower_jaw` 노드 아래에 배치하세요.
 * UV가 있는 메시에는 절차적으로 생성한 텍스처를 적용하며, 정점 색상이 있으면 사용합니다.
 *
 * @param container - WebGL Canvas를 추가하고 크기를 추적할 HTML 요소.
 * @param initial - 초기 상태, GLB 모델 URL 및 콜백.
 * @returns GLB 로드 완료 전에 사용할 수 있는 장면 컨트롤러.
 *
 * @example
 * ```ts
 * const viewer = createTeethGraph3D(container, { selected: [11] });
 * viewer.setState({ jawOpen: 0.5 });
 * // 화면에서 뷰를 제거할 때 호출합니다.
 * viewer.dispose();
 * ```
 */
export function createTeethGraph3D(container: HTMLElement, initial: TeethGraph3DOptions = {}): TeethGraph3DController {
  const state: TeethGraph3DState = {
    selected: initial.selected ?? [],
    missing: initial.missing ?? [],
    statuses: initial.statuses ?? {},
    supernumerary: initial.supernumerary,
    dentition: initial.dentition ?? "permanent",
    jawOpen: initial.jawOpen,
    theme: initial.theme ?? "default",
    background: initial.background,
  };

  const scene = new THREE.Scene();
  const initialBg = getSceneBackground(state.theme, state.background);
  scene.background = new THREE.Color(initialBg);

  const width = Math.max(container.clientWidth || 480, 1);
  const height = Math.max(container.clientHeight || 340, 1);

  const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
  camera.position.set(0, 0.42, 3.35);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);

  // Studio IBL environment map for realistic enamel & moist gingiva specular reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  scene.environment = environment.texture;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.5;
  controls.maxDistance = 6.5;
  controls.target.set(0, 0.0, 0.05);
  controls.update();

  // Studio 3-point dental photography lighting with soft shadows
  const hemiLight = new THREE.HemisphereLight(0xf8fbff, 0x6b7280, 0.42);
  hemiLight.position.set(0, 4, 2);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff8ef, 1.45);
  keyLight.position.set(2.4, 3.8, 4.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 12.0;
  keyLight.shadow.camera.left = -1.6;
  keyLight.shadow.camera.right = 1.6;
  keyLight.shadow.camera.top = 1.6;
  keyLight.shadow.camera.bottom = -1.6;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.01;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdceeff, 0.45);
  fillLight.position.set(-2.8, 1.2, 2.6);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xd4ecff, 0.55);
  rimLight.position.set(-2.5, 2.0, -3.2);
  scene.add(rimLight);

  const toothMeshes = new Map<FdiTooth, ToothMesh>();
  const basePositions = new Map<FdiTooth, THREE.Vector3>();
  const baseScales = new Map<FdiTooth, THREE.Vector3>();
  const archPositions = new Map<FdiTooth, THREE.Vector3>();
  const mixedOffsets = new Map<FdiTooth, THREE.Vector3>();
  const archBounds = { upper: new THREE.Box3(), lower: new THREE.Box3() };
  const archCenters = { upper: new THREE.Vector3(), lower: new THREE.Vector3() };
  const supernumeraryMeshes = new Map<ToothMesh, SupernumeraryTooth>();
  const modelGeometries = new Set<THREE.BufferGeometry>();
  const modelMaterials = new Set<THREE.Material>();
  let textures: ReturnType<typeof createDentalPbrTextures> | undefined;
  let root: THREE.Object3D | undefined;
  let lowerJawGroup: THREE.Object3D | null = null;
  type PickedTooth = FdiTooth | SupernumeraryTooth | null;
  let hoveredTooth: PickedTooth = null;
  let disposed = false;
  let rafId = 0;

  function captureArchPositions(model: THREE.Object3D) {
    // Normalize nested GLB nodes into each arch's frame before the jaw rotates.
    model.updateWorldMatrix(true, true);
    for (const [tooth, mesh] of toothMeshes) {
      const arch = getArch(tooth);
      const group = arch === "lower" ? (lowerJawGroup ?? model) : model;
      const position = group.worldToLocal(mesh.getWorldPosition(new THREE.Vector3()));
      archPositions.set(tooth, position);
      archBounds[arch].expandByPoint(position);
    }
    for (const arch of ["upper", "lower"] as const) archBounds[arch].getCenter(archCenters[arch]);

    for (const [tooth, position] of archPositions) {
      if (!isPrimaryTooth(tooth)) continue;
      const arch = getArch(tooth);
      const group = arch === "lower" ? (lowerJawGroup ?? model) : model;
      const parent = toothMeshes.get(tooth)?.parent ?? model;
      const offset = archInward(position, archCenters[arch]).multiplyScalar(0.1);
      offset.y = arch === "upper" ? -0.06 : 0.06;
      const toParent = new THREE.Matrix4().copy(parent.matrixWorld).invert().multiply(group.matrixWorld);
      mixedOffsets.set(
        tooth,
        position.clone().add(offset).applyMatrix4(toParent).sub(position.clone().applyMatrix4(toParent)),
      );
    }
  }

  function disposeSupernumeraryMeshes() {
    for (const mesh of supernumeraryMeshes.keys()) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    supernumeraryMeshes.clear();
  }

  function syncSupernumeraryMeshes() {
    if (!root) return;
    disposeSupernumeraryMeshes();

    for (const tooth of state.supernumerary ?? []) {
      const { arch, between, near, kind = "conical", status } = tooth;
      if (status === "missing") continue;
      const reference = between?.[0] ?? near;
      const first =
        reference !== undefined && isFdiTooth(reference) && getArch(reference) === arch
          ? archPositions.get(reference)
          : undefined;
      const second =
        between && isFdiTooth(between[1]) && getArch(between[1]) === arch ? archPositions.get(between[1]) : undefined;
      const center = archCenters[arch];
      const position = center.clone();
      const front = archBounds[arch].max.z;
      position.z = Number.isFinite(front) ? front : 0.5;
      if (first && !between) position.copy(first);
      if (first && second) position.copy(first).lerp(second, 0.5);

      const terminal = near !== undefined && isFdiTooth(near) && near % 10 === (isPrimaryTooth(near) ? 5 : 8);
      const side =
        tooth.side ?? (between ? "lingual" : terminal ? "distal" : near !== undefined ? "lingual" : "center");
      const inward = archInward(position, center);
      if (side === "mesial" || side === "distal") {
        const flank = Math.sign(position.x - center.x) || (first ? Math.sign(first.x - center.x) : 0);
        const tangent = new THREE.Vector3(-inward.z, 0, inward.x);
        position.addScaledVector(tangent, flank * (side === "distal" ? 0.19 : -0.19));
      } else if (side !== "center") {
        position.addScaledVector(inward, side === "buccal" ? -0.15 : 0.15);
      }

      if (status === "impacted") position.y += arch === "upper" ? 0.18 : -0.18;
      const profileDef = Object.hasOwn(SUPERNUMERARY_PROFILES, kind)
        ? SUPERNUMERARY_PROFILES[kind]
        : SUPERNUMERARY_PROFILES.conical;
      const profile = profileDef.map(([radius, height]) => new THREE.Vector2(radius, height));
      const mesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 32), createEnamelMaterial(textures));
      mesh.name = `supernumerary_${tooth.id}`;
      mesh.position.copy(position);
      if (arch === "upper") mesh.rotation.z = Math.PI;
      if (status === "retained-root") mesh.scale.y = 0.55;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const group = arch === "lower" ? (lowerJawGroup ?? root) : root;
      group.add(mesh);
      supernumeraryMeshes.set(mesh, tooth);
    }
  }

  function applyStateToScene() {
    const bg = getSceneBackground(state.theme, state.background);
    scene.background = new THREE.Color(bg);

    const selectedSet = new Set(state.selected ?? []);
    const missingSet = new Set(state.missing ?? []);
    const dentition = state.dentition ?? "permanent";
    const selectedHex = getSelectedColor(state.theme);

    if (lowerJawGroup) {
      const open = Number.isFinite(state.jawOpen) ? Math.max(0, Math.min(1, state.jawOpen as number)) : 0.25;
      // Rotate lower jaw downward around TMJ pivot
      lowerJawGroup.rotation.x = open * 0.42;
    }

    for (const [tooth, mesh] of toothMeshes) {
      const isPrim = isPrimaryTooth(tooth);
      mesh.visible = !missingSet.has(tooth) && (dentition === "mixed" || isPrim === (dentition === "primary"));
      const status = state.statuses?.[tooth];
      const basePosition = basePositions.get(tooth);
      const baseScale = baseScales.get(tooth);
      if (basePosition) mesh.position.copy(basePosition);
      if (baseScale) mesh.scale.copy(baseScale);
      const mixedOffset = mixedOffsets.get(tooth);
      if (dentition === "mixed" && mixedOffset) {
        const successor = tooth - 40;
        if (isFdiTooth(successor) && toothMeshes.has(successor) && !missingSet.has(successor)) {
          mesh.position.add(mixedOffset);
        }
      }
      if (status === "impacted") mesh.position.y += getArch(tooth) === "upper" ? 0.18 : -0.18;
      if (status === "retained-root") mesh.scale.y *= 0.55;
      if (mesh.visible) tintEnamel(mesh, status, selectedSet.has(tooth), hoveredTooth === tooth, selectedHex);
    }

    for (const [mesh, tooth] of supernumeraryMeshes) {
      tintEnamel(mesh, tooth.status, tooth.selected ?? false, hoveredTooth === tooth, selectedHex);
    }
  }

  // Load Blender GLB
  const loader = new GLTFLoader();
  const url = initial.modelUrl ?? getDefaultDentalArchModelUrl();
  loader.load(
    url,
    (gltf) => {
      if (disposed) {
        disposeObjectResources(gltf.scene);
        return;
      }
      root = gltf.scene;
      scene.add(root);

      root.traverse((obj) => {
        if (obj.name === "lower_jaw") {
          lowerJawGroup = obj;
        }
        if (obj instanceof THREE.Mesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
          const hasVColor = Boolean(obj.geometry.getAttribute("color"));
          const hasUV = obj.geometry.hasAttribute("uv");
          if (hasUV) textures ??= createDentalPbrTextures();
          const maps = hasUV ? textures : undefined;
          const tooth = parseToothFromName(obj.name);
          if (tooth !== undefined) {
            disposeMaterial(obj.material);
            obj.material = createEnamelMaterial(maps, hasVColor);
            obj.userData.tooth = tooth;
            toothMeshes.set(tooth, obj);
            basePositions.set(tooth, obj.position.clone());
            baseScales.set(tooth, obj.scale.clone());
          } else {
            const roughnessMap = maps?.gingivaRoughnessMap ?? null;
            const mat = new THREE.MeshPhysicalMaterial({
              color: 0xffffff,
              vertexColors: hasVColor,
              map: maps?.gingivaAlbedoMap ?? null,
              normalMap: maps?.gingivaNormalMap ?? null,
              normalScale: new THREE.Vector2(0.85, 0.85),
              roughness: roughnessMap ? 1.0 : 0.34,
              roughnessMap,
              metalness: 0.0,
              clearcoat: 0.42,
              clearcoatRoughness: 0.24,
              sheen: 0.35,
              sheenRoughness: 0.55,
              sheenColor: new THREE.Color(0xffb8c2),
              ior: 1.38,
              envMapIntensity: 0.62,
            });
            disposeMaterial(obj.material);
            obj.material = mat;
          }
          modelGeometries.add(obj.geometry);
          modelMaterials.add(obj.material);
        }
      });

      captureArchPositions(root);
      syncSupernumeraryMeshes();
      applyStateToScene();
      initial.onLoad?.();
    },
    undefined,
    (err) => {
      if (!disposed) initial.onError?.(err);
    },
  );

  // Raycasting for pointer hover & click
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0;
  let downY = 0;

  function pickTooth(event: PointerEvent): PickedTooth {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, camera);

    const targets = [...toothMeshes.values(), ...supernumeraryMeshes.keys()].filter((mesh) => mesh.visible);
    const hits = raycaster.intersectObjects<ToothMesh>(targets, false);
    const first = hits[0]?.object;
    if (!first) return null;
    return supernumeraryMeshes.get(first) ?? (isFdiTooth(first.userData.tooth) ? first.userData.tooth : null);
  }

  const handlePointerDown = (event: PointerEvent) => {
    downX = event.clientX;
    downY = event.clientY;
  };

  function setHoveredTooth(picked: PickedTooth) {
    if (picked === hoveredTooth) return;
    const previous = hoveredTooth;
    hoveredTooth = picked;
    renderer.domElement.style.cursor = picked !== null ? "pointer" : "grab";
    applyStateToScene();

    const fdi = typeof picked === "number" ? picked : null;
    const supernumerary = typeof picked === "object" ? picked : null;
    if (fdi !== (typeof previous === "number" ? previous : null)) initial.onToothHover?.(fdi);
    if (supernumerary !== (typeof previous === "object" ? previous : null)) {
      initial.onSupernumeraryHover?.(supernumerary);
    }
  }

  const handlePointerMove = (event: PointerEvent) => {
    setHoveredTooth(pickTooth(event));
  };

  const handlePointerLeave = () => setHoveredTooth(null);

  const handlePointerUp = (event: PointerEvent) => {
    const moved = Math.hypot(event.clientX - downX, event.clientY - downY);
    if (moved > 5) return; // Ignore orbit drags
    const picked = pickTooth(event);
    if (typeof picked === "number") initial.onToothClick?.(picked);
    else if (picked) initial.onSupernumeraryClick?.(picked);
  };

  renderer.domElement.addEventListener("pointerdown", handlePointerDown);
  renderer.domElement.addEventListener("pointermove", handlePointerMove);
  renderer.domElement.addEventListener("pointerleave", handlePointerLeave);
  renderer.domElement.addEventListener("pointerup", handlePointerUp);

  const resizeObserver =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          if (disposed) return;
          const w = Math.max(container.clientWidth, 1);
          const h = Math.max(container.clientHeight, 1);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        })
      : undefined;
  resizeObserver?.observe(container);

  function animate() {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return {
    setState(next: TeethGraph3DState) {
      if (disposed) return;
      const previousSupernumerary = state.supernumerary;
      Object.assign(state, next);
      if (state.supernumerary !== previousSupernumerary) syncSupernumeraryMeshes();
      applyStateToScene();
      if (typeof hoveredTooth === "number") {
        if (!toothMeshes.get(hoveredTooth)?.visible) setHoveredTooth(null);
      } else if (hoveredTooth && !state.supernumerary?.includes(hoveredTooth)) {
        setHoveredTooth(null);
      }
    },
    resetCamera() {
      if (disposed) return;
      camera.position.set(0, 0.42, 3.35);
      controls.target.set(0, 0.0, 0.05);
      controls.update();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerleave", handlePointerLeave);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      controls.dispose();
      environment.dispose();
      pmrem.dispose();
      keyLight.shadow.dispose();
      disposeSupernumeraryMeshes();
      for (const geometry of modelGeometries) geometry.dispose();
      for (const material of modelMaterials) material.dispose();
      textures?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
