import {
  type ChartTheme,
  type Dentition,
  type FdiTooth,
  isFdiTooth,
  isPrimaryTooth,
  TOOTH_STATUS_COLORS,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export interface TeethGraph3DState {
  selected?: readonly FdiTooth[] | undefined;
  missing?: readonly FdiTooth[] | undefined;
  statuses?: ToothStatusMap | undefined;
  dentition?: Dentition | undefined;
  /** Jaw opening factor from 0 (closed) to 1 (fully open). */
  jawOpen?: number | undefined;
  theme?: ChartTheme | undefined;
  background?: string | undefined;
}

export interface TeethGraph3DOptions extends TeethGraph3DState {
  /** Custom URL for the GLB model. Defaults to the bundled Blender-generated dental-arch.glb. */
  modelUrl?: string | undefined;
  onToothClick?: ((tooth: FdiTooth) => void) | undefined;
  onToothHover?: ((tooth: FdiTooth | null) => void) | undefined;
  onLoad?: (() => void) | undefined;
  onError?: ((error: unknown) => void) | undefined;
}

export interface TeethGraph3DController {
  setState(next: TeethGraph3DState): void;
  resetCamera(): void;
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

const DEFAULT_ENAMEL_PERM = 0xf4efe6;
const DEFAULT_ENAMEL_PRIM = 0xf7f7f4;

function parseToothFromName(name: string): FdiTooth | undefined {
  const match = /^tooth_(\d{2})$/.exec(name);
  if (!match) return undefined;
  const code = Number(match[1]);
  return isFdiTooth(code) ? code : undefined;
}

export function getDefaultDentalArchModelUrl(): string {
  return new URL("../assets/dental-arch.glb", import.meta.url).href;
}

export function createTeethGraph3D(container: HTMLElement, initial: TeethGraph3DOptions = {}): TeethGraph3DController {
  const state: TeethGraph3DState = {
    selected: initial.selected ?? [],
    missing: initial.missing ?? [],
    statuses: initial.statuses ?? {},
    dentition: initial.dentition ?? "permanent",
    jawOpen: initial.jawOpen ?? 0.25,
    theme: initial.theme ?? "default",
    background: initial.background,
  };

  const scene = new THREE.Scene();
  const initialBg = state.background ?? THEME_SCENE_BG[state.theme ?? "default"];
  scene.background = new THREE.Color(initialBg);

  const width = Math.max(container.clientWidth || 480, 1);
  const height = Math.max(container.clientHeight || 340, 1);

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(0, 0.55, 3.25);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.6;
  controls.maxDistance = 6.5;
  controls.target.set(0, 0.0, 0.05);
  controls.update();

  // Studio 3-point lighting for realistic enamel & gingiva shading
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8d99ae, 1.1);
  hemiLight.position.set(0, 4, 2);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.45);
  keyLight.position.set(2.5, 3.5, 4.0);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xcbe8ff, 0.7);
  rimLight.position.set(-3.0, 1.5, -2.5);
  scene.add(rimLight);

  const toothMeshes = new Map<FdiTooth, THREE.Mesh>();
  let lowerJawGroup: THREE.Object3D | null = null;
  let hoveredTooth: FdiTooth | null = null;
  let disposed = false;
  let rafId = 0;

  function applyStateToScene() {
    const bg = state.background ?? THEME_SCENE_BG[state.theme ?? "default"];
    scene.background = new THREE.Color(bg);

    const selectedSet = new Set(state.selected ?? []);
    const missingSet = new Set(state.missing ?? []);
    const dentition = state.dentition ?? "permanent";
    const selectedHex = THEME_SELECTED_COLOR[state.theme ?? "default"];

    if (lowerJawGroup) {
      const open = Math.max(0, Math.min(1, state.jawOpen ?? 0));
      // Rotate lower jaw downward around TMJ pivot
      lowerJawGroup.rotation.x = open * 0.42;
    }

    for (const [tooth, mesh] of toothMeshes) {
      const isPrim = isPrimaryTooth(tooth);
      const visibleForDentition = dentition === "primary" ? isPrim : !isPrim;
      const isMissing = missingSet.has(tooth);
      mesh.visible = visibleForDentition && !isMissing;
      if (!mesh.visible) continue;

      const mat = mesh.material as THREE.MeshStandardMaterial;
      const status = state.statuses?.[tooth];
      const isSelected = selectedSet.has(tooth);
      const isHovered = hoveredTooth === tooth;

      if (isSelected) {
        mat.color.setHex(selectedHex);
        mat.emissive.setHex(selectedHex);
        mat.emissiveIntensity = isHovered ? 0.35 : 0.18;
      } else if (status && status !== "healthy" && status !== "missing") {
        mat.color.set(TOOTH_STATUS_COLORS[status]);
        mat.emissive.set(TOOTH_STATUS_COLORS[status]);
        mat.emissiveIntensity = isHovered ? 0.28 : 0.08;
      } else {
        mat.color.setHex(isPrim ? DEFAULT_ENAMEL_PRIM : DEFAULT_ENAMEL_PERM);
        mat.emissive.setHex(isHovered ? selectedHex : 0x000000);
        mat.emissiveIntensity = isHovered ? 0.22 : 0.0;
      }
    }
  }

  // Load Blender GLB
  const loader = new GLTFLoader();
  const url = initial.modelUrl ?? getDefaultDentalArchModelUrl();
  loader.load(
    url,
    (gltf) => {
      if (disposed) return;
      const root = gltf.scene;
      scene.add(root);

      root.traverse((obj) => {
        if (obj.name === "lower_jaw") {
          lowerJawGroup = obj;
        }
        if (obj instanceof THREE.Mesh) {
          const tooth = parseToothFromName(obj.name);
          if (tooth !== undefined) {
            // Clone material per tooth so each tooth can be highlighted independently
            const cloned = (obj.material as THREE.MeshStandardMaterial).clone();
            obj.material = cloned;
            obj.userData.tooth = tooth;
            toothMeshes.set(tooth, obj);
          }
        }
      });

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

  function pickTooth(event: PointerEvent): FdiTooth | null {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = [...toothMeshes.values()].filter((m) => m.visible);
    const hits = raycaster.intersectObjects(targets, false);
    const first = hits[0]?.object;
    return first && isFdiTooth(first.userData.tooth) ? first.userData.tooth : null;
  }

  const handlePointerDown = (event: PointerEvent) => {
    downX = event.clientX;
    downY = event.clientY;
  };

  const handlePointerMove = (event: PointerEvent) => {
    const picked = pickTooth(event);
    if (picked !== hoveredTooth) {
      hoveredTooth = picked;
      renderer.domElement.style.cursor = picked !== null ? "pointer" : "grab";
      applyStateToScene();
      initial.onToothHover?.(picked);
    }
  };

  const handlePointerUp = (event: PointerEvent) => {
    const moved = Math.hypot(event.clientX - downX, event.clientY - downY);
    if (moved > 5) return; // Ignore orbit drags
    const picked = pickTooth(event);
    if (picked !== null) {
      initial.onToothClick?.(picked);
    }
  };

  renderer.domElement.addEventListener("pointerdown", handlePointerDown);
  renderer.domElement.addEventListener("pointermove", handlePointerMove);
  renderer.domElement.addEventListener("pointerup", handlePointerUp);

  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });
  resizeObserver.observe(container);

  function animate() {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return {
    setState(next: TeethGraph3DState) {
      Object.assign(state, next);
      applyStateToScene();
    },
    resetCamera() {
      camera.position.set(0, 0.55, 3.25);
      controls.target.set(0, 0.0, 0.05);
      controls.update();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      controls.dispose();
      for (const mesh of toothMeshes.values()) {
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
      }
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
