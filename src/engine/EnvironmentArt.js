import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

// Key battle / rest arena zones derived from world.glb (stage-map v016).
// Strict isolation fog rule: from ANY platform, other platforms are completely hidden in mist;
// ONLY the player's current platform AND 6.8–14.5m along the next reachable route stay visible!
export const ARENA_ZONES = [
  { id: 'start', x: -66, y: 2.0, z: 10, r: 12.2 },
  { id: 'stage1', x: -10, y: -5.0, z: 18, r: 16.5 },
  { id: 'lookout', x: 25, y: -1.8, z: 36, r: 8.2 },
  { id: 'center', x: 36, y: 1.0, z: 10, r: 11.8 },
  { id: 'underpass', x: 21.9, y: 2.8, z: -20.8, r: 5.8 },
  { id: 'stage2', x: 22, y: 5.5, z: -52, r: 16.5 },
  { id: 'stage3', x: -44, y: 13.0, z: 64, r: 16.5 },
  { id: 'skyrefuge', x: -12, y: 16.8, z: 26, r: 5.8 },
  { id: 'bastion', x: 64, y: 17.5, z: 32, r: 11.8 },
  { id: 'boss', x: 16, y: 21.0, z: -12, r: 18.8 },
  { id: 'summit', x: -21, y: 25.5, z: -38.1, r: 10.6 },
];

// Soft concentric-ring plazas etched into the limestone inside major arenas.
export const PLAZA_RING_ZONES = [
  { x: -66, y: 2.0, z: 10, r: 11.5 },
  { x: -10, y: -5.0, z: 18, r: 15.0 },
  { x: 36, y: 1.0, z: 10, r: 10.5 },
  { x: 22, y: 5.5, z: -52, r: 15.0 },
  { x: -44, y: 13.0, z: 64, r: 15.0 },
  { x: 64, y: 17.5, z: 32, r: 10.5 },
  { x: 16, y: 21.0, z: -12, r: 17.2 },
  { x: -21, y: 25.5, z: -38.1, r: 9.8 },
];

// Exterior broken ruin columns rooted deep into the sea of clouds (ZERO floating).
export const PERIMETER_RUINS = [
  { x: -78.2, y: 0.6, z: 3.5, h: 4.8, r: 0.95 },
  { x: -75.0, y: 0.8, z: 18.8, h: 3.4, r: 0.82 },
  { x: -24.8, y: -6.2, z: 3.8, h: 5.4, r: 1.05 },
  { x: -23.5, y: -6.2, z: 31.8, h: 3.8, r: 0.92 },
  { x: 8.5, y: -5.8, z: 4.2, h: 4.1, r: 0.88 },
  { x: 49.0, y: 0.2, z: 18.5, h: 5.2, r: 0.95 },
  { x: 35.0, y: 4.6, z: -67.2, h: 5.8, r: 1.05 },
  { x: 10.5, y: 4.8, z: -68.5, h: 4.4, r: 0.92 },
  { x: -57.5, y: 12.1, z: 75.8, h: 6.2, r: 1.1 },
  { x: -30.5, y: 12.1, z: 76.2, h: 4.5, r: 0.94 },
  { x: 75.6, y: 16.5, z: 40.2, h: 5.8, r: 1.05 },
  { x: 2.0, y: 20.0, z: 3.5, h: 6.6, r: 1.15 },
  { x: 34.0, y: 20.0, z: -26.2, h: 6.1, r: 1.1 },
  { x: -31.8, y: 24.4, z: -47.2, h: 7.4, r: 1.25 },
  { x: -12.0, y: 24.4, z: -49.5, h: 5.9, r: 1.1 },
];

// Small glowing crystal clusters at arena outer corners & foggy entrances.
export const CRYSTAL_CLUSTERS = [
  { x: -73.0, y: 2.0, z: 4.2, color: 0x7dd3fc, scale: 1.0 },
  { x: -59.5, y: 2.0, z: 16.5, color: 0xfbbf24, scale: 0.9 },
  { x: -20.5, y: -5.0, z: 7.2, color: 0x7dd3fc, scale: 1.1 },
  { x: -1.2, y: -5.0, z: 29.0, color: 0xfbbf24, scale: 0.85 },
  { x: 27.8, y: -1.8, z: 41.2, color: 0x7dd3fc, scale: 0.8 },
  { x: 43.2, y: 1.0, z: 16.8, color: 0xfbbf24, scale: 0.9 },
  { x: 30.8, y: 5.5, z: -63.0, color: 0x7dd3fc, scale: 1.05 },
  { x: 10.2, y: 5.5, z: -43.5, color: 0xfbbf24, scale: 0.85 },
  { x: -53.8, y: 13.0, z: 71.5, color: 0x7dd3fc, scale: 1.1 },
  { x: -34.2, y: 13.0, z: 54.0, color: 0xfbbf24, scale: 0.95 },
  { x: 71.5, y: 17.5, z: 36.2, color: 0x7dd3fc, scale: 0.95 },
  { x: 8.5, y: 21.0, z: 2.0, color: 0xfbbf24, scale: 1.15 },
  { x: 28.5, y: 21.0, z: -21.5, color: 0x7dd3fc, scale: 1.1 },
  { x: -28.0, y: 25.5, z: -44.2, color: 0xfbbf24, scale: 1.25 },
  { x: -14.2, y: 25.5, z: -44.5, color: 0x7dd3fc, scale: 1.15 },
];

// Return index into ARENA_ZONES if the player stands on a platform, or -1 if in a corridor.
export function findActiveArenaIndex(x, y, z) {
  for (let i = 0; i < ARENA_ZONES.length; i++) {
    const a = ARENA_ZONES[i];
    if (y < a.y - 1.5 || y > a.y + 6.5) continue;
    const dx = x - a.x;
    const dz = z - a.z;
    if (dx * dx + dz * dz <= (a.r * 0.94) * (a.r * 0.94)) return i;
  }
  return -1;
}

export function isPointInArena(x, y, z) {
  return findActiveArenaIndex(x, y, z) >= 0;
}

// Deterministic PRNG for procedural textures and particles
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 1. PROCEDURAL NOISE — Tileable 2D value noise for organic natural rock grain / cracks
function makeTileableNoise(size, period, seed) {
  const rng = mulberry32(seed);
  const grid = new Float32Array(period * period);
  for (let i = 0; i < grid.length; i++) grid[i] = rng();

  const sample = (x, y) => {
    const gx = ((x % period) + period) % period;
    const gy = ((y % period) + period) % period;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const x1 = (x0 + 1) % period;
    const y1 = (y0 + 1) % period;
    const fx = gx - x0;
    const fy = gy - y0;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = grid[y0 * period + x0];
    const b = grid[y0 * period + x1];
    const c = grid[y1 * period + x0];
    const d = grid[y1 * period + x1];
    return (a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + d * ux) * uy;
  };

  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      out[y * size + x] = sample((x / size) * period, (y / size) * period);
    }
  }
  return out;
}

// 2. NORMAL MAPPING — Convert scalar height field [0..1] into tangent-space RGB normalMap
function buildNormalCanvas(height, size, strength = 3.2) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;
  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = at(x - 1, y);
      const hR = at(x + 1, y);
      const hD = at(x, y - 1);
      const hU = at(x, y + 1);
      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const dz = 1.0;
      const inv = 1.0 / Math.hypot(dx, dy, dz);
      const idx = (y * size + x) * 4;
      data[idx] = Math.round((dx * inv * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((dy * inv * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((dz * inv * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

// Build realistic weathered limestone / basalt / sandstone PBR texture sets
// (albedo + tangent-space normalMap + roughnessMap + crevice AO map).
export function createStoneTextures() {
  const buildMasonry = ({
    size = 512,
    rows = 4,
    cols = 2,
    baseRGB = [204, 210, 208],
    altDelta = 15,
    mortarRGB = [120, 130, 134],
    roughBase = 0.84,
    normalStrength = 3.4,
    seed = 1001,
    stagger = true,
    veinStrength = 14,
  }) => {
    const rng = mulberry32(seed);
    const n1 = makeTileableNoise(size, 6, seed + 1);
    const n2 = makeTileableNoise(size, 14, seed + 2);
    const n3 = makeTileableNoise(size, 32, seed + 3);
    const n4 = makeTileableNoise(size, 64, seed + 4);

    const blockTint = [];
    for (let r = 0; r < rows; r++) {
      const rowArr = [];
      for (let c = 0; c < cols; c++) {
        rowArr.push({
          v: (rng() - 0.5) * 2 * altDelta,
          w: (rng() - 0.5) * 10,
          rOff: (rng() - 0.5) * 0.14,
          crackPhase: rng() * Math.PI * 2,
        });
      }
      blockTint.push(rowArr);
    }

    const colCanvas = document.createElement('canvas');
    colCanvas.width = size; colCanvas.height = size;
    const cctx = colCanvas.getContext('2d');
    const colImg = cctx.createImageData(size, size);

    const rCanvas = document.createElement('canvas');
    rCanvas.width = size; rCanvas.height = size;
    const rctx = rCanvas.getContext('2d');
    const rImg = rctx.createImageData(size, size);

    const aoCanvas = document.createElement('canvas');
    aoCanvas.width = size; aoCanvas.height = size;
    const aoctx = aoCanvas.getContext('2d');
    const aoImg = aoctx.createImageData(size, size);

    const height = new Float32Array(size * size);
    const rowH = size / rows;
    const colW = size / cols;
    const jointPx = Math.max(3, Math.round(size / 128));
    const bevelPx = Math.max(6, Math.round(size / 54));

    for (let y = 0; y < size; y++) {
      const rIdx = Math.floor(y / rowH) % rows;
      const ly = y - rIdx * rowH;
      const shiftX = stagger && (rIdx % 2 === 1) ? colW * 0.5 : 0;

      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const fbm = n1[i] * 0.45 + n2[i] * 0.28 + n3[i] * 0.17 + n4[i] * 0.10;
        const warp = (fbm - 0.5) * 3.8;

        const sx = (x + shiftX + size) % size;
        const cIdx = Math.floor(sx / colW) % cols;
        const lx = sx - cIdx * colW;
        const bt = blockTint[rIdx][cIdx];

        const dY = Math.min(ly, rowH - ly) + warp * 0.65;
        const dX = Math.min(lx, colW - lx) + warp * 0.65;
        const dEdge = Math.min(dX, dY);

        const jointMask = Math.max(0, Math.min(1, (jointPx - dEdge) / (jointPx * 0.85)));
        const bevel = Math.max(0, Math.min(1, (dEdge - jointPx * 0.5) / bevelPx));

        const veinWave = Math.sin((y / size) * Math.PI * 10 + fbm * 5.2 + bt.crackPhase) * 0.5 + 0.5;
        const vein = (Math.pow(veinWave, 3.0) - 0.35) * veinStrength;
        const pit = n4[i] < 0.16 && n3[i] < 0.45 ? -18 * (0.16 - n4[i]) / 0.16 : 0;
        const micro = (fbm - 0.5) * 34 + vein + pit;

        // 4. AMBIENT OCCLUSION baked into crevice joints & pitted pores
        const aoVal = Math.max(0.42, Math.min(1.0, (0.64 + 0.36 * bevel) * (1 - jointMask * 0.28) + pit * 0.004));
        const aoByte = Math.round(aoVal * 255);

        let rr = (baseRGB[0] + bt.v + bt.w + micro) * (0.8 + 0.2 * aoVal);
        let gg = (baseRGB[1] + bt.v + bt.w * 0.45 + micro * 0.96) * (0.8 + 0.2 * aoVal);
        let bb = (baseRGB[2] + bt.v - bt.w * 0.35 + micro * 0.92) * (0.8 + 0.2 * aoVal);

        rr = rr * (1 - jointMask) + (mortarRGB[0] + (n3[i] - 0.5) * 18) * jointMask;
        gg = gg * (1 - jointMask) + (mortarRGB[1] + (n3[i] - 0.5) * 18) * jointMask;
        bb = bb * (1 - jointMask) + (mortarRGB[2] + (n3[i] - 0.5) * 18) * jointMask;

        const p4 = i * 4;
        colImg.data[p4] = Math.max(0, Math.min(255, Math.round(rr)));
        colImg.data[p4 + 1] = Math.max(0, Math.min(255, Math.round(gg)));
        colImg.data[p4 + 2] = Math.max(0, Math.min(255, Math.round(bb)));
        colImg.data[p4 + 3] = 255;

        const hVal = (1 - jointMask * 0.82) * (0.28 + 0.72 * bevel) * (0.55 + 0.45 * fbm) + pit * 0.008;
        height[i] = Math.max(0, Math.min(1, hVal));

        // 3. ROUGHNESS MAP
        const rough = Math.max(0.42, Math.min(0.98, roughBase + bt.rOff + (0.5 - fbm) * 0.16 + jointMask * 0.18));
        const rByte = Math.round(rough * 255);
        rImg.data[p4] = rByte; rImg.data[p4 + 1] = rByte; rImg.data[p4 + 2] = rByte; rImg.data[p4 + 3] = 255;

        aoImg.data[p4] = aoByte; aoImg.data[p4 + 1] = aoByte; aoImg.data[p4 + 2] = aoByte; aoImg.data[p4 + 3] = 255;
      }
    }

    cctx.putImageData(colImg, 0, 0);
    rctx.putImageData(rImg, 0, 0);
    aoctx.putImageData(aoImg, 0, 0);
    const nCanvas = buildNormalCanvas(height, size, normalStrength);

    const wrap = (tex, isColor = false) => {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    return {
      map: wrap(new THREE.CanvasTexture(colCanvas), true),
      normalMap: wrap(new THREE.CanvasTexture(nCanvas), false),
      roughnessMap: wrap(new THREE.CanvasTexture(rCanvas), false),
      aoMap: wrap(new THREE.CanvasTexture(aoCanvas), false),
    };
  };

  const floor = buildMasonry({
    size: 512, rows: 4, cols: 2,
    baseRGB: [204, 210, 208], altDelta: 15, mortarRGB: [120, 130, 134],
    roughBase: 0.84, normalStrength: 3.4, seed: 88421, stagger: true, veinStrength: 13,
  });
  const trim = buildMasonry({
    size: 256, rows: 2, cols: 2,
    baseRGB: [72, 84, 96], altDelta: 12, mortarRGB: [40, 48, 56],
    roughBase: 0.80, normalStrength: 3.8, seed: 44107, stagger: true, veinStrength: 10,
  });
  const cliff = buildMasonry({
    size: 512, rows: 6, cols: 3,
    baseRGB: [130, 142, 150], altDelta: 18, mortarRGB: [74, 84, 92],
    roughBase: 0.88, normalStrength: 4.0, seed: 71309, stagger: true, veinStrength: 16,
  });
  const jump = buildMasonry({
    size: 256, rows: 1, cols: 1,
    baseRGB: [216, 204, 180], altDelta: 8, mortarRGB: [138, 120, 88],
    roughBase: 0.78, normalStrength: 3.2, seed: 55213, stagger: false, veinStrength: 15,
  });
  const jctx = jump.map.image.getContext('2d');
  jctx.strokeStyle = 'rgba(202, 152, 66, 0.72)';
  jctx.lineWidth = 8;
  jctx.strokeRect(18, 18, 220, 220);
  jctx.beginPath();
  jctx.arc(128, 128, 42, 0, Math.PI * 2);
  jctx.strokeStyle = 'rgba(214, 162, 70, 0.65)';
  jctx.lineWidth = 4;
  jctx.stroke();
  jump.map.needsUpdate = true;

  const cpCanvas = document.createElement('canvas');
  cpCanvas.width = 512; cpCanvas.height = 512;
  const cpctx = cpCanvas.getContext('2d');
  cpctx.drawImage(floor.map.image, 0, 0, 512, 512);
  const gcp = cpctx.createRadialGradient(256, 256, 20, 256, 256, 240);
  gcp.addColorStop(0, 'rgba(220, 250, 252, 0.72)');
  gcp.addColorStop(0.32, 'rgba(130, 212, 228, 0.48)');
  gcp.addColorStop(0.65, 'rgba(195, 208, 212, 0.18)');
  gcp.addColorStop(1, 'rgba(84, 102, 114, 0.35)');
  cpctx.fillStyle = gcp;
  cpctx.fillRect(0, 0, 512, 512);
  cpctx.strokeStyle = '#d9a44a';
  cpctx.lineWidth = 10;
  cpctx.beginPath(); cpctx.arc(256, 256, 188, 0, Math.PI * 2); cpctx.stroke();
  cpctx.lineWidth = 5;
  cpctx.strokeStyle = 'rgba(103, 212, 232, 0.85)';
  cpctx.beginPath(); cpctx.arc(256, 256, 134, 0, Math.PI * 2); cpctx.stroke();
  cpctx.lineWidth = 3;
  cpctx.strokeStyle = 'rgba(244, 199, 112, 0.78)';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    cpctx.beginPath();
    cpctx.moveTo(256 + Math.cos(a) * 44, 256 + Math.sin(a) * 44);
    cpctx.lineTo(256 + Math.cos(a) * 188, 256 + Math.sin(a) * 188);
    cpctx.stroke();
  }
  const checkpointMap = new THREE.CanvasTexture(cpCanvas);
  checkpointMap.colorSpace = THREE.SRGBColorSpace;

  return { floor, trim, cliff, jump, checkpointMap };
}

export function createAtmosphereUniforms() {
  return {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(-0.62, 0.42, 0.66).normalize() },
    uFogLowColor: { value: new THREE.Color(0xc2dfe9) },
    uFogMidColor: { value: new THREE.Color(0xdcebf0) },
    uFogHighColor: { value: new THREE.Color(0xf6d5a0) },
    uFogNear: { value: 18.0 },
    uFogFar: { value: 105.0 },
    uFogDensity: { value: 0.78 },
    uPlayerPos: { value: new THREE.Vector3(-66, 2, 10) },
    uIsolateEnabled: { value: 0.0 }, // 0 = Title panorama, 1 = Smooth 6.8–14.5m visibility + 3s arena clearing
    uActiveArenaIdx: { value: -1 },
    uActiveArenaCenter: { value: new THREE.Vector4(-66, 2, 10, 12.2) },
    uArenaClearProgress: { value: 1.0 }, // 0 -> 1 over 3.0s after stepping onto a platform
    uArenas: { value: ARENA_ZONES.map((a) => new THREE.Vector4(a.x, a.y, a.z, a.r)) },
    uPlazaRings: { value: PLAZA_RING_ZONES.map((p) => new THREE.Vector4(p.x, p.y, p.z, p.r)) },
  };
}

// Create sky dome shader: luminous morning cyan-blue zenith + warm golden dusk horizon glow
export function createSkyDome(uniforms) {
  const geo = new THREE.SphereGeometry(360, 36, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: uniforms.uTime,
      uSunDir: uniforms.uSunDir,
      uZenith: { value: new THREE.Color(0x4b87b0) },
      uMidSky: { value: new THREE.Color(0x96c5da) },
      uHorizonCool: { value: new THREE.Color(0xdbedf2) },
      uHorizonWarm: { value: new THREE.Color(0xf8cb8e) },
      uSunGlow: { value: new THREE.Color(0xffe6ad) },
      uCloudBottom: { value: new THREE.Color(0xa9cdd8) },
      uIsolateEnabled: uniforms.uIsolateEnabled,
      uFogLowColor: uniforms.uFogLowColor,
      uFogHighColor: uniforms.uFogHighColor,
      uPlayerPos: uniforms.uPlayerPos,
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uZenith;
      uniform vec3 uMidSky;
      uniform vec3 uHorizonCool;
      uniform vec3 uHorizonWarm;
      uniform vec3 uSunGlow;
      uniform vec3 uCloudBottom;
      uniform float uIsolateEnabled;
      uniform vec3 uFogLowColor;
      uniform vec3 uFogHighColor;
      uniform vec3 uPlayerPos;
      varying vec3 vDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0; float amp = 0.5;
        for (int i = 0; i < 4; i++) { v += amp * noise2(p); p *= 2.02; amp *= 0.5; }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = mix(uCloudBottom, uHorizonCool, smoothstep(-0.32, 0.04, h));
        col = mix(col, uMidSky, smoothstep(0.03, 0.34, h));
        col = mix(col, uZenith, smoothstep(0.30, 0.88, h));

        float sunAz = max(0.0, dot(normalize(vec2(d.x, d.z) + vec2(1e-5)), normalize(vec2(uSunDir.x, uSunDir.z))));
        float horizonBand = exp(-abs(h - 0.02) * 8.5);
        col = mix(col, uHorizonWarm, clamp(horizonBand * (0.34 + 0.62 * pow(sunAz, 1.8)), 0.0, 0.88));

        if (h > -0.04) {
          vec2 skyUv = d.xz / max(0.18, h + 0.22);
          float c = fbm(skyUv * 0.65 + vec2(uTime * 0.008, -uTime * 0.004));
          float cloudMask = smoothstep(0.46, 0.78, c) * smoothstep(-0.02, 0.12, h) * (1.0 - smoothstep(0.62, 0.96, h));
          vec3 cloudCol = mix(vec3(0.95, 0.98, 1.0), uSunGlow, 0.38 * pow(sunAz, 1.6) + 0.22 * horizonBand);
          col = mix(col, cloudCol, cloudMask * 0.42);
        }

        float sDot = max(0.0, dot(d, normalize(uSunDir)));
        col += uHorizonWarm * pow(sDot, 5.0) * 0.32;
        col += uSunGlow * pow(sDot, 36.0) * 0.46;
        col += vec3(1.0, 0.96, 0.86) * smoothstep(0.9965, 0.9992, sDot) * 0.9;

        // Subtle atmospheric continuity with volumetric isolation mist during active play
        vec3 isoMist = mix(uFogLowColor, uFogHighColor, smoothstep(-4.0, 24.0, uPlayerPos.y) * 0.72);
        col = mix(col, isoMist, uIsolateEnabled * (1.0 - smoothstep(0.08, 0.62, h)));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Sky_Dome';
  mesh.frustumCulled = false;
  mesh.renderOrder = -20;
  return mesh;
}

// 9. VOLUMETRIC FOG — Always-active isolation mist dome (disabled on Title overview)
// Uses Mie forward scattering + scrolling fBm noise to wrap outside the player's current
// platform + 6.8–14.5m reachable exit path so NO OTHER platform can ever be seen!
export function createIsolationMistDome(uniforms) {
  const geo = new THREE.SphereGeometry(1.0, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    fog: false,
    uniforms: {
      uTime: uniforms.uTime,
      uSunDir: uniforms.uSunDir,
      uIsolateEnabled: uniforms.uIsolateEnabled,
      uPlayerPos: uniforms.uPlayerPos,
      uFogLowColor: uniforms.uFogLowColor,
      uFogMidColor: uniforms.uFogMidColor,
      uFogHighColor: uniforms.uFogHighColor,
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocalDir;
      void main() {
        vLocalDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform float uIsolateEnabled;
      uniform vec3 uPlayerPos;
      uniform vec3 uFogLowColor;
      uniform vec3 uFogMidColor;
      uniform vec3 uFogHighColor;
      varying vec3 vLocalDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.5);
        return fract(p.x * p.y);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        if (uIsolateEnabled < 0.01) discard;
        vec3 d = normalize(vLocalDir);
        float hLow = smoothstep(-10.0, 8.0, uPlayerPos.y);
        float hHigh = smoothstep(9.0, 26.0, uPlayerPos.y);
        vec3 base = mix(uFogLowColor, uFogMidColor, hLow);
        base = mix(base, uFogHighColor, hHigh * 0.72);

        // Henyey-Greenstein Mie forward scattering glow around the oblique golden sun
        float cosTheta = dot(d, normalize(uSunDir));
        float g = 0.62;
        float hg = (1.0 - g * g) / (4.0 * 3.14159 * pow(max(0.15, 1.0 + g * g - 2.0 * g * cosTheta), 1.5));
        base += vec3(0.99, 0.84, 0.56) * clamp(hg * 0.16, 0.0, 0.30);

        // Procedural volumetric fog billowing wisps
        float n = noise2(d.xz * 4.5 + vec2(uTime * 0.06, -uTime * 0.035));
        float n2 = noise2(d.xy * 5.2 - vec2(uTime * 0.04, 0.0));
        base += vec3((n * 0.6 + n2 * 0.4 - 0.5) * 0.06);

        // Keep zenith slightly translucent so the luminous morning cyan sky still breathes overhead
        float alpha = uIsolateEnabled * (1.0 - smoothstep(0.42, 0.94, d.y) * 0.42);
        gl_FragColor = vec4(base, clamp(alpha, 0.0, 1.0));
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Isolation_Volumetric_Mist';
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}

// Soft slanted volumetric golden light shafts descending through the sea of clouds
export function createVolumetricSunShafts(uniforms) {
  const group = new THREE.Group();
  group.name = 'Volumetric_Sun_Shafts';
  const shaftMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: uniforms.uTime,
      uColor: { value: new THREE.Color(0xffe0a3) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float xFade = sin(vUv.x * 3.14159);
        float yFade = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
        float pulse = 0.72 + 0.28 * sin(uTime * 0.45 + vUv.y * 4.0);
        float alpha = pow(xFade, 2.2) * yFade * 0.085 * pulse;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  const sunQuat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    uniforms.uSunDir.value.clone().normalize(),
  );
  const spots = [
    [-22, 8, 18, 9, 44],
    [16, 26, -12, 11, 52],
    [22, 12, -52, 8, 42],
    [-44, 20, 64, 9, 46],
    [-66, 10, 10, 8, 42],
  ];
  spots.forEach(([x, y, z, r, h]) => {
    const geo = new THREE.CylinderGeometry(r * 0.45, r * 1.15, h, 14, 1, true);
    const m = new THREE.Mesh(geo, shaftMat);
    m.position.set(x, y, z);
    m.quaternion.copy(sunQuat);
    m.renderOrder = 30;
    group.add(m);
  });
  return group;
}

// 7. PLANAR REFLECTION — Real wet-stone dew mirror disc nestled at the active arena plaza center
export function createPlanarReflectionDisc({ isMobilePerf = false } = {}) {
  const size = isMobilePerf ? 256 : 512;
  const geo = new THREE.CircleGeometry(4.4, 36);
  const reflector = new Reflector(geo, {
    clipBias: 0.004,
    textureWidth: size,
    textureHeight: size,
    color: 0x9ab4bf,
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.name = 'Arena_Planar_Reflection';

  // Soften the Reflector into a subtle dew-glazed stone mirror that fades cleanly at the rim
  const mat = reflector.material;
  mat.transparent = true;
  mat.depthWrite = false;
  mat.fragmentShader = mat.fragmentShader.replace(
    'gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',
    /* glsl */ `
      vec2 radialUv = (vUv.xy / max(1e-4, vUv.w)) - 0.5;
      float edgeFade = 1.0 - smoothstep(0.18, 0.49, length(radialUv));
      vec3 refl = mix(base.rgb, color, 0.25);
      gl_FragColor = vec4(refl, edgeFade * 0.22);
    `,
  );
  mat.needsUpdate = true;
  reflector.renderOrder = 1;
  return reflector;
}

// Create sweeping sea-of-clouds layers underneath and around the floating islands.
export function createCloudSea(uniforms) {
  const group = new THREE.Group();
  group.name = 'Cloud_Sea_Group';

  const makeCloudPlane = (yPos, size, opacity, scaleUv, speedMul, tintWarm) => {
    const geo = new THREE.PlaneGeometry(size, size, 1, 1);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTime: uniforms.uTime,
        uSunDir: uniforms.uSunDir,
        uOpacity: { value: opacity },
        uScale: { value: scaleUv },
        uSpeed: { value: speedMul },
        uWarmTint: { value: tintWarm },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform float uOpacity;
        uniform float uScale;
        uniform float uSpeed;
        uniform float uWarmTint;
        varying vec3 vWorldPos;

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }
        float noise2(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0; float a = 0.5;
          for (int i = 0; i < 4; i++) { v += a * noise2(p); p *= 2.04; a *= 0.5; }
          return v;
        }

        void main() {
          vec2 uv = vWorldPos.xz * uScale + vec2(uTime * 0.011 * uSpeed, uTime * 0.006 * uSpeed);
          float billow = smoothstep(0.28, 0.78, fbm(uv) * 0.65 + fbm(uv * 1.65 - vec2(uTime * 0.008 * uSpeed, 0.0)) * 0.35);
          float edgeFade = 1.0 - smoothstep(140.0, 290.0, length(vWorldPos.xz));
          // Subsurface Scattering rim through cloud crests
          float sunSide = clamp(dot(normalize(vWorldPos.xz + vec2(1e-4)), normalize(uSunDir.xz)) * 0.5 + 0.5, 0.0, 1.0);
          vec3 col = mix(vec3(0.75, 0.87, 0.92), vec3(0.93, 0.97, 0.99), billow);
          col = mix(col, vec3(0.99, 0.86, 0.64), smoothstep(0.45, 0.95, billow) * (0.28 + 0.52 * sunSide) * uWarmTint);
          float alpha = uOpacity * (0.58 + 0.42 * billow) * edgeFade;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = yPos;
    m.renderOrder = -10;
    return m;
  };

  group.add(makeCloudPlane(-17.5, 580, 0.98, 0.014, 0.8, 0.75));
  group.add(makeCloudPlane(-12.8, 560, 0.62, 0.021, 1.25, 0.92));

  const bankTex = makeSoftCloudTexture();
  const bankMat = new THREE.SpriteMaterial({ map: bankTex, color: 0xe6f3f7, transparent: true, opacity: 0.44, depthWrite: false, fog: false });
  const warmBankMat = new THREE.SpriteMaterial({ map: bankTex, color: 0xf7e7ce, transparent: true, opacity: 0.36, depthWrite: false, fog: false });
  const rng = mulberry32(202701);
  for (let i = 0; i < 34; i++) {
    const ang = (i / 34) * Math.PI * 2 + (rng() - 0.5) * 0.14;
    const rad = 98 + rng() * 68;
    const sprite = new THREE.Sprite(Math.cos(ang - Math.atan2(0.65, -0.62)) > 0.1 ? warmBankMat : bankMat);
    sprite.scale.set(58 + rng() * 52, 16 + rng() * 14, 1);
    sprite.position.set(-10 + Math.cos(ang) * rad, -9.5 + rng() * 10.5, 2 + Math.sin(ang) * rad);
    group.add(sprite);
  }
  return group;
}

function makeSoftCloudTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  const blobs = [[128,68,92,46,0.38],[82,74,62,36,0.34],[176,72,66,38,0.34],[126,48,56,30,0.30],[54,82,40,24,0.22],[206,80,42,24,0.22]];
  for (const [bx, by, rx, ry, a] of blobs) {
    ctx.save(); ctx.translate(bx, by); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(0.55, `rgba(235,247,252,${a * 0.55})`);
    g.addColorStop(1, 'rgba(220,240,248,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowSpriteTexture(innerColor = 'rgba(255,244,210,1)', outerColor = 'rgba(255,220,140,0)') {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.32, innerColor.replace(',1)', ',0.68)'));
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Inject all core shader features:
// - World-space planar stone albedo, roughnessMap & relief bump (Procedural Noise + Normal Mapping + Roughness Map)
// - Ground-contact & curb-edge Ambient Occlusion
// - Two-tone Fresnel Rim Light (warm golden sun side / cool morning cyan shadow side)
// - Subsurface Scattering approximation (wrap diffuse + view-dependent back-lit glow)
// - Volumetric Fog with Mie forward scattering & noise density
// - STRICT Per-Platform Isolation Fog: from ANY platform or corridor, ALL other platforms are 100% hidden;
//   ONLY the player's current platform AND 6.8–14.5m along the next reachable route stay visible!
export function applyZonedAtmosphereFog(material, uniforms, {
  isFloor = false,
  worldPlanarStone = false,
  proceduralStonePBR = false,
  surfaceKind = null, // 'stone' | 'basalt' | 'metal' | 'crystal' | null
  stoneRepeat = 0.22,
  fogScale = 1.0,
  sssStrength = 0.08,
  rimStrength = 0.22,
  useNormals = !material.isMeshBasicMaterial,
} = {}) {
  if (material.userData?.bqEnvApplied) return;
  material.userData = { ...(material.userData || {}), bqEnvApplied: true };
  material.fog = false;
  const needNormals = Boolean(useNormals);
  const resolvedKind = surfaceKind || (proceduralStonePBR ? 'stone' : null);
  const useProcStone = Boolean((resolvedKind === 'stone' || resolvedKind === 'basalt') && needNormals);
  const useMetal = Boolean(resolvedKind === 'metal' && needNormals);
  const useCrystal = Boolean(resolvedKind === 'crystal' && needNormals);
  const isBasalt = resolvedKind === 'basalt';

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uSunDir = uniforms.uSunDir;
    shader.uniforms.uFogLowColor = uniforms.uFogLowColor;
    shader.uniforms.uFogMidColor = uniforms.uFogMidColor;
    shader.uniforms.uFogHighColor = uniforms.uFogHighColor;
    shader.uniforms.uFogNear = uniforms.uFogNear;
    shader.uniforms.uFogFar = uniforms.uFogFar;
    shader.uniforms.uFogDensity = uniforms.uFogDensity;
    shader.uniforms.uPlayerPos = uniforms.uPlayerPos;
    shader.uniforms.uIsolateEnabled = uniforms.uIsolateEnabled;
    shader.uniforms.uActiveArenaIdx = uniforms.uActiveArenaIdx;
    shader.uniforms.uActiveArenaCenter = uniforms.uActiveArenaCenter;
    shader.uniforms.uArenaClearProgress = uniforms.uArenaClearProgress;
    shader.uniforms.uFogScale = { value: fogScale };
    shader.uniforms.uStoneRepeat = { value: stoneRepeat };
    shader.uniforms.uSssStrength = { value: sssStrength };
    shader.uniforms.uRimStrength = { value: rimStrength };
    shader.uniforms.uArenas = uniforms.uArenas;
    shader.uniforms.uPlazaRings = uniforms.uPlazaRings;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vEnvWorldPos;
        ${needNormals ? 'varying vec3 vEnvWorldNormal;' : ''}
        `,
      )
      .replace(
        '#include <worldpos_vertex>',
        /* glsl */ `
        #include <worldpos_vertex>
        vec4 envWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          envWp = instanceMatrix * envWp;
        #endif
        envWp = modelMatrix * envWp;
        vEnvWorldPos = envWp.xyz;
        ${needNormals ? `
        vec3 envWn = objectNormal;
        #ifdef USE_INSTANCING
          envWn = mat3(instanceMatrix) * envWn;
        #endif
        vEnvWorldNormal = normalize(mat3(modelMatrix) * envWn);
        ` : ''}
        `,
      );

    // Pure GLSL 3-layer procedural surface library (noise, brushed metal, crystal frost, GGX BRDF)
    const glslNoiseLib = (useProcStone || useMetal || useCrystal)
      ? /* glsl */ `
        vec2 bqHash22(vec2 p) {
          p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
          return fract(sin(p) * 43758.5453123);
        }
        float bqPerlin(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
          float a = dot(-1.0 + 2.0 * bqHash22(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0));
          float b = dot(-1.0 + 2.0 * bqHash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
          float c = dot(-1.0 + 2.0 * bqHash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
          float d = dot(-1.0 + 2.0 * bqHash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
          return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
        }
        float bqFbm(vec2 p) {
          float v = 0.0;
          float amp = 0.5;
          mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
          for (int i = 0; i < 4; i++) {
            v += amp * (bqPerlin(p) * 0.5 + 0.5);
            p = rot * p * 2.06 + vec2(11.3, 7.1);
            amp *= 0.5;
          }
          return v;
        }
        vec2 bqVoronoi(vec2 p) {
          vec2 n = floor(p);
          vec2 f = fract(p);
          float md1 = 8.0; float md2 = 8.0;
          for (int j = -1; j <= 1; j++) {
            for (int i = -1; i <= 1; i++) {
              vec2 g = vec2(float(i), float(j));
              vec2 o = bqHash22(n + g);
              vec2 r = g + o - f;
              float d = dot(r, r);
              if (d < md1) { md2 = md1; md1 = d; }
              else if (d < md2) { md2 = d; }
            }
          }
          return vec2(sqrt(md1), sqrt(md2) - sqrt(md1));
        }
        // Combined 3-layer stone/basalt height field: beveled masonry + per-slab height offset + subtle weathering cracks
        float bqStoneHeight(vec2 p, float isFloorSlab, float isWall) {
          float lowFreq = bqFbm(p * 0.34);
          float macro = bqFbm(p * 0.72);
          vec2 vor = bqVoronoi(p * 0.96 + macro * 0.45);
          float crack = (1.0 - smoothstep(0.010, 0.095, vor.y)) * ${isBasalt ? '0.42' : '0.38'};
          float micro = bqFbm(p * 4.4);
          float h = lowFreq * 0.30 + macro * 0.38 + micro * 0.24 - crack * 0.22 + vor.x * 0.10;
          if (isFloorSlab > 0.5) {
            vec2 sp = p * vec2(0.55, 1.1);
            float row = floor(sp.y);
            sp.x += mod(row, 2.0) * 0.5;
            vec2 cellId = floor(sp);
            float slabElev = (fract(sin(dot(cellId, vec2(41.2, 19.7))) * 43758.5453) - 0.5) * 0.14;
            vec2 fp = fract(sp + (macro - 0.5) * 0.032);
            float edge = min(min(fp.x, 1.0 - fp.x), min(fp.y, 1.0 - fp.y));
            float bevel = smoothstep(0.012, 0.075, edge);
            h = h * 0.65 + (slabElev + bevel * 0.42);
          } else if (isWall > 0.5) {
            // Crisp horizontal ashlar courses on vertical cliff walls & ruin sides
            vec2 sp = p * vec2(0.45, 0.95);
            float row = floor(sp.y);
            sp.x += mod(row, 2.0) * 0.5;
            vec2 fp = fract(sp + (macro - 0.5) * 0.035);
            float edge = min(min(fp.x, 1.0 - fp.x), min(fp.y, 1.0 - fp.y));
            float bevel = smoothstep(0.015, 0.085, edge);
            float courseStep = (fract(sin(dot(floor(sp), vec2(27.3, 61.9))) * 43758.5453) - 0.5) * 0.16;
            h = h * 0.58 + (courseStep + bevel * 0.44);
          }
          return h;
        }
        float bqDistGGX(float NdotH, float rough) {
          float a = rough * rough;
          float a2 = a * a;
          float denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
          return a2 / max(3.14159265 * denom * denom, 0.0005);
        }
        float bqGeomSmith(float NdotV, float NdotL, float rough) {
          float r = rough + 1.0;
          float k = (r * r) / 8.0;
          return (NdotV / max(NdotV * (1.0 - k) + k, 0.001)) * (NdotL / max(NdotL * (1.0 - k) + k, 0.001));
        }
      `
      : '';

    const mapBlock = useProcStone
      ? /* glsl */ `
        vec3 absWn = abs(vEnvWorldNormal);
        vec2 wpUv;
        float isTopFace = 0.0;
        float isWallFace = 0.0;
        if (absWn.y >= absWn.x && absWn.y >= absWn.z) {
          wpUv = vEnvWorldPos.xz * uStoneRepeat;
          isTopFace = ${isFloor ? '1.0' : '0.0'};
        } else if (absWn.x >= absWn.z) {
          wpUv = vEnvWorldPos.zy * uStoneRepeat;
          isWallFace = ${isBasalt ? '0.0' : '1.0'};
        } else {
          wpUv = vEnvWorldPos.xy * uStoneRepeat;
          isWallFace = ${isBasalt ? '0.0' : '1.0'};
        }

        // Layer 1: Low-frequency procedural variation (avoids harsh flat plastic or noisy salt-and-pepper)
        float pLow = bqFbm(wpUv * 0.28);
        float pMacro = bqFbm(wpUv * 0.68);
        float pFine = bqFbm(wpUv * 4.2);
        vec2 vorC = bqVoronoi(wpUv * 0.96 + pMacro * 0.45);
        float crackM = (1.0 - smoothstep(0.010, 0.095, vorC.y)) * ${isBasalt ? '0.45' : '0.38'};

        vec3 colCool = ${isBasalt ? 'vec3(0.20, 0.25, 0.30)' : isFloor ? 'vec3(0.70, 0.75, 0.78)' : 'vec3(0.37, 0.42, 0.46)'};
        vec3 colWarm = ${isBasalt ? 'vec3(0.31, 0.35, 0.39)' : isFloor ? 'vec3(0.86, 0.85, 0.80)' : 'vec3(0.55, 0.55, 0.51)'};
        vec3 stoneBase = mix(colCool, colWarm, clamp(pLow * 0.52 + pMacro * 0.42 + vorC.x * 0.10, 0.0, 1.0));
        stoneBase *= (0.90 + 0.18 * pFine);

        float jointAo = 1.0 - crackM * 0.26;
        if (isTopFace > 0.5) {
          vec2 sp = wpUv * vec2(0.55, 1.1);
          float row = floor(sp.y);
          sp.x += mod(row, 2.0) * 0.5;
          vec2 fp = fract(sp + (pMacro - 0.5) * 0.032);
          float edge = min(min(fp.x, 1.0 - fp.x), min(fp.y, 1.0 - fp.y));
          float joint = 1.0 - smoothstep(0.010, 0.048, edge);
          float bevelRim = smoothstep(0.035, 0.068, edge) * (1.0 - smoothstep(0.068, 0.105, edge));
          float blockRnd = fract(sin(dot(floor(sp), vec2(41.2, 19.7))) * 43758.5453);
          stoneBase *= (0.92 + 0.15 * blockRnd);
          jointAo *= (1.0 - joint * 0.34);
          stoneBase = mix(stoneBase, vec3(0.47, 0.52, 0.54), joint * 0.62);
          // Subtle pale worn chamfer along slab edges
          stoneBase += vec3(0.075, 0.075, 0.07) * bevelRim * (0.55 + 0.45 * pMacro);
        } else if (isWallFace > 0.5) {
          vec2 sp = wpUv * vec2(0.45, 0.95);
          float row = floor(sp.y);
          sp.x += mod(row, 2.0) * 0.5;
          vec2 fp = fract(sp + (pMacro - 0.5) * 0.035);
          float edge = min(min(fp.x, 1.0 - fp.x), min(fp.y, 1.0 - fp.y));
          float joint = 1.0 - smoothstep(0.014, 0.056, edge);
          float blockRnd = fract(sin(dot(floor(sp), vec2(27.3, 61.9))) * 43758.5453);
          stoneBase *= (0.88 + 0.20 * blockRnd);
          jointAo *= (1.0 - joint * 0.38);
          stoneBase = mix(stoneBase, vec3(0.24, 0.28, 0.31), joint * 0.58);
        }

        // Layer 3: Geometric Edge Wear (brightened worn stone ridges along 3D corners!)
        float curv = clamp(length(fwidth(vEnvWorldNormal)) * 1.45, 0.0, 1.0);
        float edgeWear = curv * smoothstep(0.28, 0.85, pMacro);
        stoneBase = mix(stoneBase, ${isBasalt ? 'vec3(0.50, 0.55, 0.60)' : 'vec3(0.92, 0.90, 0.86)'}, edgeWear * ${isBasalt ? '0.44' : '0.32'});
        diffuseColor.rgb = stoneBase * jointAo;

        // Layer 2: Analytic procedural normal height gradient
        float bqEps = 0.048;
        float bqH0 = bqStoneHeight(wpUv, isTopFace, isWallFace);
        float bqHx = bqStoneHeight(wpUv + vec2(bqEps, 0.0), isTopFace, isWallFace);
        float bqHy = bqStoneHeight(wpUv + vec2(0.0, bqEps), isTopFace, isWallFace);
        vec2 bqGrad = vec2(bqHx - bqH0, bqHy - bqH0) / bqEps;

        // Low-frequency roughness patches: locally matte vs softly burnished specular sheen
        float bqProcRough = clamp(${isBasalt ? '0.42' : '0.34'} + (1.0 - pLow) * 0.44 + crackM * 0.26 + (1.0 - jointAo) * 0.40 - edgeWear * 0.14, 0.28, 0.96);
      `
      : useMetal
        ? /* glsl */ `
          vec3 absWn = abs(vEnvWorldNormal);
          vec2 mUv = absWn.y > 0.6 ? vEnvWorldPos.xz : (absWn.x > absWn.z ? vEnvWorldPos.zy : vEnvWorldPos.xy);
          // Fine anisotropic brushed metal streaks + low-frequency patina oxidation variation
          float streak = bqFbm(vec2(mUv.x * 18.0, mUv.y * 1.8));
          float microScratch = smoothstep(0.76, 0.96, bqPerlin(vec2(mUv.x * 14.0, mUv.y * 2.6 + streak)) * 0.5 + 0.5);
          float patina = bqFbm(mUv * 0.48);
          vec3 bronzeOxide = diffuseColor.rgb * vec3(0.68, 0.72, 0.64);
          vec3 brightAlloy = mix(diffuseColor.rgb, vec3(0.99, 0.88, 0.64), 0.34);
          diffuseColor.rgb = mix(bronzeOxide, diffuseColor.rgb, smoothstep(0.28, 0.76, patina));
          diffuseColor.rgb *= (0.91 + 0.16 * streak);

          // Metallic edge wear (polished bright gold + fine edge scratches on corners)
          float curv = clamp(length(fwidth(vEnvWorldNormal)) * 1.8, 0.0, 1.0);
          float mWear = clamp(curv * (0.65 + 0.35 * patina) + microScratch * curv * 0.5, 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, brightAlloy, mWear * 0.68);
          float bqProcRough = clamp(0.24 + (1.0 - patina) * 0.30 + (1.0 - streak) * 0.08 - mWear * 0.18, 0.16, 0.64);
          vec2 bqGrad = vec2((streak - 0.5) * 0.18, (microScratch - 0.25) * 0.22);
        `
        : useCrystal
          ? /* glsl */ `
            // Crisp mirror-like faceted crystal core; subtle frosted wear ONLY along sharp edges
            float curv = clamp(length(fwidth(vEnvWorldNormal)) * 2.1, 0.0, 1.0);
            float frost = smoothstep(0.18, 0.78, curv);
            float bqProcRough = mix(0.10, 0.52, frost);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.98, 1.0), frost * 0.42);
          `
          : worldPlanarStone && needNormals
            ? /* glsl */ `
              vec3 absWn = abs(vEnvWorldNormal);
              vec2 wpUv;
              if (absWn.y >= absWn.x && absWn.y >= absWn.z) {
                wpUv = vEnvWorldPos.xz * uStoneRepeat;
              } else if (absWn.x >= absWn.z) {
                wpUv = vEnvWorldPos.zy * uStoneRepeat;
              } else {
                wpUv = vEnvWorldPos.xy * uStoneRepeat;
              }
              #ifdef USE_MAP
                vec4 sampledDiffuseColor = texture2D( map, wpUv );
                diffuseColor *= sampledDiffuseColor;
              #endif
              float macroN = sin(vEnvWorldPos.x * 0.14) * cos(vEnvWorldPos.z * 0.14) * 0.045;
              diffuseColor.rgb *= (1.0 + macroN);
            `
            : `#include <map_fragment>`;

    const roughBlock = (useProcStone || useMetal || useCrystal)
      ? /* glsl */ `
        float roughnessFactor = bqProcRough;
      `
      : worldPlanarStone && needNormals
        ? /* glsl */ `
          float roughnessFactor = roughness;
          #ifdef USE_ROUGHNESSMAP
            vec4 texelRoughness = texture2D( roughnessMap, wpUv );
            roughnessFactor *= texelRoughness.g;
          #endif
        `
        : `#include <roughnessmap_fragment>`;

    const stoneBumpBlock = (useProcStone || useMetal)
      ? /* glsl */ `
        #include <normal_fragment_maps>
        {
          vec3 procWorldN = normalize(vEnvWorldNormal);
          vec3 tX; vec3 tY;
          if (absWn.y >= absWn.x && absWn.y >= absWn.z) {
            tX = vec3(1.0, 0.0, 0.0); tY = vec3(0.0, 0.0, 1.0);
          } else if (absWn.x >= absWn.z) {
            tX = vec3(0.0, 0.0, 1.0); tY = vec3(0.0, 1.0, 0.0);
          } else {
            tX = vec3(1.0, 0.0, 0.0); tY = vec3(0.0, 1.0, 0.0);
          }
          float bumpAmp = ${useMetal ? '0.16' : isFloor ? '0.26' : isBasalt ? '0.32' : '0.38'};
          vec3 pertWorldN = normalize(procWorldN - (tX * bqGrad.x + tY * bqGrad.y) * bumpAmp);
          normal = normalize(mat3(viewMatrix) * pertWorldN);
        }
      `
      : worldPlanarStone && needNormals
        ? /* glsl */ `
          #include <normal_fragment_maps>
          {
            float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
            vec3 dPosX = dFdx(vViewPosition);
            vec3 dPosY = dFdy(vViewPosition);
            float dLumX = dFdx(lum);
            float dLumY = dFdy(lum);
            vec3 surfGrad = cross(dPosY, normal) * dLumX + cross(normal, dPosX) * dLumY;
            float det = dot(dPosX, cross(dPosY, normal));
            if (abs(det) > 1e-6) {
              normal = normalize(normal - surfGrad * (0.24 / det));
            }
          }
        `
        : `#include <normal_fragment_maps>`;

    const floorExtra = isFloor && needNormals
      ? /* glsl */ `
        if (vEnvWorldNormal.y > 0.85) {
          float bestMask = 0.0;
          float ringLine = 0.0;
          float radialLine = 0.0;
          float speck = 0.0;
          float rimAO = 1.0;
          for (int i = 0; i < 8; i++) {
            vec4 pr = uPlazaRings[i];
            float dy = abs(vEnvWorldPos.y - pr.y);
            if (dy < 1.1) {
              vec2 d = vEnvWorldPos.xz - pr.xz;
              float dist = length(d);
              float m = 1.0 - smoothstep(pr.w * 0.72, pr.w * 1.02, dist);
              if (m > bestMask) {
                bestMask = m;
                float ang = atan(d.y, d.x);
                float r1 = 1.0 - smoothstep(0.05, 0.16, abs(dist - pr.w * 0.34));
                float r2 = 1.0 - smoothstep(0.05, 0.18, abs(dist - pr.w * 0.68));
                float r3 = 1.0 - smoothstep(0.05, 0.21, abs(dist - pr.w * 0.90));
                ringLine = max(max(r1, r2), r3);
                float spoke = abs(sin(ang * 4.0));
                radialLine = (1.0 - smoothstep(0.0, 0.04, spoke)) * step(pr.w * 0.20, dist) * (1.0 - step(pr.w * 0.90, dist));
                float cell = fract(sin(dot(floor(vEnvWorldPos.xz * 0.85), vec2(12.9898, 78.233))) * 43758.5453);
                float cellDist = length(fract(vEnvWorldPos.xz * 0.85) - 0.5);
                speck = step(0.96, cell) * (1.0 - smoothstep(0.02, 0.11, cellDist));
                // Subtle perimeter Ambient Occlusion near curbs
                rimAO = 1.0 - smoothstep(pr.w * 0.92, pr.w * 1.08, dist) * 0.16;
              }
            }
          }
          diffuseColor.rgb *= rimAO;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.67, 0.36), clamp(ringLine * 0.58 + radialLine * 0.28, 0.0, 0.64) * bestMask);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.88, 0.96), speck * bestMask * 0.42);
        }
      `
      : '';

    const rimSssBlock = needNormals
      ? /* glsl */ `
        // 6. SUBSURFACE SCATTERING + 8. FRESNEL RIM LIGHT
        vec3 envViewDir = normalize(cameraPosition - vEnvWorldPos);
        vec3 envSun = normalize(uSunDir);
        float ndotv = max(0.0, dot(vEnvWorldNormal, envViewDir));
        float fresnel = pow(1.0 - ndotv, 3.2);
        float sunBias = clamp(dot(vEnvWorldNormal, envSun) * 0.5 + 0.5, 0.0, 1.0);
        vec3 rimColor = mix(vec3(0.56, 0.86, 0.96), vec3(1.0, 0.82, 0.48), sunBias);
        gl_FragColor.rgb += rimColor * fresnel * uRimStrength;

        ${(useProcStone || useMetal) ? `
          // Extra Microfacet Cook-Torrance GGX Specular Glint reacting to camera angle!
          vec3 bqN = normalize(transpose(mat3(viewMatrix)) * normal);
          vec3 bqH = normalize(envSun + envViewDir);
          float bqNdotV = max(dot(bqN, envViewDir), 0.001);
          float bqNdotL = max(dot(bqN, envSun), 0.0);
          float bqNdotH = max(dot(bqN, bqH), 0.0);
          float bqHdotV = max(dot(bqH, envViewDir), 0.0);
          float bqD = bqDistGGX(bqNdotH, bqProcRough);
          float bqG = bqGeomSmith(bqNdotV, bqNdotL, bqProcRough);
          vec3 bqF0 = ${useMetal ? 'mix(vec3(0.62, 0.45, 0.22), diffuseColor.rgb, 0.65)' : 'vec3(0.055)'};
          vec3 bqF = bqF0 + (1.0 - bqF0) * pow(1.0 - bqHdotV, 5.0);
          vec3 bqSpec = (bqD * bqG * bqF) / max(4.0 * bqNdotV * bqNdotL, 0.001);
          gl_FragColor.rgb += bqSpec * bqNdotL * vec3(1.0, 0.86, 0.62) * ${useMetal ? '1.15' : isFloor ? '1.35' : '0.88'};
          vec3 skyReflCol = mix(vec3(0.68, 0.84, 0.92), vec3(0.98, 0.85, 0.62), sunBias * 0.55);
          gl_FragColor.rgb += skyReflCol * fresnel * (1.0 - bqProcRough) * ${useMetal ? '0.48' : isFloor ? '0.45' : '0.26'};
        ` : ''}

        ${useCrystal ? `
          // Crisp mirror-facet sparkle with softly frosted edge rim on crystals
          vec3 cRefl = reflect(-envViewDir, normalize(vEnvWorldNormal));
          float cGlint = pow(max(0.0, dot(cRefl, envSun)), 42.0);
          gl_FragColor.rgb += vec3(1.0, 0.96, 0.88) * cGlint * 1.15;
        ` : ''}

        float backScatter = pow(clamp(dot(envViewDir, -envSun), 0.0, 1.0), 3.0);
        float wrap = clamp((dot(vEnvWorldNormal, envSun) + 0.45) / 1.45, 0.0, 1.0);
        gl_FragColor.rgb += vec3(0.98, 0.84, 0.56) * (backScatter * 0.55 + wrap * 0.14) * uSssStrength;

        // 4. CONTACT AMBIENT OCCLUSION (undersides + ground-base junction shadow)
        float downAO = smoothstep(-0.95, 0.15, vEnvWorldNormal.y);
        float baseContact = 1.0;
        ${(!isFloor) ? `
          for (int i = 0; i < 11; i++) {
            vec4 ar = uArenas[i];
            if (length(vEnvWorldPos.xz - ar.xz) < ar.w + 1.8) {
              float dGround = vEnvWorldPos.y - ar.y;
              if (dGround >= -0.25 && dGround < 0.72) {
                baseContact = min(baseContact, mix(0.66, 1.0, smoothstep(-0.02, 0.65, dGround)));
              }
            }
          }
        ` : ''}
        gl_FragColor.rgb *= mix(0.76, 1.0, downAO) * baseContact;
      `
      : '';

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uFogLowColor;
        uniform vec3 uFogMidColor;
        uniform vec3 uFogHighColor;
        uniform float uFogNear;
        uniform float uFogFar;
        uniform float uFogDensity;
        uniform vec3 uPlayerPos;
        uniform float uIsolateEnabled;
        uniform int uActiveArenaIdx;
        uniform vec4 uActiveArenaCenter;
        uniform float uArenaClearProgress;
        uniform float uFogScale;
        uniform float uStoneRepeat;
        uniform float uSssStrength;
        uniform float uRimStrength;
        uniform vec4 uArenas[11];
        uniform vec4 uPlazaRings[8];
        varying vec3 vEnvWorldPos;
        ${needNormals ? 'varying vec3 vEnvWorldNormal;' : ''}
        ${glslNoiseLib}
        `,
      )
      .replace('#include <map_fragment>', `${mapBlock}\n${floorExtra}`)
      .replace('#include <roughnessmap_fragment>', roughBlock)
      .replace('#include <normal_fragment_maps>', stoneBumpBlock)
      .replace(
        '#include <fog_fragment>',
        /* glsl */ `
        ${rimSssBlock}

        // Height-graded volumetric mist base color + Mie forward sun scattering
        float hLow = smoothstep(-11.0, 7.0, vEnvWorldPos.y);
        float hHigh = smoothstep(9.0, 26.0, vEnvWorldPos.y);
        vec3 envFogCol = mix(uFogLowColor, uFogMidColor, hLow);
        envFogCol = mix(envFogCol, uFogHighColor, hHigh * 0.82);

        vec3 fViewDir = normalize(vEnvWorldPos - cameraPosition);
        float sunCos = max(0.0, dot(fViewDir, normalize(uSunDir)));
        envFogCol += vec3(0.99, 0.84, 0.56) * pow(sunCos, 5.0) * 0.16;

        // Subtle procedural volumetric mist density modulation
        float vNoise = sin(vEnvWorldPos.x * 0.11 + uTime * 0.18) * cos(vEnvWorldPos.z * 0.11 - uTime * 0.14);

        // Mode A: Title Panorama (uIsolateEnabled == 0)
        float camDist = length(vEnvWorldPos - cameraPosition);
        float openFog = clamp((smoothstep(uFogNear, uFogFar, camDist) * 0.68 * uFogDensity + smoothstep(-2.2, -13.5, vEnvWorldPos.y) * 0.72) * uFogScale, 0.0, 0.88);
        openFog *= (1.0 - smoothstep(6.0, 19.0, camDist) * 0.0); // keep title crisp

        // Mode B: Smooth 6.8–14.5m Player Visibility Radius (v2.8.1)
        // Never hard-hide an approaching platform before the player steps onto it!
        // Everything within 6.8m of the player is crisp, smoothly fading into mist across 6.8–14.5m.
        float pDistXZ = length(vEnvWorldPos.xz - uPlayerPos.xz);
        float pDy = vEnvWorldPos.y - uPlayerPos.y;
        float routeRadFog = smoothstep(6.8, 14.5, pDistXZ + vNoise * 0.55);
        float routeAboveFog = smoothstep(3.2, 6.2, pDy);
        float routeBelowFog = smoothstep(-2.4, -5.2, pDy);
        float isoFog = clamp(max(routeRadFog, max(routeAboveFog, routeBelowFog)), 0.0, 1.0);

        // Keep player's OWN platform clearing smoothly over 3.0 seconds (uArenaClearProgress 0 -> 1)
        if (uActiveArenaIdx >= 0 && uArenaClearProgress > 0.001) {
          float dOwn = length(vEnvWorldPos.xz - uActiveArenaCenter.xz);
          float ownDy = vEnvWorldPos.y - uActiveArenaCenter.y;
          if (ownDy >= -1.8 && ownDy <= 9.5) {
            float clearR = (uActiveArenaCenter.w + 3.2) * uArenaClearProgress;
            float inOwnPlatform = (1.0 - smoothstep(clearR - 5.5, clearR + 0.5, dOwn)) * uArenaClearProgress;
            isoFog = min(isoFog, 1.0 - inOwnPlatform);
          }
        }

        vec3 isoFogCol = mix(uFogLowColor, uFogMidColor, smoothstep(-10.0, 8.0, uPlayerPos.y));
        isoFogCol = mix(isoFogCol, uFogHighColor, smoothstep(9.0, 26.0, uPlayerPos.y) * 0.72);
        isoFogCol += vec3(0.99, 0.84, 0.56) * pow(sunCos, 5.0) * 0.14;

        float finalFog = mix(openFog, isoFog, uIsolateEnabled);
        vec3 finalFogCol = mix(envFogCol, isoFogCol, uIsolateEnabled);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, finalFogCol, finalFog);
        `,
      );
  };
  material.customProgramCacheKey = () =>
    `bq_v211_${resolvedKind || 'std'}_${isFloor ? 1 : 0}_${worldPlanarStone ? 1 : 0}_${needNormals ? 1 : 0}_${fogScale.toFixed(2)}_${stoneRepeat.toFixed(2)}_${sssStrength.toFixed(2)}_${rimStrength.toFixed(2)}`;
  material.needsUpdate = true;
}

// Extract oriented bounding boxes (OBB) from connected solid components of Visual_Solid_Pillar
export function extractPillarComponents(pillarMesh) {
  const geo = pillarMesh?.geometry;
  const pos = geo?.attributes?.position;
  if (!pos) return [];
  const idx = geo.index;
  const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
  const va = new THREE.Vector3(); const vb = new THREE.Vector3(); const vc = new THREE.Vector3();
  const parent = new Map();
  const find = (a) => { while (parent.get(a) !== a) { parent.set(a, parent.get(parent.get(a))); a = parent.get(a); } return a; };
  const union = (a, b) => { const ra = find(a); const rb = find(b); if (ra !== rb) parent.set(ra, rb); };
  const key = (v) => `${Math.round(v.x * 20)},${Math.round(v.y * 20)},${Math.round(v.z * 20)}`;

  const tris = [];
  for (let i = 0; i < triCount; i++) {
    const i0 = idx ? idx.getX(i * 3) : i * 3;
    const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
    va.fromBufferAttribute(pos, i0).applyMatrix4(pillarMesh.matrixWorld);
    vb.fromBufferAttribute(pos, i1).applyMatrix4(pillarMesh.matrixWorld);
    vc.fromBufferAttribute(pos, i2).applyMatrix4(pillarMesh.matrixWorld);
    const pts = [[va.x, va.y, va.z], [vb.x, vb.y, vb.z], [vc.x, vc.y, vc.z]];
    const ks = pts.map((p) => key({ x: p[0], y: p[1], z: p[2] }));
    for (const k of ks) if (!parent.has(k)) parent.set(k, k);
    union(ks[0], ks[1]); union(ks[1], ks[2]);
    tris.push({ pts, rootKey: ks[0] });
  }

  const comps = new Map();
  for (const t of tris) {
    const r = find(t.rootKey);
    if (!comps.has(r)) comps.set(r, { pts: [], minY: Infinity, maxY: -Infinity });
    const c = comps.get(r);
    for (const p of t.pts) {
      c.pts.push(p);
      if (p[1] < c.minY) c.minY = p[1];
      if (p[1] > c.maxY) c.maxY = p[1];
    }
  }

  return [...comps.values()].map((c) => {
    const uniq = new Map();
    for (const p of c.pts) {
      if (Math.abs(p[1] - c.maxY) > 0.25) continue;
      const uk = `${Math.round(p[0] * 100)},${Math.round(p[2] * 100)}`;
      if (!uniq.has(uk)) uniq.set(uk, [p[0], p[2]]);
    }
    const topPts = [...uniq.values()];
    let bestArea = Infinity;
    let best = { yaw: 0, cx: 0, cz: 0, w: 1, d: 1 };
    for (let i = 0; i < topPts.length; i++) {
      for (let j = i + 1; j < topPts.length; j++) {
        const dx = topPts[j][0] - topPts[i][0];
        const dz = topPts[j][1] - topPts[i][1];
        const len = Math.hypot(dx, dz);
        if (len < 0.2) continue;
        const ux = dx / len; const uz = dz / len;
        const vx = -uz; const vz = ux;
        let minU = Infinity; let maxU = -Infinity; let minV = Infinity; let maxV = -Infinity;
        for (const [px, pz] of topPts) {
          const pu = px * ux + pz * uz; const pv = px * vx + pz * vz;
          if (pu < minU) minU = pu; if (pu > maxU) maxU = pu;
          if (pv < minV) minV = pv; if (pv > maxV) maxV = pv;
        }
        const area = (maxU - minU) * (maxV - minV);
        if (area < bestArea) {
          bestArea = area;
          const mu = (minU + maxU) * 0.5; const mv = (minV + maxV) * 0.5;
          best = { yaw: -Math.atan2(uz, ux), cx: mu * ux + mv * vx, cz: mu * uz + mv * vz, w: maxU - minU, d: maxV - minV };
        }
      }
    }
    return { cx: best.cx, cy: (c.minY + c.maxY) * 0.5, cz: best.cz, w: best.w, h: c.maxY - c.minY, d: best.d, yaw: best.yaw, minY: c.minY, maxY: c.maxY };
  });
}

function extractCorridorCurbBeacons(trimMesh) {
  if (!trimMesh?.geometry?.attributes?.position) return [];
  const pos = trimMesh.geometry.attributes.position;
  const idx = trimMesh.geometry.index;
  const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
  const va = new THREE.Vector3(); const vb = new THREE.Vector3(); const vc = new THREE.Vector3();
  const parent = new Map();
  const find = (a) => { while (parent.get(a) !== a) { parent.set(a, parent.get(parent.get(a))); a = parent.get(a); } return a; };
  const union = (a, b) => { const ra = find(a); const rb = find(b); if (ra !== rb) parent.set(ra, rb); };
  const key = (p) => `${Math.round(p[0] * 20)},${Math.round(p[1] * 20)},${Math.round(p[2] * 20)}`;

  const tris = [];
  for (let i = 0; i < triCount; i++) {
    const i0 = idx ? idx.getX(i * 3) : i * 3;
    const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
    va.fromBufferAttribute(pos, i0).applyMatrix4(trimMesh.matrixWorld);
    vb.fromBufferAttribute(pos, i1).applyMatrix4(trimMesh.matrixWorld);
    vc.fromBufferAttribute(pos, i2).applyMatrix4(trimMesh.matrixWorld);
    const pts = [[va.x, va.y, va.z], [vb.x, vb.y, vb.z], [vc.x, vc.y, vc.z]];
    const ks = pts.map(key);
    for (const k of ks) if (!parent.has(k)) parent.set(k, k);
    union(ks[0], ks[1]); union(ks[1], ks[2]);
    tris.push({ pts, root: ks[0] });
  }
  const comps = new Map();
  for (const t of tris) { const r = find(t.root); if (!comps.has(r)) comps.set(r, []); comps.get(r).push(...t.pts); }

  const beacons = [];
  for (const pts of comps.values()) {
    let minY = Infinity; let maxY = -Infinity;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const h = maxY - minY;
    if (h < 0.08 || h > 0.55) continue;
    let sx = 0; let sz = 0;
    for (const p of pts) { sx += p[0]; sz += p[2]; }
    const cx = sx / pts.length; const cz = sz / pts.length;
    let bestD = 0;
    for (let i = 0; i < pts.length; i += 2) {
      for (let j = i + 1; j < pts.length; j += 2) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][2] - pts[j][2]);
        if (d > bestD) bestD = d;
      }
    }
    if (bestD < 6.5) continue;
    const inArena = ARENA_ZONES.some((a) => Math.abs(maxY - a.y) < 3.0 && Math.hypot(cx - a.x, cz - a.z) < a.r * 0.96);
    if (inArena) continue;
    beacons.push({ x: cx, y: maxY, z: cz, scale: 0.9 });
  }
  return beacons;
}

// Sculpt deterministic irregular weathered rock boulders & chipped monolith columns
// matching the exact OBB dimensions of original Visual_Solid_Pillar obstacles (zero collider change!).
function sculptIrregularRockGeometry(w, h, d, seed, isTall = false) {
  const segW = Math.max(6, Math.min(10, Math.round(w * 2.2)));
  const segH = isTall ? 10 : Math.max(5, Math.min(8, Math.round(h * 2.6)));
  const segD = Math.max(6, Math.min(10, Math.round(d * 2.2)));
  const geo = new THREE.BoxGeometry(w, h, d, segW, segH, segD);
  const pos = geo.attributes.position;

  const h3 = (x, y, z) => {
    const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed * 19.37) * 43758.5453;
    return s - Math.floor(s);
  };
  const noise3 = (x, y, z) => {
    const ix = Math.floor(x); const iy = Math.floor(y); const iz = Math.floor(z);
    const fx = x - ix; const fy = y - iy; const fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const uz = fz * fz * (3 - 2 * fz);
    const l = (a, b, t) => a + (b - a) * t;
    const n000 = h3(ix, iy, iz); const n100 = h3(ix + 1, iy, iz);
    const n010 = h3(ix, iy + 1, iz); const n110 = h3(ix + 1, iy + 1, iz);
    const n001 = h3(ix, iy, iz + 1); const n101 = h3(ix + 1, iy, iz + 1);
    const n011 = h3(ix, iy + 1, iz + 1); const n111 = h3(ix + 1, iy + 1, iz + 1);
    return l(
      l(l(n000, n100, ux), l(n010, n110, ux), uy),
      l(l(n001, n101, ux), l(n011, n111, ux), uy),
      uz,
    );
  };
  const fbm3 = (x, y, z) =>
    noise3(x, y, z) * 0.55 +
    noise3(x * 2.13 + 3.1, y * 2.07 + 1.7, z * 2.11 + 5.2) * 0.30 +
    noise3(x * 4.2 + 7.4, y * 4.1 + 2.9, z * 4.3 + 1.1) * 0.15;

  const halfW = w * 0.5;
  const halfH = h * 0.5;
  const halfD = d * 0.5;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / Math.max(0.01, halfW); // -1..1
    const ny = Math.max(0, Math.min(1, (y + halfH) / Math.max(0.01, h))); // clamp 0..1 to avoid negative Math.pow NaN!
    const nz = z / Math.max(0.01, halfD); // -1..1

    // Round off sharp 90-degree cube corners organically so rocks read as carved natural boulders
    const cornerness = Math.max(0, Math.abs(nx) * Math.abs(nz) - 0.35);
    const taperTop = isTall ? 1.0 - ny * 0.10 : 1.0 - Math.pow(ny, 2.4) * 0.22;
    const baseFlare = 1.0 + Math.pow(Math.max(0, 1.0 - ny * 3.0), 2.0) * 0.05;
    const radialScale = taperTop * baseFlare * (1.0 - cornerness * (isTall ? 0.18 : 0.28));

    const n = fbm3(x * 0.85 + seed, y * 0.95, z * 0.85 + seed * 0.7) * 2.0 - 1.0;
    const chisel = noise3(x * 1.6 - seed, y * 1.3 + seed, z * 1.6) * 2.0 - 1.0;
    const disp = n * (isTall ? 0.16 : 0.22) + chisel * 0.08;

    x = x * radialScale + nx * disp;
    z = z * radialScale + nz * disp;

    // Keep base firmly planted at ground (-halfH); bevel & slope top naturally
    if (ny > 0.05) {
      const topSlope = ny > 0.82 ? (n * (isTall ? 0.22 : 0.16) - cornerness * (isTall ? 0.28 : 0.32)) : n * 0.08;
      y = Math.max(-halfH, y + topSlope * Math.min(1, ny * 2.2));
    } else {
      y = -halfH;
    }

    // Clamp protrusion so rocks NEVER interfere with combat movement around COL_* boxes
    x = Math.max(-halfW * 1.06, Math.min(halfW * 1.06, x));
    z = Math.max(-halfD * 1.06, Math.min(halfD * 1.06, z));

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// Return a cloned BufferGeometry containing ONLY the deep bridge piers (minY < -6.5)
// so original boxy arena obstacles are cleanly hidden while bridge supports & COL_* stay intact!
export function hidePlayableObstaclesInPillarMesh(pillarMesh) {
  const geo = pillarMesh?.geometry;
  const pos = geo?.attributes?.position;
  if (!pos) return;
  const idx = geo.index;
  const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
  const va = new THREE.Vector3(); const vb = new THREE.Vector3(); const vc = new THREE.Vector3();
  const parent = new Map();
  const find = (a) => { while (parent.get(a) !== a) { parent.set(a, parent.get(parent.get(a))); a = parent.get(a); } return a; };
  const union = (a, b) => { const ra = find(a); const rb = find(b); if (ra !== rb) parent.set(ra, rb); };
  const key = (v) => `${Math.round(v.x * 20)},${Math.round(v.y * 20)},${Math.round(v.z * 20)}`;

  const tris = [];
  for (let i = 0; i < triCount; i++) {
    const i0 = idx ? idx.getX(i * 3) : i * 3;
    const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
    va.fromBufferAttribute(pos, i0).applyMatrix4(pillarMesh.matrixWorld);
    vb.fromBufferAttribute(pos, i1).applyMatrix4(pillarMesh.matrixWorld);
    vc.fromBufferAttribute(pos, i2).applyMatrix4(pillarMesh.matrixWorld);
    const ks = [key(va), key(vb), key(vc)];
    for (const k of ks) if (!parent.has(k)) parent.set(k, k);
    union(ks[0], ks[1]); union(ks[1], ks[2]);
    tris.push({ i0, i1, i2, root: ks[0], minY: Math.min(va.y, vb.y, vc.y) });
  }
  const compMinY = new Map();
  for (const t of tris) {
    const r = find(t.root);
    compMinY.set(r, Math.min(compMinY.get(r) ?? Infinity, t.minY));
  }
  const keepIdx = [];
  for (const t of tris) {
    const r = find(t.root);
    if ((compMinY.get(r) ?? 0) <= -6.5) {
      keepIdx.push(t.i0, t.i1, t.i2);
    }
  }
  const newGeo = geo.clone();
  newGeo.setIndex(keepIdx);
  pillarMesh.geometry = newGeo;
}

// Attach beveled basalt plinths, brushed-metal corner brackets & chamfered lintel caps
// to all 6 Visual_Solid_Portal arches from world.glb (zero source file edit, zero extra collision!).
function buildBeveledPortalAccents(portalMesh, basaltMat, metalMat, root) {
  if (!portalMesh?.geometry?.attributes?.position) return;
  const comps = extractPillarComponents(portalMesh);
  const pillars = comps.filter((c) => c.h > 2.2);
  const lintels = comps.filter((c) => c.h <= 1.2 && c.w > 2.0);
  const dummy = new THREE.Object3D();

  if (pillars.length > 0) {
    const plinthGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.14);
    const bandGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.12);
    const plinthInst = new THREE.InstancedMesh(plinthGeo, basaltMat, pillars.length);
    const bandInst = new THREE.InstancedMesh(bandGeo, metalMat, pillars.length * 2);
    pillars.forEach((p, i) => {
      // Chamfered basalt column base plinth
      dummy.position.set(p.cx, p.minY + 0.19, p.cz);
      dummy.rotation.set(0, p.yaw, 0);
      dummy.scale.set(p.w + 0.24, 0.38, p.d + 0.24);
      dummy.updateMatrix();
      plinthInst.setMatrixAt(i, dummy.matrix);

      // Lower brushed-metal collar accent
      dummy.position.set(p.cx, p.minY + 0.56, p.cz);
      dummy.scale.set(p.w + 0.12, 0.14, p.d + 0.12);
      dummy.updateMatrix();
      bandInst.setMatrixAt(i * 2, dummy.matrix);

      // Upper brushed-metal capital collar right below lintel
      dummy.position.set(p.cx, p.maxY - 0.18, p.cz);
      dummy.scale.set(p.w + 0.16, 0.18, p.d + 0.16);
      dummy.updateMatrix();
      bandInst.setMatrixAt(i * 2 + 1, dummy.matrix);
    });
    plinthInst.instanceMatrix.needsUpdate = true;
    bandInst.instanceMatrix.needsUpdate = true;
    plinthInst.castShadow = true;
    plinthInst.receiveShadow = true;
    root.add(plinthInst, bandInst);
  }

  if (lintels.length > 0) {
    const capGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.16);
    const capInst = new THREE.InstancedMesh(capGeo, basaltMat, lintels.length);
    lintels.forEach((l, i) => {
      dummy.position.set(l.cx, l.maxY + 0.08, l.cz);
      dummy.rotation.set(0, l.yaw, 0);
      dummy.scale.set(l.w + 0.24, 0.20, l.d + 0.24);
      dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);
    });
    capInst.instanceMatrix.needsUpdate = true;
    capInst.castShadow = true;
    capInst.receiveShadow = true;
    root.add(capInst);
  }
}

export function buildEnvironmentProps(checkpoints, pillarMesh, trimMesh, portalMesh, stoneTex, uniforms, { isMobilePerf = false } = {}) {
  const root = new THREE.Group();
  root.name = 'Environment_Props';
  const animatedRings = [];
  const animatedBeacons = [];

  const stoneTrimMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.08,
  });
  applyZonedAtmosphereFog(stoneTrimMat, uniforms, { surfaceKind: 'basalt', stoneRepeat: 0.44, fogScale: 0.88, sssStrength: 0.05, rimStrength: 0.28 });

  // Procedural GLSL Perlin + Voronoi + GGX Specular PBR material for irregular sculpted stone obstacles & ruins
  const irregularRockMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.06,
  });
  applyZonedAtmosphereFog(irregularRockMat, uniforms, {
    surfaceKind: 'stone',
    stoneRepeat: 0.42,
    fogScale: 0.92,
    sssStrength: 0.09,
    rimStrength: 0.34,
  });

  const capStoneMat = new THREE.MeshStandardMaterial({
    color: 0xe6eae8,
    roughness: 0.74,
    metalness: 0.06,
  });
  applyZonedAtmosphereFog(capStoneMat, uniforms, { surfaceKind: 'stone', stoneRepeat: 0.32, fogScale: 0.85, sssStrength: 0.08, rimStrength: 0.24 });

  const goldInlayMat = new THREE.MeshStandardMaterial({
    color: 0xdfb057,
    emissive: 0xc27b1d,
    emissiveIntensity: 0.24,
    roughness: 0.34,
    metalness: 0.78,
  });
  applyZonedAtmosphereFog(goldInlayMat, uniforms, { surfaceKind: 'metal', fogScale: 0.7, sssStrength: 0.14, rimStrength: 0.38 });

  const goldGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe5a8, transparent: true, opacity: 0.95 });
  applyZonedAtmosphereFog(goldGlowMat, uniforms, { useNormals: false, fogScale: 0.55 });

  const cyanCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.48,
    roughness: 0.14,
    metalness: 0.14,
  });
  applyZonedAtmosphereFog(cyanCrystalMat, uniforms, { surfaceKind: 'crystal', fogScale: 0.75, sssStrength: 0.52, rimStrength: 0.58 });

  const goldCrystalMat = new THREE.MeshStandardMaterial({
    color: 0xfcd34d,
    emissive: 0xd97706,
    emissiveIntensity: 0.46,
    roughness: 0.16,
    metalness: 0.18,
  });
  applyZonedAtmosphereFog(goldCrystalMat, uniforms, { surfaceKind: 'crystal', fogScale: 0.75, sssStrength: 0.52, rimStrength: 0.58 });

  // 0. Attach chamfered basalt plinths & brushed-metal collars to all 6 gold shortcut portal arches
  buildBeveledPortalAccents(portalMesh, stoneTrimMat, goldInlayMat, root);

  // 1. Replace boxy obstacle blocks & Boss Sanctum pillars with sculpted irregular GLSL stone boulders!
  if (pillarMesh) {
    const comps = extractPillarComponents(pillarMesh);
    const obstacles = comps.filter((c) => c.minY > -6.5 && c.h <= 5.5);
    if (obstacles.length > 0) {
      // Hide original sharp-cornered box triangles inside Visual_Solid_Pillar (bridge piers remain untouched)
      hidePlayableObstaclesInPillarMesh(pillarMesh);

      const rng = mulberry32(4411);
      const shardGeo = new THREE.OctahedronGeometry(0.24, 0);
      obstacles.forEach((o, i) => {
        const isTall = o.h > 3.2;
        const rockGeo = sculptIrregularRockGeometry(o.w, o.h, o.d, 10.7 + i * 3.17, isTall);
        const rockMesh = new THREE.Mesh(rockGeo, irregularRockMat);
        rockMesh.position.set(o.cx, o.cy, o.cz);
        rockMesh.rotation.y = o.yaw;
        rockMesh.castShadow = true;
        rockMesh.receiveShadow = true;
        root.add(rockMesh);

        // Keep tall monolith boulders pure carved natural stone (no rigid box band protrusion)
        if (!isTall && rng() >= 0.35) {
          // Small glowing cyan crystal cluster sprouting organically from boulder shoulder
          const localX = (rng() > 0.5 ? 1 : -1) * (o.w * 0.26);
          const localZ = (rng() > 0.5 ? 1 : -1) * (o.d * 0.26);
          const cosY = Math.cos(o.yaw); const sinY = Math.sin(o.yaw);
          const shard = new THREE.Mesh(shardGeo, cyanCrystalMat);
          shard.position.set(o.cx + localX * cosY + localZ * sinY, o.maxY - 0.08, o.cz - localX * sinY + localZ * cosY);
          shard.scale.set(0.8, 1.45, 0.8);
          shard.rotation.set(0.22, rng() * Math.PI, -0.18);
          root.add(shard);
        }
      });
    }
  }

  // 2. Curb-mounted warm-gold guide beacons
  const guideBeacons = extractCorridorCurbBeacons(trimMesh);
  if (guideBeacons.length > 0) {
    const postInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.24, 0.78, 6), stoneTrimMat, guideBeacons.length);
    const orbInst = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.18, 0), goldGlowMat, guideBeacons.length);
    const glowTex = makeGlowSpriteTexture('rgba(255,232,166,1)', 'rgba(255,205,110,0)');
    const haloMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending });
    const dummy = new THREE.Object3D();
    guideBeacons.forEach((b, i) => {
      const s = b.scale ?? 0.9;
      dummy.position.set(b.x, b.y + 0.36 * s, b.z); dummy.rotation.set(0, i * 0.7, 0); dummy.scale.set(s, s, s); dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(b.x, b.y + 0.94 * s, b.z); dummy.scale.set(s, s * 1.28, s); dummy.updateMatrix();
      orbInst.setMatrixAt(i, dummy.matrix);
      animatedBeacons.push({ index: i, x: b.x, y: b.y + 0.94 * s, z: b.z, s, phase: i * 0.53 });
      const sp = new THREE.Sprite(haloMat);
      sp.scale.set(1.3, 1.3, 1);
      sp.position.set(b.x, b.y + 0.94 * s, b.z);
      root.add(sp);
    });
    postInst.instanceMatrix.needsUpdate = true; orbInst.instanceMatrix.needsUpdate = true;
    postInst.castShadow = true;
    root.add(postInst, orbInst);
    root.userData.orbInst = orbInst;
  }

  // 3. Monumental exterior broken ruin columns rooted deep into the sea of clouds
  if (PERIMETER_RUINS.length > 0) {
    const cloudBaseY = -20.5;
    const colInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.92, 1.06, 1.0, 8), capStoneMat, PERIMETER_RUINS.length);
    const capInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.14, 1.02, 0.36, 8), stoneTrimMat, PERIMETER_RUINS.length);
    const bandInst = new THREE.InstancedMesh(new THREE.TorusGeometry(0.98, 0.08, 6, 12), goldInlayMat, PERIMETER_RUINS.length);
    const dummy = new THREE.Object3D();
    PERIMETER_RUINS.forEach((ru, i) => {
      const topY = ru.y + ru.h;
      const totalH = topY - cloudBaseY;
      dummy.position.set(ru.x, cloudBaseY + totalH * 0.5, ru.z); dummy.rotation.set(0, i * 0.45, 0); dummy.scale.set(ru.r, totalH, ru.r); dummy.updateMatrix();
      colInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(ru.x, topY - 0.16, ru.z); dummy.scale.set(ru.r, 1.0, ru.r); dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(ru.x, topY - 1.35, ru.z); dummy.rotation.set(Math.PI / 2, 0, 0); dummy.scale.set(ru.r, ru.r, 1.0); dummy.updateMatrix();
      bandInst.setMatrixAt(i, dummy.matrix);
    });
    colInst.instanceMatrix.needsUpdate = true; capInst.instanceMatrix.needsUpdate = true; bandInst.instanceMatrix.needsUpdate = true;
    colInst.castShadow = true; colInst.receiveShadow = true;
    root.add(colInst, capInst, bandInst);
  }

  // 4. Small glowing crystal clusters at arena outer corners (with strong SSS & Fresnel!)
  const crystalGeo = new THREE.ConeGeometry(0.24, 1.15, 5);
  CRYSTAL_CLUSTERS.forEach((cl) => {
    const g = new THREE.Group();
    g.position.set(cl.x, cl.y, cl.z);
    g.scale.setScalar(cl.scale);
    const mat = cl.color === 0xfbbf24 ? goldCrystalMat : cyanCrystalMat;
    [[0,0.48,0,1.0,0.08,0.05],[0.24,0.3,0.14,0.65,-0.25,0.35],[-0.22,0.25,-0.1,0.52,0.32,-0.3]].forEach(([px,py,pz,s,rx,rz]) => {
      const m = new THREE.Mesh(crystalGeo, mat);
      m.position.set(px, py, pz); m.scale.setScalar(s); m.rotation.set(rx, px * 3, rz);
      g.add(m);
    });
    root.add(g);
  });

  // 5. Elevated ruin checkpoint pedestals
  checkpoints.forEach((cp, i) => {
    const g = new THREE.Group();
    g.position.set(cp.x, cp.y + 0.04, cp.z);
    const hexRing = new THREE.Mesh(
      new THREE.RingGeometry(2.35, 2.66, 6),
      new THREE.MeshBasicMaterial({ color: 0xf4c76b, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false }),
    );
    hexRing.rotation.x = -Math.PI / 2;
    g.add(hexRing);

    const auraMat = new THREE.MeshBasicMaterial({ color: 0x99ecfa, side: THREE.DoubleSide, transparent: true, opacity: 0.30, depthWrite: false });
    const aura = new THREE.Mesh(new THREE.RingGeometry(1.42, 2.15, 24), auraMat);
    aura.rotation.x = -Math.PI / 2; aura.position.y = 0.02;
    g.add(aura);

    const haloMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8, side: THREE.DoubleSide, transparent: true, opacity: 0.38, depthWrite: false });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.038, 6, 32), haloMat);
    halo.rotation.x = Math.PI / 2; halo.position.y = 0.3;
    g.add(halo);
    animatedRings.push({ halo, haloMat, auraMat, phase: i * 1.1 });
    root.add(g);
  });

  // 6. Soft circular sunlit dust motes
  const moteCount = isMobilePerf ? 110 : 210;
  const motePos = new Float32Array(moteCount * 3);
  const moteCol = new Float32Array(moteCount * 3);
  const moteSeeds = new Float32Array(moteCount);
  const rng = mulberry32(99103);
  const coolC = new THREE.Color(0xcff0fb);
  const warmC = new THREE.Color(0xffe19e);
  for (let i = 0; i < moteCount; i++) {
    const x = -96 + rng() * 172; const y = -8 + rng() * 38; const z = -76 + rng() * 154;
    motePos[i * 3] = x; motePos[i * 3 + 1] = y; motePos[i * 3 + 2] = z;
    const col = coolC.clone().lerp(warmC, THREE.MathUtils.clamp((y + 6) / 30, 0, 1) * 0.85 + rng() * 0.15);
    moteCol[i * 3] = col.r; moteCol[i * 3 + 1] = col.g; moteCol[i * 3 + 2] = col.b;
    moteSeeds[i] = rng() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute('color', new THREE.BufferAttribute(moteCol, 3));
  const moteMat = new THREE.PointsMaterial({
    size: isMobilePerf ? 0.92 : 0.78,
    map: makeGlowSpriteTexture('rgba(255,252,240,1)', 'rgba(255,244,214,0)'),
    alphaTest: 0.01, vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.name = 'Ambient_Motes';
  root.add(motes);

  const dummy = new THREE.Object3D();
  const baseY = Float32Array.from(motePos.filter((_, idx) => idx % 3 === 1));
  const update = (time) => {
    for (const r of animatedRings) {
      const wave = Math.sin(time * 1.8 + r.phase);
      r.halo.position.y = 0.32 + wave * 0.12;
      r.haloMat.opacity = 0.26 + (wave * 0.5 + 0.5) * 0.22;
      r.auraMat.opacity = 0.22 + (wave * 0.5 + 0.5) * 0.18;
    }
    const orbInst = root.userData.orbInst;
    if (orbInst && animatedBeacons.length > 0) {
      for (const b of animatedBeacons) {
        dummy.position.set(b.x, b.y + Math.sin(time * 2.1 + b.phase) * 0.08, b.z);
        dummy.rotation.set(0, time * 0.8 + b.phase, 0);
        dummy.scale.set(b.s, b.s * 1.28, b.s);
        dummy.updateMatrix();
        orbInst.setMatrixAt(b.index, dummy.matrix);
      }
      orbInst.instanceMatrix.needsUpdate = true;
    }
    const attr = moteGeo.attributes.position;
    for (let i = 0; i < moteCount; i++) {
      attr.array[i * 3 + 1] = baseY[i] + Math.sin(time * 0.55 + moteSeeds[i]) * 0.85;
    }
    attr.needsUpdate = true;
  };

  return { group: root, update };
}

export function createFloorGuideStrips(uniforms) {
  const group = new THREE.Group();
  group.name = 'Corridor_Guide_Strips';
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xfad689, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false });
  applyZonedAtmosphereFog(stripMat, uniforms, { isFloor: false, useNormals: false, fogScale: 0.22 });
  [
    [[-54.5, 1.54, 12.1], [-47.8, -0.34, 13.4]],
    [[4.6, -4.92, 28.0], [15.5, -2.55, 33.8]],
    [[47.8, 1.56, -1.2], [53.2, 3.36, -19.5]],
    [[51.2, 3.48, -24.8], [39.8, 4.86, -35.8]],
    [[5.8, 5.56, -59.5], [-4.8, 6.72, -67.8]],
    [[-1.8, 21.85, -24.6], [-12.4, 25.05, -31.9]],
  ].forEach(([a, b]) => {
    const dx = b[0] - a[0]; const dy = b[1] - a[1]; const dz = b[2] - a[2];
    const len = Math.hypot(dx, dy, dz);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.18, len), stripMat);
    m.position.set((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5 + 0.05, (a[2] + b[2]) * 0.5);
    const dir = new THREE.Vector3(dx, dy, dz).normalize();
    const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
    const trueNormal = new THREE.Vector3().crossVectors(right, dir).normalize();
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, dir, trueNormal));
    group.add(m);
  });
  return group;
}
