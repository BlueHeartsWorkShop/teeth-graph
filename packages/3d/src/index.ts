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
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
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

// Neutral white tint lets baked vertex-color enamel gradients (cervical dentin -> incisal white + groove AO) shine through
const DEFAULT_ENAMEL_PERM = 0xffffff;
const DEFAULT_ENAMEL_PRIM = 0xfefefe;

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

  const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
  camera.position.set(0, 0.42, 3.35);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);

  // Studio IBL environment map for realistic enamel & moist gingiva specular reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.5;
  controls.maxDistance = 6.5;
  controls.target.set(0, 0.0, 0.05);
  controls.update();

  // Studio 3-point dental photography lighting with soft shadows
  const hemiLight = new THREE.HemisphereLight(0xf8fbff, 0x7c8594, 0.75);
  hemiLight.position.set(0, 4, 2);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff9f0, 1.35);
  keyLight.position.set(2.4, 3.8, 4.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 12.0;
  keyLight.shadow.camera.left = -1.6;
  keyLight.shadow.camera.right = 1.6;
  keyLight.shadow.camera.top = 1.6;
  keyLight.shadow.camera.bottom = -1.6;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.012;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdceeff, 0.55);
  fillLight.position.set(-2.8, 1.2, 2.6);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xcbe8ff, 0.65);
  rimLight.position.set(-2.5, 2.0, -3.2);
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
          obj.castShadow = true;
          obj.receiveShadow = true;
          const hasVColor = Boolean(obj.geometry.getAttribute("color"));
          const tooth = parseToothFromName(obj.name);
          if (tooth !== undefined) {
            // Upgrade each tooth to MeshPhysicalMaterial with wet enamel clearcoat & baked vertex-color gradient
            const mat = new THREE.MeshPhysicalMaterial({
              color: 0xffffff,
              vertexColors: hasVColor,
              roughness: 0.17,
              metalness: 0.0,
              clearcoat: 0.85,
              clearcoatRoughness: 0.11,
              ior: 1.54,
              envMapIntensity: 1.05,
            });
            if (obj.material instanceof THREE.Material) obj.material.dispose();
            obj.material = mat;
            obj.userData.tooth = tooth;
            toothMeshes.set(tooth, obj);
          } else {
            // Moist anatomical gingiva with soft clearcoat & subtle sheen
            const mat = new THREE.MeshPhysicalMaterial({
              color: 0xffffff,
              vertexColors: hasVColor,
              roughness: 0.34,
              metalness: 0.0,
              clearcoat: 0.55,
              clearcoatRoughness: 0.24,
              sheen: 0.25,
              sheenRoughness: 0.6,
              sheenColor: new THREE.Color(0xffd6dc),
              envMapIntensity: 0.8,
            });
            if (obj.material instanceof THREE.Material) obj.material.dispose();
            obj.material = mat;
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
      camera.position.set(0, 0.42, 3.35);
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
      envTexture.dispose();
      pmrem.dispose();
      for (const mesh of toothMeshes.values()) {
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
      }
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
