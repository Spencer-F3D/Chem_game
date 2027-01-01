import * as THREE from 'three';

// Key battle / rest arena zones derived from world.glb (stage-map v016).
// When the player stands inside one of these arenas, the view opens up crisp and clear.
// When the player leaves into any connecting corridor / stair / bridge, dense immersive
// mist smoothly rolls in so ONLY the corridor ground immediately around the player is visible.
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

// Soft concentric-ring plazas etched directly into the natural stone floor inside arenas.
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

// Monumental exterior broken ruin columns rooted deep into the sea of clouds (ZERO floating).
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

export function isPointInArena(x, y, z) {
  for (const a of ARENA_ZONES) {
    if (y < a.y - 1.5 || y > a.y + 6.5) continue;
    const dx = x - a.x;
    const dz = z - a.z;
    if (dx * dx + dz * dz <= (a.r * 0.88) * (a.r * 0.88)) return true;
  }
  return false;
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

// Tileable 2D value noise & fBm for organic natural stone grain / cracks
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

// Convert a scalar height map [0..1] into a crisp RGB tangent-space normal map canvas
function buildNormalCanvas(height, size, strength = 2.6) {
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
      let dx = (hL - hR) * strength;
      let dy = (hD - hU) * strength;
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
// (albedo + tangent-space normalMap + roughnessMap) with running-bond stone masonry
// so slabs read as authentic carved rock rather than plastic test grids.
export function createStoneTextures() {
  const buildMasonry = ({
    size = 512,
    rows = 4,
    cols = 2,
    baseRGB = [208, 214, 212],
    altDelta = 18,
    mortarRGB = [122, 134, 140],
    roughBase = 0.82,
    normalStrength = 3.2,
    seed = 1001,
    stagger = true,
    veinStrength = 14,
  }) => {
    const rng = mulberry32(seed);
    const n1 = makeTileableNoise(size, 6, seed + 1);
    const n2 = makeTileableNoise(size, 14, seed + 2);
    const n3 = makeTileableNoise(size, 32, seed + 3);
    const n4 = makeTileableNoise(size, 64, seed + 4);

    // Pre-generate per-block hue/value shifts for realistic quarried stone variation
    const blockTint = [];
    for (let r = 0; r < rows; r++) {
      const rowArr = [];
      for (let c = 0; c < cols; c++) {
        rowArr.push({
          v: (rng() - 0.5) * 2 * altDelta,
          w: (rng() - 0.5) * 10, // warm/cool mineral tint
          rOff: (rng() - 0.5) * 0.14,
          crackPhase: rng() * Math.PI * 2,
        });
      }
      blockTint.push(rowArr);
    }

    const colCanvas = document.createElement('canvas');
    colCanvas.width = size;
    colCanvas.height = size;
    const cctx = colCanvas.getContext('2d');
    const colImg = cctx.createImageData(size, size);

    const rCanvas = document.createElement('canvas');
    rCanvas.width = size;
    rCanvas.height = size;
    const rctx = rCanvas.getContext('2d');
    const rImg = rctx.createImageData(size, size);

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
        const warp = (fbm - 0.5) * 3.8; // natural chipped edges along mortar joints

        const sx = (x + shiftX + size) % size;
        const cIdx = Math.floor(sx / colW) % cols;
        const lx = sx - cIdx * colW;
        const bt = blockTint[rIdx][cIdx];

        const dY = Math.min(ly, rowH - ly) + warp * 0.65;
        const dX = Math.min(lx, colW - lx) + warp * 0.65;
        const dEdge = Math.min(dX, dY);

        // Soft recessed mortar groove + chipped stone bevel
        const jointMask = Math.max(0, Math.min(1, (jointPx - dEdge) / (jointPx * 0.85)));
        const bevel = Math.max(0, Math.min(1, (dEdge - jointPx * 0.5) / bevelPx));

        // Layered sedimentary veins + subtle micro-pitting (travertine pores)
        const veinWave = Math.sin((y / size) * Math.PI * 10 + fbm * 5.2 + bt.crackPhase) * 0.5 + 0.5;
        const vein = (Math.pow(veinWave, 3.0) - 0.35) * veinStrength;
        const pit = n4[i] < 0.16 && n3[i] < 0.45 ? -18 * (0.16 - n4[i]) / 0.16 : 0;
        const micro = (fbm - 0.5) * 34 + vein + pit;

        // Edge weathering darkens joints & crevices subtly
        const ao = 0.72 + 0.28 * bevel;

        let rr = (baseRGB[0] + bt.v + bt.w + micro) * ao;
        let gg = (baseRGB[1] + bt.v + bt.w * 0.45 + micro * 0.96) * ao;
        let bb = (baseRGB[2] + bt.v - bt.w * 0.35 + micro * 0.92) * ao;

        // Blend mortar sediment inside seams
        rr = rr * (1 - jointMask) + (mortarRGB[0] + (n3[i] - 0.5) * 18) * jointMask;
        gg = gg * (1 - jointMask) + (mortarRGB[1] + (n3[i] - 0.5) * 18) * jointMask;
        bb = bb * (1 - jointMask) + (mortarRGB[2] + (n3[i] - 0.5) * 18) * jointMask;

        const p4 = i * 4;
        colImg.data[p4] = Math.max(0, Math.min(255, Math.round(rr)));
        colImg.data[p4 + 1] = Math.max(0, Math.min(255, Math.round(gg)));
        colImg.data[p4 + 2] = Math.max(0, Math.min(255, Math.round(bb)));
        colImg.data[p4 + 3] = 255;

        // Height field for true sunlit normal relief
        const hVal = (1 - jointMask * 0.82) * (0.28 + 0.72 * bevel) * (0.55 + 0.45 * fbm) + pit * 0.008;
        height[i] = Math.max(0, Math.min(1, hVal));

        // Roughness: stone faces vary slightly, mortar seams stay matte
        const rough = Math.max(0.45, Math.min(0.98, roughBase + bt.rOff + (0.5 - fbm) * 0.14 + jointMask * 0.18));
        const rByte = Math.round(rough * 255);
        rImg.data[p4] = rByte;
        rImg.data[p4 + 1] = rByte;
        rImg.data[p4 + 2] = rByte;
        rImg.data[p4 + 3] = 255;
      }
    }

    cctx.putImageData(colImg, 0, 0);
    rctx.putImageData(rImg, 0, 0);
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
    };
  };

  // 1. Floor: authentic running-bond pale travertine / cyan-ivory limestone slabs
  const floor = buildMasonry({
    size: 512,
    rows: 4,
    cols: 2,
    baseRGB: [204, 210, 208],
    altDelta: 15,
    mortarRGB: [120, 130, 134],
    roughBase: 0.84,
    normalStrength: 3.4,
    seed: 88421,
    stagger: true,
    veinStrength: 13,
  });

  // 2. Curb / Trim: chiseled blue-grey basalt / dark granite border stone
  const trim = buildMasonry({
    size: 256,
    rows: 2,
    cols: 2,
    baseRGB: [72, 84, 96],
    altDelta: 12,
    mortarRGB: [40, 48, 56],
    roughBase: 0.80,
    normalStrength: 3.8,
    seed: 44107,
    stagger: true,
    veinStrength: 10,
  });

  // 3. Slab Sides & Ruin Pillars: layered weathered ashlar cliff stone
  const cliff = buildMasonry({
    size: 512,
    rows: 6,
    cols: 3,
    baseRGB: [130, 142, 150],
    altDelta: 18,
    mortarRGB: [74, 84, 92],
    roughBase: 0.88,
    normalStrength: 4.0,
    seed: 71309,
    stagger: true,
    veinStrength: 16,
  });

  // 4. JumpPad: carved warm sandstone stepping stones with subtle gold-inlaid ring
  const jump = buildMasonry({
    size: 256,
    rows: 1,
    cols: 1,
    baseRGB: [216, 204, 180],
    altDelta: 8,
    mortarRGB: [138, 120, 88],
    roughBase: 0.78,
    normalStrength: 3.2,
    seed: 55213,
    stagger: false,
    veinStrength: 15,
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

  // 5. Ruin checkpoint carved stone seal (weathered stone base + concentric gold & cyan inlay)
  const cpCanvas = document.createElement('canvas');
  cpCanvas.width = 512;
  cpCanvas.height = 512;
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
    uFogLowColor: { value: new THREE.Color(0xc2dfe9) },   // crisp morning sea-of-clouds cyan-white
    uFogMidColor: { value: new THREE.Color(0xdcebf0) },   // airy misty cyan-ivory
    uFogHighColor: { value: new THREE.Color(0xf6d5a0) },  // warm golden dusk haze near Boss Sanctum
    uFogNear: { value: 18.0 },
    uFogFar: { value: 105.0 },
    uFogDensity: { value: 0.78 },
    uPlayerPos: { value: new THREE.Vector3(-66, 2, 10) },
    uInCorridor: { value: 0.0 }, // smoothly lerped: 0 in arenas (clear vistas), 1 in corridors (total shroud!)
    uArenas: { value: ARENA_ZONES.map((a) => new THREE.Vector4(a.x, a.y, a.z, a.r)) },
    uPlazaRings: { value: PLAZA_RING_ZONES.map((p) => new THREE.Vector4(p.x, p.y, p.z, p.r)) },
  };
}

// Create sky dome shader: luminous morning cyan-blue zenith transitioning into a
// mysterious warm golden dusk glow near the horizon and sea-of-clouds below.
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
      uInCorridor: uniforms.uInCorridor,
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
      uniform float uInCorridor;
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
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          v += amp * noise2(p);
          p *= 2.02;
          amp *= 0.5;
        }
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
        float warmStrength = horizonBand * (0.34 + 0.62 * pow(sunAz, 1.8));
        col = mix(col, uHorizonWarm, clamp(warmStrength, 0.0, 0.88));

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

        // Inside misty corridors, blend the horizon sky cleanly into solid ambient mist
        vec3 corrMist = mix(uFogLowColor, uFogHighColor, smoothstep(-4.0, 24.0, uPlayerPos.y) * 0.65);
        col = mix(col, corrMist, uInCorridor * (1.0 - smoothstep(0.18, 0.75, h) * 0.45));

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

// Soft opaque-edge mist veil that follows the player ONLY when inside a corridor,
// guaranteeing other platforms, floating bridges, sprites & distant silhouettes disappear 100%.
export function createCorridorMistVeil(uniforms) {
  const geo = new THREE.SphereGeometry(17.5, 28, 18);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    fog: false,
    uniforms: {
      uTime: uniforms.uTime,
      uInCorridor: uniforms.uInCorridor,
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
      uniform float uInCorridor;
      uniform vec3 uPlayerPos;
      uniform vec3 uFogLowColor;
      uniform vec3 uFogMidColor;
      uniform vec3 uFogHighColor;
      varying vec3 vLocalDir;
      void main() {
        if (uInCorridor < 0.01) discard;
        float hLow = smoothstep(-10.0, 8.0, uPlayerPos.y);
        float hHigh = smoothstep(9.0, 26.0, uPlayerPos.y);
        vec3 base = mix(uFogLowColor, uFogMidColor, hLow);
        base = mix(base, uFogHighColor, hHigh * 0.72);
        float w = 0.025 * sin(vLocalDir.x * 5.0 + uTime * 0.35) * cos(vLocalDir.z * 5.0 - uTime * 0.28);
        base += vec3(w);
        gl_FragColor = vec4(base, clamp(uInCorridor, 0.0, 1.0));
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Corridor_Mist_Veil';
  mesh.frustumCulled = false;
  mesh.renderOrder = 50;
  return mesh;
}

// Create sweeping sea-of-clouds layers underneath and around the floating 8-loop islands.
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
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise2(p);
            p *= 2.04;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 uv = vWorldPos.xz * uScale + vec2(uTime * 0.011 * uSpeed, uTime * 0.006 * uSpeed);
          float n1 = fbm(uv);
          float n2 = fbm(uv * 1.65 - vec2(uTime * 0.008 * uSpeed, 0.0));
          float billow = smoothstep(0.28, 0.78, n1 * 0.65 + n2 * 0.35);

          float dist = length(vWorldPos.xz);
          float edgeFade = 1.0 - smoothstep(140.0, 290.0, dist);

          float sunSide = clamp(dot(normalize(vWorldPos.xz + vec2(1e-4)), normalize(uSunDir.xz)) * 0.5 + 0.5, 0.0, 1.0);
          vec3 coolCol = vec3(0.75, 0.87, 0.92);
          vec3 brightCol = vec3(0.93, 0.97, 0.99);
          vec3 warmRim = vec3(0.98, 0.85, 0.65);

          vec3 col = mix(coolCol, brightCol, billow);
          col = mix(col, warmRim, smoothstep(0.45, 0.95, billow) * (0.28 + 0.52 * sunSide) * uWarmTint);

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
  const bankMat = new THREE.SpriteMaterial({
    map: bankTex,
    color: 0xe6f3f7,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    fog: false,
  });
  const warmBankMat = new THREE.SpriteMaterial({
    map: bankTex,
    color: 0xf7e7ce,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    fog: false,
  });
  const rng = mulberry32(202701);
  for (let i = 0; i < 34; i++) {
    const ang = (i / 34) * Math.PI * 2 + (rng() - 0.5) * 0.14;
    const rad = 98 + rng() * 68;
    const isSunSide = Math.cos(ang - Math.atan2(0.65, -0.62)) > 0.1;
    const sprite = new THREE.Sprite(isSunSide ? warmBankMat : bankMat);
    const sx = 58 + rng() * 52;
    const sy = 16 + rng() * 14;
    sprite.scale.set(sx, sy, 1);
    sprite.position.set(
      -10 + Math.cos(ang) * rad,
      -9.5 + rng() * 10.5,
      2 + Math.sin(ang) * rad,
    );
    group.add(sprite);
  }

  return group;
}

function makeSoftCloudTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 128);
  const blobs = [
    [128, 68, 92, 46, 0.38],
    [82, 74, 62, 36, 0.34],
    [176, 72, 66, 38, 0.34],
    [126, 48, 56, 30, 0.30],
    [54, 82, 40, 24, 0.22],
    [206, 80, 42, 24, 0.22],
  ];
  for (const [bx, by, rx, ry, a] of blobs) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(0.55, `rgba(235,247,252,${a * 0.55})`);
    g.addColorStop(1, 'rgba(220,240,248,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowSpriteTexture(innerColor = 'rgba(255,244,210,1)', outerColor = 'rgba(255,220,140,0)') {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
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

// Inject:
// 1. World-space seamless UV sampling on floors & vertical cliff stones (ZERO seam breaks across polygons!)
// 2. Zoned height-graded atmosphere fog (clear inside arenas; misty beyond curbs)
// 3. Aggressive Corridor Immersion Fog (when uInCorridor -> 1, ANY platform/pillar/bridge outside the
//    player's immediate corridor floor band or height slice disappears 100% into solid mist!)
export function applyZonedAtmosphereFog(material, uniforms, {
  isFloor = false,
  worldPlanarStone = false,
  stoneRepeat = 0.22,
  fogScale = 1.0,
  useNormals = !material.isMeshBasicMaterial,
} = {}) {
  material.fog = false;
  const needNormals = Boolean((isFloor || worldPlanarStone) && useNormals);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uFogLowColor = uniforms.uFogLowColor;
    shader.uniforms.uFogMidColor = uniforms.uFogMidColor;
    shader.uniforms.uFogHighColor = uniforms.uFogHighColor;
    shader.uniforms.uFogNear = uniforms.uFogNear;
    shader.uniforms.uFogFar = uniforms.uFogFar;
    shader.uniforms.uFogDensity = uniforms.uFogDensity;
    shader.uniforms.uPlayerPos = uniforms.uPlayerPos;
    shader.uniforms.uInCorridor = uniforms.uInCorridor;
    shader.uniforms.uFogScale = { value: fogScale };
    shader.uniforms.uStoneRepeat = { value: stoneRepeat };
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

    // Override albedo + roughnessMap lookup with continuous WORLD-SPACE coordinates so masonry
    // flows seamlessly across adjacent triangles, slopes, ramps & platforms (ZERO UV seams!).
    const mapBlock = worldPlanarStone && needNormals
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
      `
      : `#include <map_fragment>`;

    const roughBlock = worldPlanarStone && needNormals
      ? /* glsl */ `
        float roughnessFactor = roughness;
        #ifdef USE_ROUGHNESSMAP
          vec4 texelRoughness = texture2D( roughnessMap, wpUv );
          roughnessFactor *= texelRoughness.g;
        #endif
      `
      : `#include <roughnessmap_fragment>`;

    // Screen-space derivative bump directly from world-space stone albedo luminance
    // so oblique warm sunlight carves real tactile relief into every stone slab & seam!
    const stoneBumpBlock = worldPlanarStone && needNormals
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
            normal = normalize(normal - surfGrad * (0.21 / det));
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
              }
            }
          }
          // Subtle warm-gold inlaid rings & faint cyan mineral glints etched into real limestone
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.67, 0.36), clamp(ringLine * 0.58 + radialLine * 0.28, 0.0, 0.64) * bestMask);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.88, 0.96), speck * bestMask * 0.42);
        }
      `
      : '';

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uTime;
        uniform vec3 uFogLowColor;
        uniform vec3 uFogMidColor;
        uniform vec3 uFogHighColor;
        uniform float uFogNear;
        uniform float uFogFar;
        uniform float uFogDensity;
        uniform vec3 uPlayerPos;
        uniform float uInCorridor;
        uniform float uFogScale;
        uniform float uStoneRepeat;
        uniform vec4 uArenas[11];
        uniform vec4 uPlazaRings[8];
        varying vec3 vEnvWorldPos;
        ${needNormals ? 'varying vec3 vEnvWorldNormal;' : ''}
        `,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        ${mapBlock}
        ${floorExtra}
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        roughBlock,
      )
      .replace(
        '#include <normal_fragment_maps>',
        stoneBumpBlock,
      )
      .replace(
        '#include <fog_fragment>',
        /* glsl */ `
        // Height-graded color: cool cyan sea-of-clouds low, warm golden dusk light high
        float hLow = smoothstep(-11.0, 7.0, vEnvWorldPos.y);
        float hHigh = smoothstep(9.0, 26.0, vEnvWorldPos.y);
        vec3 envFogCol = mix(uFogLowColor, uFogMidColor, hLow);
        envFogCol = mix(envFogCol, uFogHighColor, hHigh * 0.82);

        // Mode A: Arena / Title Panorama (crystal-clear combat platforms, misty cliff bottoms)
        float camDist = length(vEnvWorldPos - cameraPosition);
        float distFog = smoothstep(uFogNear, uFogFar, camDist);
        float cliffFog = smoothstep(-2.2, -13.5, vEnvWorldPos.y) * 0.72;
        float arenaClear = 0.0;
        for (int i = 0; i < 11; i++) {
          vec4 a = uArenas[i];
          float dy = abs(vEnvWorldPos.y - a.y);
          if (vEnvWorldPos.y >= a.y - 0.85 && dy < 7.5) {
            float d = length(vEnvWorldPos.xz - a.xz);
            float inside = 1.0 - smoothstep(a.w * 0.84, a.w * 1.18, d);
            arenaClear = max(arenaClear, inside);
          }
        }
        float nearClear = 1.0 - smoothstep(6.0, 19.0, camDist);
        float openFog = clamp((distFog * 0.68 * uFogDensity + cliffFog) * uFogScale, 0.0, 0.88);
        openFog *= (1.0 - arenaClear);
        openFog *= (1.0 - nearClear * 0.85);

        // Mode B: Immersive Corridor Shroud (uInCorridor -> 1)
        // Completely hides ALL other platforms, overhead bridges & far islands so ONLY
        // the corridor floor immediately around the player remains visible!
        float pDistXZ = length(vEnvWorldPos.xz - uPlayerPos.xz);
        float pDy = vEnvWorldPos.y - uPlayerPos.y;
        float corrRadFog = smoothstep(6.8, 14.5, pDistXZ);
        float corrAboveFog = smoothstep(2.2, 4.2, pDy);
        float corrBelowFog = smoothstep(-1.4, -3.2, pDy);
        float corrFog = clamp(max(corrRadFog, max(corrAboveFog, corrBelowFog)), 0.0, 1.0);
        // Use player's layer fog color so shroud seamlessly matches Corridor_Mist_Veil
        vec3 corrFogCol = mix(uFogLowColor, uFogMidColor, smoothstep(-10.0, 8.0, uPlayerPos.y));
        corrFogCol = mix(corrFogCol, uFogHighColor, smoothstep(9.0, 26.0, uPlayerPos.y) * 0.72);

        float finalFog = mix(openFog, corrFog, uInCorridor);
        vec3 finalFogCol = mix(envFogCol, corrFogCol, uInCorridor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, finalFogCol, finalFog);
        `,
      );
  };
  material.customProgramCacheKey = () =>
    `bq_stone_fog_${isFloor ? 1 : 0}_${worldPlanarStone ? 1 : 0}_${needNormals ? 1 : 0}_${fogScale.toFixed(2)}_${stoneRepeat.toFixed(2)}`;
  material.needsUpdate = true;
}

// Extract oriented bounding boxes (OBB) from connected solid components of Visual_Solid_Pillar
// so ruin stone caps & warm-gold bands align flush with rotated rectangular obstacles.
export function extractPillarComponents(pillarMesh) {
  const geo = pillarMesh?.geometry;
  const pos = geo?.attributes?.position;
  if (!pos) return [];
  const idx = geo.index;
  const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
  const va = new THREE.Vector3();
  const vb = new THREE.Vector3();
  const vc = new THREE.Vector3();
  const parent = new Map();
  const find = (a) => {
    while (parent.get(a) !== a) {
      parent.set(a, parent.get(parent.get(a)));
      a = parent.get(a);
    }
    return a;
  };
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };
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
    union(ks[0], ks[1]);
    union(ks[1], ks[2]);
    tris.push({ pts, rootKey: ks[0] });
  }

  const comps = new Map();
  for (const t of tris) {
    const r = find(t.rootKey);
    if (!comps.has(r)) {
      comps.set(r, { pts: [], minY: Infinity, maxY: -Infinity });
    }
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
        const ux = dx / len;
        const uz = dz / len;
        const vx = -uz;
        const vz = ux;
        let minU = Infinity; let maxU = -Infinity;
        let minV = Infinity; let maxV = -Infinity;
        for (const [px, pz] of topPts) {
          const pu = px * ux + pz * uz;
          const pv = px * vx + pz * vz;
          if (pu < minU) minU = pu;
          if (pu > maxU) maxU = pu;
          if (pv < minV) minV = pv;
          if (pv > maxV) maxV = pv;
        }
        const area = (maxU - minU) * (maxV - minV);
        if (area < bestArea) {
          bestArea = area;
          const mu = (minU + maxU) * 0.5;
          const mv = (minV + maxV) * 0.5;
          best = {
            yaw: -Math.atan2(uz, ux),
            cx: mu * ux + mv * vx,
            cz: mu * uz + mv * vz,
            w: maxU - minU,
            d: maxV - minV,
          };
        }
      }
    }

    return {
      cx: best.cx,
      cy: (c.minY + c.maxY) * 0.5,
      cz: best.cz,
      w: best.w,
      h: c.maxY - c.minY,
      d: best.d,
      yaw: best.yaw,
      minY: c.minY,
      maxY: c.maxY,
    };
  });
}

// Extract exact curb midpoints along misty corridors from Visual_Solid_Trim
// so warm-gold guide beacons ALWAYS sit flush on real stone curb tops.
function extractCorridorCurbBeacons(trimMesh) {
  if (!trimMesh?.geometry?.attributes?.position) return [];
  const pos = trimMesh.geometry.attributes.position;
  const idx = trimMesh.geometry.index;
  const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
  const va = new THREE.Vector3();
  const vb = new THREE.Vector3();
  const vc = new THREE.Vector3();
  const parent = new Map();
  const find = (a) => {
    while (parent.get(a) !== a) {
      parent.set(a, parent.get(parent.get(a)));
      a = parent.get(a);
    }
    return a;
  };
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };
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
    union(ks[0], ks[1]);
    union(ks[1], ks[2]);
    tris.push({ pts, root: ks[0] });
  }

  const comps = new Map();
  for (const t of tris) {
    const r = find(t.root);
    if (!comps.has(r)) comps.set(r, []);
    comps.get(r).push(...t.pts);
  }

  const beacons = [];
  for (const pts of comps.values()) {
    let minY = Infinity; let maxY = -Infinity;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const h = maxY - minY;
    if (h < 0.08 || h > 0.55) continue;
    let sx = 0; let sz = 0;
    for (const p of pts) { sx += p[0]; sz += p[2]; }
    const cx = sx / pts.length;
    const cz = sz / pts.length;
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

// Build weathered ruin caps (OBB-aligned), warm-gold inlay bands, sea-of-clouds-rooted
// perimeter ruin pillars, curb-mounted guide beacon stones, crystal clusters, checkpoint halos & soft motes.
export function buildEnvironmentProps(checkpoints, pillarMesh, trimMesh, stoneTex, uniforms, { isMobilePerf = false } = {}) {
  const root = new THREE.Group();
  root.name = 'Environment_Props';
  const animatedRings = [];
  const animatedBeacons = [];

  const stoneTrimMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: stoneTex.trim.map,
    normalMap: stoneTex.trim.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: stoneTex.trim.roughnessMap,
    roughness: 0.84,
    metalness: 0.08,
  });
  applyZonedAtmosphereFog(stoneTrimMat, uniforms, { worldPlanarStone: true, stoneRepeat: 0.36, fogScale: 0.88 });

  const capStoneMat = new THREE.MeshStandardMaterial({
    color: 0xe6eae8,
    map: stoneTex.cliff.map,
    normalMap: stoneTex.cliff.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughnessMap: stoneTex.cliff.roughnessMap,
    roughness: 0.86,
    metalness: 0.06,
  });
  applyZonedAtmosphereFog(capStoneMat, uniforms, { worldPlanarStone: true, stoneRepeat: 0.24, fogScale: 0.85 });

  const goldInlayMat = new THREE.MeshStandardMaterial({
    color: 0xe6b55d,
    emissive: 0xd9942a,
    emissiveIntensity: 0.55,
    roughness: 0.34,
    metalness: 0.55,
  });
  applyZonedAtmosphereFog(goldInlayMat, uniforms, { fogScale: 0.7 });

  const goldGlowMat = new THREE.MeshBasicMaterial({
    color: 0xffe5a8,
    transparent: true,
    opacity: 0.95,
  });
  applyZonedAtmosphereFog(goldGlowMat, uniforms, { useNormals: false, fogScale: 0.55 });

  const cyanCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.62,
    roughness: 0.18,
    metalness: 0.1,
  });
  applyZonedAtmosphereFog(cyanCrystalMat, uniforms, { fogScale: 0.75 });

  const goldCrystalMat = new THREE.MeshStandardMaterial({
    color: 0xfcd34d,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.6,
    roughness: 0.2,
    metalness: 0.15,
  });
  applyZonedAtmosphereFog(goldCrystalMat, uniforms, { fogScale: 0.75 });

  // 1. Dress existing obstacle blocks & Boss Sanctum pillars with flush OBB-aligned stone trim
  if (pillarMesh) {
    const comps = extractPillarComponents(pillarMesh);
    const obstacles = comps.filter((c) => c.minY > -6.5 && c.h <= 5.5);

    if (obstacles.length > 0) {
      const capGeo = new THREE.BoxGeometry(1, 1, 1);
      const bandGeo = new THREE.BoxGeometry(1, 1, 1);
      const capInst = new THREE.InstancedMesh(capGeo, capStoneMat, obstacles.length * 2);
      const bandInst = new THREE.InstancedMesh(bandGeo, goldInlayMat, obstacles.length);
      const dummy = new THREE.Object3D();

      obstacles.forEach((o, i) => {
        const isTall = o.h > 3.2;
        dummy.position.set(o.cx, o.minY + 0.11, o.cz);
        dummy.rotation.set(0, o.yaw, 0);
        dummy.scale.set(o.w + 0.14, 0.22, o.d + 0.14);
        dummy.updateMatrix();
        capInst.setMatrixAt(i * 2, dummy.matrix);

        dummy.position.set(o.cx, o.maxY + (isTall ? 0.11 : 0.08), o.cz);
        dummy.scale.set(o.w + 0.12, isTall ? 0.22 : 0.16, o.d + 0.12);
        dummy.updateMatrix();
        capInst.setMatrixAt(i * 2 + 1, dummy.matrix);

        dummy.position.set(o.cx, o.minY + (isTall ? o.h * 0.72 : o.h * 0.62), o.cz);
        dummy.scale.set(o.w + 0.06, isTall ? 0.11 : 0.08, o.d + 0.06);
        dummy.updateMatrix();
        bandInst.setMatrixAt(i, dummy.matrix);
      });

      capInst.instanceMatrix.needsUpdate = true;
      bandInst.instanceMatrix.needsUpdate = true;
      capInst.castShadow = true;
      capInst.receiveShadow = true;
      root.add(capInst, bandInst);

      const rng = mulberry32(4411);
      const shardGeo = new THREE.OctahedronGeometry(0.22, 0);
      obstacles.forEach((o) => {
        if (o.h > 3.2 || rng() < 0.4) return;
        const localX = (rng() > 0.5 ? 1 : -1) * (o.w * 0.34);
        const localZ = (rng() > 0.5 ? 1 : -1) * (o.d * 0.34);
        const cosY = Math.cos(o.yaw);
        const sinY = Math.sin(o.yaw);
        const wx = o.cx + localX * cosY + localZ * sinY;
        const wz = o.cz - localX * sinY + localZ * cosY;
        const shard = new THREE.Mesh(shardGeo, cyanCrystalMat);
        shard.position.set(wx, o.maxY + 0.26, wz);
        shard.scale.set(0.7, 1.25, 0.7);
        shard.rotation.set(0.18, rng() * Math.PI, -0.14);
        root.add(shard);
      });
    }
  }

  // 2. Curb-mounted warm-gold guide beacon stones along foggy corridors
  const guideBeacons = extractCorridorCurbBeacons(trimMesh);
  if (guideBeacons.length > 0) {
    const postGeo = new THREE.CylinderGeometry(0.16, 0.24, 0.78, 6);
    const orbGeo = new THREE.OctahedronGeometry(0.18, 0);
    const postInst = new THREE.InstancedMesh(postGeo, stoneTrimMat, guideBeacons.length);
    const orbInst = new THREE.InstancedMesh(orbGeo, goldGlowMat, guideBeacons.length);
    const glowTex = makeGlowSpriteTexture('rgba(255,232,166,1)', 'rgba(255,205,110,0)');
    const haloMat = new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dummy = new THREE.Object3D();

    guideBeacons.forEach((b, i) => {
      const s = b.scale ?? 0.9;
      dummy.position.set(b.x, b.y + 0.36 * s, b.z);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(b.x, b.y + 0.94 * s, b.z);
      dummy.scale.set(s, s * 1.28, s);
      dummy.updateMatrix();
      orbInst.setMatrixAt(i, dummy.matrix);
      animatedBeacons.push({ index: i, x: b.x, y: b.y + 0.94 * s, z: b.z, s, phase: i * 0.53 });

      const sp = new THREE.Sprite(haloMat);
      sp.scale.set(1.4, 1.4, 1);
      sp.position.set(b.x, b.y + 0.94 * s, b.z);
      root.add(sp);
    });
    postInst.instanceMatrix.needsUpdate = true;
    orbInst.instanceMatrix.needsUpdate = true;
    postInst.castShadow = true;
    root.add(postInst, orbInst);
    root.userData.orbInst = orbInst;
  }

  // 3. Monumental exterior broken ruin columns rooted deep into the sea of clouds
  if (PERIMETER_RUINS.length > 0) {
    const cloudBaseY = -20.5;
    const colGeo = new THREE.CylinderGeometry(0.92, 1.06, 1.0, 8);
    const capGeo = new THREE.CylinderGeometry(1.14, 1.02, 0.36, 8);
    const colInst = new THREE.InstancedMesh(colGeo, capStoneMat, PERIMETER_RUINS.length);
    const capInst = new THREE.InstancedMesh(capGeo, stoneTrimMat, PERIMETER_RUINS.length);
    const bandInst = new THREE.InstancedMesh(new THREE.TorusGeometry(0.98, 0.08, 6, 12), goldInlayMat, PERIMETER_RUINS.length);
    const dummy = new THREE.Object3D();

    PERIMETER_RUINS.forEach((ru, i) => {
      const topY = ru.y + ru.h;
      const totalH = topY - cloudBaseY;
      dummy.position.set(ru.x, cloudBaseY + totalH * 0.5, ru.z);
      dummy.rotation.set(0, i * 0.45, 0);
      dummy.scale.set(ru.r, totalH, ru.r);
      dummy.updateMatrix();
      colInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(ru.x, topY - 0.16, ru.z);
      dummy.scale.set(ru.r, 1.0, ru.r);
      dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(ru.x, topY - 1.35, ru.z);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.scale.set(ru.r, ru.r, 1.0);
      dummy.updateMatrix();
      bandInst.setMatrixAt(i, dummy.matrix);
    });
    colInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    bandInst.instanceMatrix.needsUpdate = true;
    colInst.castShadow = true;
    colInst.receiveShadow = true;
    root.add(colInst, capInst, bandInst);
  }

  // 4. Small glowing crystal clusters at arena outer corners
  const crystalGeo = new THREE.ConeGeometry(0.24, 1.15, 5);
  CRYSTAL_CLUSTERS.forEach((cl) => {
    const g = new THREE.Group();
    g.position.set(cl.x, cl.y, cl.z);
    g.scale.setScalar(cl.scale);
    const mat = cl.color === 0xfbbf24 ? goldCrystalMat : cyanCrystalMat;
    const specs = [
      [0, 0.48, 0, 1.0, 0.08, 0.05],
      [0.24, 0.3, 0.14, 0.65, -0.25, 0.35],
      [-0.22, 0.25, -0.1, 0.52, 0.32, -0.3],
    ];
    specs.forEach(([px, py, pz, s, rx, rz]) => {
      const m = new THREE.Mesh(crystalGeo, mat);
      m.position.set(px, py, pz);
      m.scale.setScalar(s);
      m.rotation.set(rx, px * 3, rz);
      g.add(m);
    });
    root.add(g);
  });

  // 5. Elevated ruin checkpoint pedestals with soft breathing cyan-white / warm-gold halos
  checkpoints.forEach((cp, i) => {
    const g = new THREE.Group();
    g.position.set(cp.x, cp.y + 0.04, cp.z);

    const hexRing = new THREE.Mesh(
      new THREE.RingGeometry(2.35, 2.66, 6),
      new THREE.MeshBasicMaterial({
        color: 0xf4c76b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    hexRing.rotation.x = -Math.PI / 2;
    g.add(hexRing);

    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x99ecfa,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    const aura = new THREE.Mesh(new THREE.RingGeometry(1.42, 2.15, 24), auraMat);
    aura.rotation.x = -Math.PI / 2;
    aura.position.y = 0.02;
    g.add(aura);

    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xffe4a8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.038, 6, 32), haloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.3;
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
    const x = -96 + rng() * 172;
    const y = -8 + rng() * 38;
    const z = -76 + rng() * 154;
    motePos[i * 3] = x;
    motePos[i * 3 + 1] = y;
    motePos[i * 3 + 2] = z;
    const mixAmt = THREE.MathUtils.clamp((y + 6) / 30, 0, 1);
    const col = coolC.clone().lerp(warmC, mixAmt * 0.85 + rng() * 0.15);
    moteCol[i * 3] = col.r;
    moteCol[i * 3 + 1] = col.g;
    moteCol[i * 3 + 2] = col.b;
    moteSeeds[i] = rng() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute('color', new THREE.BufferAttribute(moteCol, 3));
  const moteTex = makeGlowSpriteTexture('rgba(255,252,240,1)', 'rgba(255,244,214,0)');
  const moteMat = new THREE.PointsMaterial({
    size: isMobilePerf ? 0.92 : 0.78,
    map: moteTex,
    alphaTest: 0.01,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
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
      const seed = moteSeeds[i];
      attr.array[i * 3 + 1] = baseY[i] + Math.sin(time * 0.55 + seed) * 0.85;
    }
    attr.needsUpdate = true;
  };

  return { group: root, update };
}

// Slim warm-gold ground guide ribbon segments running along primary foggy stairways/ramps
export function createFloorGuideStrips(uniforms) {
  const group = new THREE.Group();
  group.name = 'Corridor_Guide_Strips';

  const stripMat = new THREE.MeshBasicMaterial({
    color: 0xfad689,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  applyZonedAtmosphereFog(stripMat, uniforms, { isFloor: false, useNormals: false, fogScale: 0.22 });

  const segments = [
    [[-54.5, 1.54, 12.1], [-47.8, -0.34, 13.4]],
    [[4.6, -4.92, 28.0], [15.5, -2.55, 33.8]],
    [[47.8, 1.56, -1.2], [53.2, 3.36, -19.5]],
    [[51.2, 3.48, -24.8], [39.8, 4.86, -35.8]],
    [[5.8, 5.56, -59.5], [-4.8, 6.72, -67.8]],
    [[-1.8, 21.85, -24.6], [-12.4, 25.05, -31.9]],
  ];

  segments.forEach(([a, b]) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dz = b[2] - a[2];
    const len = Math.hypot(dx, dy, dz);
    const geo = new THREE.PlaneGeometry(0.18, len);
    const m = new THREE.Mesh(geo, stripMat);
    m.position.set((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5 + 0.05, (a[2] + b[2]) * 0.5);
    const dir = new THREE.Vector3(dx, dy, dz).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(dir, up).normalize();
    const trueNormal = new THREE.Vector3().crossVectors(right, dir).normalize();
    const basis = new THREE.Matrix4().makeBasis(right, dir, trueNormal);
    m.quaternion.setFromRotationMatrix(basis);
    group.add(m);
  });

  return group;
}
