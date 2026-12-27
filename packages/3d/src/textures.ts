import * as THREE from "three";

const SIZE = 512;
const TAU = 2 * Math.PI;

function seededRandom(seed: number) {
  return () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 0x100000000;
  };
}

function smoothstep(start: number, end: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function periodicNoise(columns: number, rows: number, random: () => number) {
  const grid = Float32Array.from({ length: columns * rows }, () => random() * 2 - 1);
  return (u: number, v: number) => {
    const x = u * columns;
    const y = v * rows;
    const col = Math.floor(x);
    const row = Math.floor(y);
    const nextCol = (col + 1) % columns;
    const nextRow = ((row + 1) % rows) * columns;
    const rowOffset = row * columns;
    const tx = smoothstep(0, 1, x - col);
    const ty = smoothstep(0, 1, y - row);
    const top = (grid[rowOffset + col] ?? 0) * (1 - tx) + (grid[rowOffset + nextCol] ?? 0) * tx;
    const bottom = (grid[nextRow + col] ?? 0) * (1 - tx) + (grid[nextRow + nextCol] ?? 0) * tx;
    return top * (1 - ty) + bottom * ty;
  };
}

function createTexture(
  draw: (context: CanvasRenderingContext2D) => void,
  colorSpace: THREE.ColorSpace = THREE.NoColorSpace,
) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  let context: CanvasRenderingContext2D | null;
  try {
    context = canvas.getContext("2d");
  } catch {
    return null;
  }
  if (!context) return null;

  draw(context);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  // Blender's glTF exporter writes 1 - v. Match the Blender UVMap with canvas row zero at Blender v = 0.
  texture.flipY = true;
  texture.colorSpace = colorSpace;
  return texture;
}

function paintPixels(
  context: CanvasRenderingContext2D,
  pixel: (x: number, y: number, offset: number, data: Uint8ClampedArray) => void,
) {
  const image = context.createImageData(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const offset = (y * SIZE + x) * 4;
      pixel(x, y, offset, image.data);
      image.data[offset + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
}

function paintNormals(context: CanvasRenderingContext2D, heights: Float32Array) {
  paintPixels(context, (x, y, offset, data) => {
    const row = y * SIZE;
    const left = heights[row + ((x + SIZE - 1) % SIZE)] ?? 0;
    const right = heights[row + ((x + 1) % SIZE)] ?? 0;
    const above = heights[((y + SIZE - 1) % SIZE) * SIZE + x] ?? 0;
    const below = heights[((y + 1) % SIZE) * SIZE + x] ?? 0;
    const nx = (left - right) * 0.5;
    // GLB v increases toward the top of the flipped canvas.
    const ny = (below - above) * 0.5;
    const scale = 127.5 / Math.sqrt(nx * nx + ny * ny + 1);
    data[offset] = 127.5 + nx * scale;
    data[offset + 1] = 127.5 + ny * scale;
    data[offset + 2] = 127.5 + scale;
  });
}

function paintRoughness(context: CanvasRenderingContext2D, sample: (u: number, v: number) => number) {
  paintPixels(context, (x, y, offset, data) => {
    const value = sample(x / SIZE, y / SIZE) * 255;
    // Three.js reads roughness from the green channel.
    data[offset] = value;
    data[offset + 1] = value;
    data[offset + 2] = value;
  });
}

function paintEnamelNormal(context: CanvasRenderingContext2D) {
  const random = seededRandom(1029);
  const warp = periodicNoise(7, 12, random);
  const strength = periodicNoise(10, 19, random);
  const heights = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) {
    const v = y / SIZE;
    const fade = smoothstep(0, 0.12, v) * (1 - smoothstep(0.86, 1, v));
    for (let x = 0; x < SIZE; x++) {
      const u = x / SIZE;
      const band = 0.5 + 0.5 * Math.cos(TAU * (52 * v + 0.68 * warp(u, v)));
      const grooves = -(0.28 + 0.16 * strength(u, v)) * band ** 3;
      const lobes = 0.62 * Math.sin(TAU * (3 * u + 0.1 * warp(u, v))) + 0.16 * Math.sin(TAU * 5 * u);
      heights[y * SIZE + x] = fade * (grooves + lobes);
    }
  }
  paintNormals(context, heights);
}

function paintEnamelRoughness(context: CanvasRenderingContext2D) {
  const random = seededRandom(2099);
  const grain = periodicNoise(173, 181, random);
  const patches = periodicNoise(14, 20, random);
  paintRoughness(context, (u, v) => {
    const ends = 1 - smoothstep(0, 0.32, v) + smoothstep(0.82, 1, v);
    return 0.15 + 0.08 * ends + 0.012 * grain(u, v) + 0.008 * patches(u, v);
  });
}

function attachedGingiva(v: number) {
  return smoothstep(0.16, 0.21, v) * (1 - smoothstep(0.53, 0.59, v));
}

function paintGingivaNormal(context: CanvasRenderingContext2D) {
  const random = seededRandom(2843);
  const mucosa = periodicNoise(16, 22, random);
  const heights = new Float32Array(SIZE * SIZE);

  for (let y = Math.ceil(0.6 * SIZE); y < SIZE; y++) {
    const v = y / SIZE;
    const fade = smoothstep(0.6, 0.68, v) * (1 - smoothstep(0.94, 1, v));
    for (let x = 0; x < SIZE; x++) {
      heights[y * SIZE + x] = 1.6 * fade * mucosa(x / SIZE, v);
    }
  }

  // Jittered shallow pits produce dense stippling without a regular dot grid.
  const cellSize = 8;
  for (let row = Math.floor((0.16 * SIZE) / cellSize); row * cellSize < 0.59 * SIZE; row++) {
    for (let column = 0; column * cellSize < SIZE; column++) {
      const centerX = (column + random()) * cellSize;
      const centerY = (row + random()) * cellSize;
      const radiusX = 1.5 + random() * 2;
      const radiusY = 1.3 + random() * 1.7;
      const depth = 0.34 + random() * 0.46;
      for (let y = Math.ceil(centerY - radiusY); y <= Math.floor(centerY + radiusY); y++) {
        const vertical = ((y - centerY) / radiusY) ** 2;
        const depthAtRow = depth * attachedGingiva(y / SIZE);
        for (let x = Math.ceil(centerX - radiusX); x <= Math.floor(centerX + radiusX); x++) {
          const distance = vertical + ((x - centerX) / radiusX) ** 2;
          const pit = Math.max(0, 1 - distance);
          const index = y * SIZE + ((x + SIZE) % SIZE);
          heights[index] = (heights[index] ?? 0) - depthAtRow * pit * pit;
        }
      }
    }
  }
  paintNormals(context, heights);
}

function paintGingivaRoughness(context: CanvasRenderingContext2D) {
  const random = seededRandom(3053);
  const patches = periodicNoise(22, 33, random);
  const grain = periodicNoise(137, 147, random);
  paintRoughness(context, (u, v) => {
    const attached = attachedGingiva(v);
    return 0.24 + 0.17 * attached + (0.022 + 0.012 * attached) * patches(u, v) + 0.012 * grain(u, v);
  });
}

function paintCapillaries(context: CanvasRenderingContext2D, random: () => number) {
  function stroke(x: number, y: number, dx: number, dy: number, width: number, opacity: number, startOpacity = 0) {
    const gradient = context.createLinearGradient(x, y, x + dx, y + dy);
    gradient.addColorStop(0, `rgba(172, 102, 145, ${startOpacity})`);
    gradient.addColorStop(0.35, `rgba(172, 102, 145, ${opacity})`);
    gradient.addColorStop(1, "rgba(172, 102, 145, 0)");
    context.strokeStyle = gradient;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(x, y);
    context.bezierCurveTo(x + dx * 0.2 - 2, y + dy * 0.35, x + dx * 0.8 + 2, y + dy * 0.65, x + dx, y + dy);
    context.stroke();
  }

  for (let i = 0; i < 39; i++) {
    const x = 22 + random() * (SIZE - 44);
    const y = (0.65 + random() * 0.22) * SIZE;
    const dx = (random() - 0.5) * 19;
    const dy = (7 + random() * 15) * (random() < 0.5 ? -1 : 1);
    const opacity = 0.065 + random() * 0.055;
    stroke(x, y, dx, dy, 0.85 + random() * 0.65, opacity);
    const branchX = x + dx * 0.5;
    const branchY = y + dy * 0.5;
    stroke(branchX, branchY, 3 + random() * 8, dy * 0.36, 0.78, opacity * 0.8, opacity * 0.45);
    stroke(branchX, branchY, -3 - random() * 8, dy * 0.45, 0.7, opacity * 0.7, opacity * 0.35);
  }
}

function paintGingivaAlbedo(context: CanvasRenderingContext2D) {
  const random = seededRandom(7081);
  const mottling = periodicNoise(42, 64, random);
  const stipple = periodicNoise(127, 157, random);
  paintPixels(context, (x, y, offset, data) => {
    const u = x / SIZE;
    const v = y / SIZE;
    const coral = attachedGingiva(v) * (0.48 + 0.32 * mottling(u, v) + 0.2 * stipple(u, v));
    data[offset] = 254 - 3 * coral;
    data[offset + 1] = 254 - 15 * coral;
    data[offset + 2] = 254 - 11 * coral;
  });
  paintCapillaries(context, random);
}

/**
 * 법랑질과 잇몸의 Three.js 재질에 사용할 512 × 512 Canvas 텍스처를 생성합니다.
 *
 * 색상 맵은 sRGB를 사용하며 노멀 및 거칠기 맵은 색상 변환 없이 사용합니다.
 * SSR 또는 헤드리스 환경에서 문서나 Canvas 2D 컨텍스트를 사용할 수 없으면 해당
 * 맵을 null로 반환합니다. 사용이 끝나면 결과의 dispose()를 호출하세요.
 *
 * @returns 법랑질의 노멀·거칠기 맵, 잇몸의 색상·노멀·거칠기 맵, 그리고 생성한 맵을 일괄 해제하는 함수.
 */
export function createDentalPbrTextures() {
  const enamelNormalMap = createTexture(paintEnamelNormal);
  const enamelRoughnessMap = createTexture(paintEnamelRoughness);
  const gingivaAlbedoMap = createTexture(paintGingivaAlbedo, THREE.SRGBColorSpace);
  const gingivaNormalMap = createTexture(paintGingivaNormal);
  const gingivaRoughnessMap = createTexture(paintGingivaRoughness);

  return {
    /** 법랑질 표면의 미세한 요철을 나타내는 노멀 맵. Canvas 2D를 사용할 수 없으면 null. */
    enamelNormalMap,
    /** 법랑질의 반사 거칠기를 녹색 채널에 기록한 맵. Canvas 2D를 사용할 수 없으면 null. */
    enamelRoughnessMap,
    /** 잇몸의 색조와 혈관 디테일을 담은 sRGB 맵. Canvas 2D를 사용할 수 없으면 null. */
    gingivaAlbedoMap,
    /** 잇몸 표면의 요철을 나타내는 노멀 맵. Canvas 2D를 사용할 수 없으면 null. */
    gingivaNormalMap,
    /** 잇몸의 반사 거칠기를 녹색 채널에 기록한 맵. Canvas 2D를 사용할 수 없으면 null. */
    gingivaRoughnessMap,
    /** 생성된 모든 텍스처를 해제합니다. */
    dispose() {
      enamelNormalMap?.dispose();
      enamelRoughnessMap?.dispose();
      gingivaAlbedoMap?.dispose();
      gingivaNormalMap?.dispose();
      gingivaRoughnessMap?.dispose();
    },
  };
}
