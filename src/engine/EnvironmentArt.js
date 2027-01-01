import * as THREE from 'three';

// Key battle / rest arena zones derived from world.glb (stage-map v016).
// Inside each zone radius, atmosphere fog drops to 0 so combat stays crystal clear,
// while corridor ramps, stairs, cliff edges and far gaps carry delicate cyan-white mist.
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

// Soft concentric-ring plazas are drawn directly in world-space shader on these arenas.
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

// Exterior broken ruin columns placed outside arena curbs & corners for strong silhouettes
// (shafts extend down into the sea of clouds so nothing floats).
export const PERIMETER_RUINS = [
  { x: -78.2, y: 0.6, z: 3.5, h: 4.8, r: 0.95, tiltX: 0.04, tiltZ: -0.05 },
  { x: -75.0, y: 0.8, z: 18.8, h: 3.4, r: 0.82, tiltX: -0.03, tiltZ: 0.06 },
  { x: -24.8, y: -6.2, z: 3.8, h: 5.4, r: 1.05, tiltX: 0.02, tiltZ: 0.03 },
  { x: -23.5, y: -6.2, z: 31.8, h: 3.8, r: 0.92, tiltX: -0.04, tiltZ: -0.02 },
  { x: 8.5, y: -5.8, z: 4.2, h: 4.1, r: 0.88, tiltX: 0.03, tiltZ: 0.02 },
  { x: 49.0, y: 0.2, z: 18.5, h: 5.2, r: 0.95, tiltX: -0.02, tiltZ: 0.04 },
  { x: 35.0, y: 4.6, z: -67.2, h: 5.8, r: 1.05, tiltX: 0.03, tiltZ: -0.03 },
  { x: 10.5, y: 4.8, z: -68.5, h: 4.4, r: 0.92, tiltX: -0.04, tiltZ: 0.03 },
  { x: -57.5, y: 12.1, z: 75.8, h: 6.2, r: 1.1, tiltX: 0.02, tiltZ: 0.04 },
  { x: -30.5, y: 12.1, z: 76.2, h: 4.5, r: 0.94, tiltX: -0.03, tiltZ: -0.04 },
  { x: 75.6, y: 16.5, z: 40.2, h: 5.8, r: 1.05, tiltX: 0.03, tiltZ: -0.02 },
  { x: 2.0, y: 20.0, z: 3.5, h: 6.6, r: 1.15, tiltX: -0.02, tiltZ: 0.02 },
  { x: 34.0, y: 20.0, z: -26.2, h: 6.1, r: 1.1, tiltX: 0.02, tiltZ: -0.03 },
  { x: -31.8, y: 24.4, z: -47.2, h: 7.4, r: 1.25, tiltX: 0.0, tiltZ: 0.0 },
  { x: -12.0, y: 24.4, z: -49.5, h: 5.9, r: 1.1, tiltX: 0.03, tiltZ: 0.02 },
];

// Small glowing crystal clusters at arena outer corners, ruin bases & foggy entrances.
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

export function createAtmosphereUniforms() {
  return {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(-0.62, 0.42, 0.66).normalize() },
    uFogLowColor: { value: new THREE.Color(0xb6dae6) },   // crisp cool morning sea-of-clouds cyan-white
    uFogMidColor: { value: new THREE.Color(0xdbeaf0) },   // airy misty cyan-ivory
    uFogHighColor: { value: new THREE.Color(0xf6d298) },  // warm golden dusk haze near Boss Sanctum
    uFogNear: { value: 14.0 },
    uFogFar: { value: 98.0 },
    uFogDensity: { value: 0.86 },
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

        // Vertical sky gradient (below horizon -> golden horizon -> cyan mid -> morning zenith)
        vec3 col = mix(uCloudBottom, uHorizonCool, smoothstep(-0.32, 0.04, h));
        col = mix(col, uMidSky, smoothstep(0.03, 0.34, h));
        col = mix(col, uZenith, smoothstep(0.30, 0.88, h));

        // Horizon warm golden dusk veil biased toward the sun azimuth
        float sunAz = max(0.0, dot(normalize(vec2(d.x, d.z) + vec2(1e-5)), normalize(vec2(uSunDir.x, uSunDir.z))));
        float horizonBand = exp(-abs(h - 0.02) * 8.5);
        float warmStrength = horizonBand * (0.34 + 0.62 * pow(sunAz, 1.8));
        col = mix(col, uHorizonWarm, clamp(warmStrength, 0.0, 0.88));

        // Soft upper-horizon high cirrus wisps
        if (h > -0.04) {
          vec2 skyUv = d.xz / max(0.18, h + 0.22);
          float c = fbm(skyUv * 0.65 + vec2(uTime * 0.008, -uTime * 0.004));
          float cloudMask = smoothstep(0.46, 0.78, c) * smoothstep(-0.02, 0.12, h) * (1.0 - smoothstep(0.62, 0.96, h));
          vec3 cloudCol = mix(vec3(0.95, 0.98, 1.0), uSunGlow, 0.38 * pow(sunAz, 1.6) + 0.22 * horizonBand);
          col = mix(col, cloudCol, cloudMask * 0.42);
        }

        // Oblique sun Mie scatter & soft solar disc
        float sDot = max(0.0, dot(d, normalize(uSunDir)));
        col += uHorizonWarm * pow(sDot, 5.0) * 0.32;
        col += uSunGlow * pow(sDot, 36.0) * 0.46;
        col += vec3(1.0, 0.96, 0.86) * smoothstep(0.9965, 0.9992, sDot) * 0.9;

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

// Create sweeping sea-of-clouds layers underneath and around the floating 8-loop islands.
export function createCloudSea(uniforms) {
  const group = new THREE.Group();
  group.name = 'Cloud_Sea_Group';

  // 1. Primary billowing sea of clouds far beneath Stage 1 basin (y = -5m)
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

          // Cool morning cyan-white troughs, sunlit warm golden crests toward the sun azimuth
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

  // 2. Soft low cloud-bank puffs tucked beneath cliff edges (never rising above Stage 1 arena floor)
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

// Generate morning pale cyan-grey / ivory carved stone tile textures (eliminating test-grid feel)
export function createStoneTextures() {
  const rng = mulberry32(88421);

  const makeTileSet = (baseHex, jointHex, roughBase, includeSubLines = true) => {
    const size = 512;
    const colCanvas = document.createElement('canvas');
    colCanvas.width = size;
    colCanvas.height = size;
    const cctx = colCanvas.getContext('2d');

    const rCanvas = document.createElement('canvas');
    rCanvas.width = size;
    rCanvas.height = size;
    const rctx = rCanvas.getContext('2d');

    cctx.fillStyle = baseHex;
    cctx.fillRect(0, 0, size, size);

    const rv = Math.round(roughBase * 255);
    rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rctx.fillRect(0, 0, size, size);

    // Subtle stone slabs (4x4 per tile, slight organic hue/value variation)
    const cells = 4;
    const step = size / cells;
    for (let gy = 0; gy < cells; gy++) {
      for (let gx = 0; gx < cells; gx++) {
        const delta = Math.round((rng() - 0.5) * 14);
        const warmShift = Math.round((rng() - 0.45) * 6);
        const alpha = 0.09 + rng() * 0.06;
        cctx.fillStyle = delta > 0
          ? `rgba(${242 + warmShift},${245 + Math.floor(warmShift * 0.5)},248,${alpha})`
          : `rgba(110,136,154,${alpha * 0.9})`;
        cctx.fillRect(gx * step + 3, gy * step + 3, step - 6, step - 6);

        const rDelta = Math.round((rng() - 0.5) * 28);
        const rvCell = Math.max(120, Math.min(242, rv + rDelta));
        rctx.fillStyle = `rgb(${rvCell},${rvCell},${rvCell})`;
        rctx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);
      }
    }

    // Fine mineral grain speckles
    for (let i = 0; i < 4800; i++) {
      const px = rng() * size;
      const py = rng() * size;
      const ps = 1 + rng() * 2.1;
      const bright = rng() > 0.45;
      cctx.fillStyle = bright
        ? `rgba(255,252,244,${0.03 + rng() * 0.05})`
        : `rgba(88,112,130,${0.035 + rng() * 0.055})`;
      cctx.fillRect(px, py, ps, ps);
    }

    // Soft bevel mortar seams (no harsh black grid lines)
    cctx.strokeStyle = jointHex;
    cctx.lineWidth = 3;
    rctx.strokeStyle = 'rgb(235,235,235)';
    rctx.lineWidth = 4;
    for (let i = 0; i <= cells; i++) {
      const p = i * step;
      cctx.beginPath(); cctx.moveTo(p, 0); cctx.lineTo(p, size); cctx.stroke();
      cctx.beginPath(); cctx.moveTo(0, p); cctx.lineTo(size, p); cctx.stroke();
      rctx.beginPath(); rctx.moveTo(p, 0); rctx.lineTo(p, size); rctx.stroke();
      rctx.beginPath(); rctx.moveTo(0, p); rctx.lineTo(size, p); rctx.stroke();
    }

    if (includeSubLines) {
      // Delicate sunlit highlight on inner top-left slab bevel
      cctx.strokeStyle = 'rgba(255, 251, 240, 0.34)';
      cctx.lineWidth = 1.4;
      for (let gy = 0; gy < cells; gy++) {
        for (let gx = 0; gx < cells; gx++) {
          const x = gx * step + 3;
          const y = gy * step + 3;
          cctx.beginPath();
          cctx.moveTo(x, y + step - 7);
          cctx.lineTo(x, y);
          cctx.lineTo(x + step - 7, y);
          cctx.stroke();
        }
      }
      // Subtle diagonal weathered crack accent on 2 slabs
      cctx.strokeStyle = 'rgba(116, 138, 154, 0.22)';
      cctx.lineWidth = 1.2;
      for (let k = 0; k < 2; k++) {
        const sx = rng() * size;
        const sy = rng() * size;
        cctx.beginPath();
        cctx.moveTo(sx, sy);
        cctx.lineTo(sx + (rng() - 0.5) * 44, sy + (rng() - 0.5) * 44);
        cctx.lineTo(sx + (rng() - 0.5) * 76, sy + (rng() - 0.5) * 76);
        cctx.stroke();
      }
    }

    const map = new THREE.CanvasTexture(colCanvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.colorSpace = THREE.SRGBColorSpace;
    const roughnessMap = new THREE.CanvasTexture(rCanvas);
    roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
    return { map, roughnessMap };
  };

  // 1. Floor alabaster-cyan stone
  const floor = makeTileSet('#d7e1e4', 'rgba(122, 144, 158, 0.42)', 0.78, true);
  // 2. Curb/Trim darker blue-grey basalt stone (clear cliff-edge contrast)
  const trim = makeTileSet('#435365', 'rgba(34, 45, 58, 0.55)', 0.72, false);
  // 3. Slab vertical rock sides (layered carved ashlar)
  const side = makeTileSet('#677b8d', 'rgba(58, 74, 88, 0.46)', 0.84, false);
  // 4. JumpPad ivory-gold stepping stones
  const jumpCanvas = document.createElement('canvas');
  jumpCanvas.width = 256;
  jumpCanvas.height = 256;
  const jctx = jumpCanvas.getContext('2d');
  jctx.fillStyle = '#e7dfd0';
  jctx.fillRect(0, 0, 256, 256);
  jctx.strokeStyle = '#c89b49';
  jctx.lineWidth = 10;
  jctx.strokeRect(14, 14, 228, 228);
  jctx.strokeStyle = 'rgba(122, 168, 190, 0.52)';
  jctx.lineWidth = 3;
  jctx.strokeRect(36, 36, 184, 184);
  jctx.beginPath();
  jctx.arc(128, 128, 42, 0, Math.PI * 2);
  jctx.strokeStyle = 'rgba(217, 162, 67, 0.6)';
  jctx.lineWidth = 4;
  jctx.stroke();
  const jumpMap = new THREE.CanvasTexture(jumpCanvas);
  jumpMap.wrapS = jumpMap.wrapT = THREE.RepeatWrapping;
  jumpMap.colorSpace = THREE.SRGBColorSpace;

  // 5. Ruin checkpoint stone seal texture (pale stone + warm gold & cyan concentric motif)
  const cpCanvas = document.createElement('canvas');
  cpCanvas.width = 512;
  cpCanvas.height = 512;
  const cpctx = cpCanvas.getContext('2d');
  cpctx.fillStyle = '#c6d6dc';
  cpctx.fillRect(0, 0, 512, 512);
  const gcp = cpctx.createRadialGradient(256, 256, 18, 256, 256, 240);
  gcp.addColorStop(0, '#eefaf8');
  gcp.addColorStop(0.28, '#bce5eb');
  gcp.addColorStop(0.55, '#d9dfd6');
  gcp.addColorStop(1, '#6f8594');
  cpctx.fillStyle = gcp;
  cpctx.fillRect(0, 0, 512, 512);
  // Subtle geometric concentric rings
  cpctx.strokeStyle = '#d9a44a';
  cpctx.lineWidth = 10;
  cpctx.beginPath(); cpctx.arc(256, 256, 190, 0, Math.PI * 2); cpctx.stroke();
  cpctx.lineWidth = 5;
  cpctx.strokeStyle = 'rgba(103, 212, 232, 0.85)';
  cpctx.beginPath(); cpctx.arc(256, 256, 134, 0, Math.PI * 2); cpctx.stroke();
  cpctx.lineWidth = 3;
  cpctx.strokeStyle = 'rgba(244, 199, 112, 0.78)';
  cpctx.beginPath(); cpctx.arc(256, 256, 78, 0, Math.PI * 2); cpctx.stroke();
  // Hex star lines
  cpctx.strokeStyle = 'rgba(245, 200, 115, 0.55)';
  cpctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    cpctx.beginPath();
    cpctx.moveTo(256 + Math.cos(a) * 42, 256 + Math.sin(a) * 42);
    cpctx.lineTo(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190);
    cpctx.stroke();
  }
  const checkpointMap = new THREE.CanvasTexture(cpCanvas);
  checkpointMap.colorSpace = THREE.SRGBColorSpace;

  return { floor, trim, side, jumpMap, checkpointMap };
}

// Soft radial glow dot texture for ambient motes & lantern halos (avoids boxy square points)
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

// Inject zoned height-colored atmosphere fog + optional world-space arena plaza rings &
// subtle cyan crystal glints on floor materials.
export function applyZonedAtmosphereFog(material, uniforms, {
  isFloor = false,
  fogScale = 1.0,
  useNormals = !material.isMeshBasicMaterial,
} = {}) {
  material.fog = false; // replaced with zoned cold-low / warm-high atmospheric mist
  const needNormals = Boolean(isFloor && useNormals);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uFogLowColor = uniforms.uFogLowColor;
    shader.uniforms.uFogMidColor = uniforms.uFogMidColor;
    shader.uniforms.uFogHighColor = uniforms.uFogHighColor;
    shader.uniforms.uFogNear = uniforms.uFogNear;
    shader.uniforms.uFogFar = uniforms.uFogFar;
    shader.uniforms.uFogDensity = uniforms.uFogDensity;
    shader.uniforms.uFogScale = { value: fogScale };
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

    const floorExtra = needNormals
      ? /* glsl */ `
        // Blend geometric concentric stone plaza rings & subtle warm gold/cyan inlays inside arenas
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
                float r1 = 1.0 - smoothstep(0.05, 0.17, abs(dist - pr.w * 0.34));
                float r2 = 1.0 - smoothstep(0.05, 0.19, abs(dist - pr.w * 0.68));
                float r3 = 1.0 - smoothstep(0.05, 0.22, abs(dist - pr.w * 0.90));
                ringLine = max(max(r1, r2), r3);
                float spoke = abs(sin(ang * 4.0));
                radialLine = (1.0 - smoothstep(0.0, 0.045, spoke)) * step(pr.w * 0.18, dist) * (1.0 - step(pr.w * 0.90, dist));
                float cell = fract(sin(dot(floor(vEnvWorldPos.xz * 0.85), vec2(12.9898, 78.233))) * 43758.5453);
                float cellDist = length(fract(vEnvWorldPos.xz * 0.85) - 0.5);
                speck = step(0.955, cell) * (1.0 - smoothstep(0.02, 0.12, cellDist));
              }
            }
          }
          // Slightly brighten & warm arena stone slab center
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.90, 0.91, 0.88), bestMask * 0.32);
          // Delicate warm-gold inlaid concentric rings & radial seams
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.67, 0.36), clamp(ringLine * 0.68 + radialLine * 0.34, 0.0, 0.72) * bestMask);
          // Rare faint cyan crystal glints in stone joints
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.88, 0.96), speck * bestMask * 0.48);

          // Warm golden edge-glow ribbon along sloped corridors & stairs (misty transitions)
          float isCorridor = 1.0 - bestMask;
          if (vEnvWorldNormal.y < 0.996) {
            float pulse = 0.78 + 0.22 * sin(uTime * 1.9 + vEnvWorldPos.x * 0.22 + vEnvWorldPos.z * 0.22);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.88, 0.80), 0.10 * isCorridor);
            // Subtle warm stone accent on stair nosings
            float stepStripe = smoothstep(0.86, 0.98, fract(vEnvWorldPos.y * 2.2));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.78, 0.42), stepStripe * 0.24 * pulse);
          }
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
        uniform float uFogScale;
        uniform vec4 uArenas[11];
        uniform vec4 uPlazaRings[8];
        varying vec3 vEnvWorldPos;
        ${needNormals ? 'varying vec3 vEnvWorldNormal;' : ''}
        `,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        #include <map_fragment>
        ${floorExtra}
        `,
      )
      .replace(
        '#include <fog_fragment>',
        /* glsl */ `
        float camDist = length(vEnvWorldPos - cameraPosition);
        // Base distance fog for transitions / far vista
        float distFog = smoothstep(uFogNear, uFogFar, camDist);

        // Height-graded color: cool cyan sea-of-clouds low, warm golden dusk light high
        float hLow = smoothstep(-11.0, 7.0, vEnvWorldPos.y);
        float hHigh = smoothstep(9.0, 26.0, vEnvWorldPos.y);
        vec3 envFogCol = mix(uFogLowColor, uFogMidColor, hLow);
        envFogCol = mix(envFogCol, uFogHighColor, hHigh * 0.88);

        // Extra misty cushion tucked under cliffs & below the lowest walkable layers
        float cliffFog = smoothstep(-2.2, -13.5, vEnvWorldPos.y) * 0.72;

        // Arena Clear Mask: keep battle zones crisp & fog-free, mist stops outside curbs!
        float arenaClear = 0.0;
        for (int i = 0; i < 11; i++) {
          vec4 a = uArenas[i];
          float dy = abs(vEnvWorldPos.y - a.y);
          // Only clear floor & low walls belonging to that arena tier (keep under-cliff misty)
          if (vEnvWorldPos.y >= a.y - 0.85 && dy < 7.5) {
            float d = length(vEnvWorldPos.xz - a.xz);
            float inside = 1.0 - smoothstep(a.w * 0.84, a.w * 1.18, d);
            arenaClear = max(arenaClear, inside);
          }
        }

        // Also keep immediate neighborhood around the player/camera legible inside misty corridors
        float nearClear = 1.0 - smoothstep(5.5, 18.0, camDist);
        float fogAmt = clamp((distFog * 0.72 * uFogDensity + cliffFog) * uFogScale, 0.0, 0.88);
        fogAmt *= (1.0 - arenaClear);
        fogAmt *= (1.0 - nearClear * 0.86);

        gl_FragColor.rgb = mix(gl_FragColor.rgb, envFogCol, fogAmt);
        `,
      );
  };
  material.customProgramCacheKey = () => `bondquest_zoned_fog_${needNormals ? 'floor' : 'solid'}_${fogScale.toFixed(2)}`;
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
    // Deduplicate top-surface XZ vertices to compute minimum-area oriented rectangle (OBB)
    const uniq = new Map();
    for (const p of c.pts) {
      if (Math.abs(p[1] - c.maxY) > 0.25) continue;
      const uk = `${Math.round(p[0] * 100)},${Math.round(p[2] * 100)}`;
      if (!uniq.has(uk)) uniq.set(uk, [p[0], p[2]]);
    }
    const topPts = [...uniq.values()];
    let bestArea = Infinity;
    let best = { yaw: 0, cx: 0, cz: 0, w: 1, d: 1 };

    // Candidate angles from every edge of top vertices (tiny set: 4 vertices for box blocks)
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
// so warm-gold guide beacons ALWAYS sit flush on real edge rails (never floating or blocking roads).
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
    // Skip curbs inside bright arena circles
    const inArena = ARENA_ZONES.some((a) => Math.abs(maxY - a.y) < 3.0 && Math.hypot(cx - a.x, cz - a.z) < a.r * 0.96);
    if (inArena) continue;
    beacons.push({ x: cx, y: maxY, z: cz, scale: 0.9 });
  }
  return beacons;
}

// Build weathered ruin caps (OBB-aligned), warm-gold inlay bands, sea-of-clouds-rooted
// perimeter ruin pillars, curb-mounted guide beacon stones, crystal clusters, checkpoint halos & soft motes.
export function buildEnvironmentProps(checkpoints, pillarMesh, trimMesh, uniforms, { isMobilePerf = false } = {}) {
  const root = new THREE.Group();
  root.name = 'Environment_Props';
  const animatedRings = [];
  const animatedBeacons = [];

  // Shared materials (instanced for crisp mobile & desktop performance)
  const stoneTrimMat = new THREE.MeshStandardMaterial({
    color: 0x7b8f9f,
    roughness: 0.78,
    metalness: 0.1,
  });
  applyZonedAtmosphereFog(stoneTrimMat, uniforms, { fogScale: 0.85 });

  const capStoneMat = new THREE.MeshStandardMaterial({
    color: 0xd0d9dd,
    roughness: 0.78,
    metalness: 0.06,
  });
  applyZonedAtmosphereFog(capStoneMat, uniforms, { fogScale: 0.84 });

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

  const cyanCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.62,
    roughness: 0.18,
    metalness: 0.1,
  });

  const goldCrystalMat = new THREE.MeshStandardMaterial({
    color: 0xfcd34d,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.6,
    roughness: 0.2,
    metalness: 0.15,
  });

  // 1. Dress existing grey obstacle blocks & Boss Sanctum pillars with flush OBB-aligned trim (ZERO new collision!)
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
        // Flush base plinth trim aligned with obstacle's real yaw
        dummy.position.set(o.cx, o.minY + 0.11, o.cz);
        dummy.rotation.set(0, o.yaw, 0);
        dummy.scale.set(o.w + 0.16, 0.22, o.d + 0.16);
        dummy.updateMatrix();
        capInst.setMatrixAt(i * 2, dummy.matrix);

        // Sleek beveled ruin crown cap (tight overhang, never flying-saucer shaped!)
        dummy.position.set(o.cx, o.maxY + (isTall ? 0.12 : 0.08), o.cz);
        dummy.scale.set(o.w + 0.14, isTall ? 0.24 : 0.16, o.d + 0.14);
        dummy.updateMatrix();
        capInst.setMatrixAt(i * 2 + 1, dummy.matrix);

        // Crisp slim warm-gold inlaid rune belt wrapping flush around the stone face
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

      // Tiny cyan mineral shard accent sitting flush on a few low obstacle corners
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

  // 2. Curb-mounted warm-gold guide beacon stones along foggy corridors (computed from real trim edges!)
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
      sp.scale.set(1.5, 1.5, 1);
      sp.position.set(b.x, b.y + 0.94 * s, b.z);
      root.add(sp);
    });
    postInst.instanceMatrix.needsUpdate = true;
    orbInst.instanceMatrix.needsUpdate = true;
    postInst.castShadow = true;
    root.add(postInst, orbInst);
    root.userData.orbInst = orbInst;
  }

  // 3. Monumental exterior broken ruin columns rooted deep into the sea of clouds (ZERO floating!)
  if (PERIMETER_RUINS.length > 0) {
    const cloudBaseY = -20.5;
    const colGeo = new THREE.CylinderGeometry(0.92, 1.06, 1.0, 8);
    const capGeo = new THREE.CylinderGeometry(1.16, 1.02, 0.36, 8);
    const colInst = new THREE.InstancedMesh(colGeo, capStoneMat, PERIMETER_RUINS.length);
    const capInst = new THREE.InstancedMesh(capGeo, stoneTrimMat, PERIMETER_RUINS.length);
    const bandInst = new THREE.InstancedMesh(new THREE.TorusGeometry(0.98, 0.08, 6, 12), goldInlayMat, PERIMETER_RUINS.length);
    const dummy = new THREE.Object3D();

    PERIMETER_RUINS.forEach((ru, i) => {
      const topY = ru.y + ru.h;
      const totalH = topY - cloudBaseY;
      // Straight column shaft emerging majestically from beneath the sea of clouds
      dummy.position.set(ru.x, cloudBaseY + totalH * 0.5, ru.z);
      dummy.rotation.set(0, i * 0.45, 0);
      dummy.scale.set(ru.r, totalH, ru.r);
      dummy.updateMatrix();
      colInst.setMatrixAt(i, dummy.matrix);

      // Subtle stone collar cap slightly below broken top
      dummy.position.set(ru.x, topY - 0.16, ru.z);
      dummy.scale.set(ru.r, 1.0, ru.r);
      dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);

      // Warm-gold ring accent catching oblique sunlight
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

    // Outer hexagonal warm-gold ring frame sitting flush with floor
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

    // Inner glowing cyan-white breathing aura disc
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

    // Soft floating halo ring hovering above checkpoint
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

  // 6. Soft circular sunlit dust motes / subtle cyan-gold wisps (using radial glow sprite texture)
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
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.name = 'Ambient_Motes';
  root.add(motes);

  // Per-frame gentle animation (very cheap CPU cost)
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
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  applyZonedAtmosphereFog(stripMat, uniforms, { isFloor: false, useNormals: false, fogScale: 0.28 });

  // Carefully placed slim strips strictly inside stair/corridor centerlines (hover +0.045m, zero collision)
  const segments = [
    // Start cliff -> Stage 1 exit slope
    [[-54.5, 1.54, 12.1], [-47.8, -0.34, 13.4]],
    // Stage 1 -> Lookout ramp
    [[4.6, -4.92, 28.0], [15.5, -2.55, 33.8]],
    // Center island -> Stage 2 ramp
    [[47.8, 1.56, -1.2], [53.2, 3.36, -19.5]],
    [[51.2, 3.48, -24.8], [39.8, 4.86, -35.8]],
    // Stage 2 -> West viaduct
    [[5.8, 5.56, -59.5], [-4.8, 6.72, -67.8]],
    // Boss Sanctum -> Summit staircase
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
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    m.quaternion.copy(quat);
    // Slight adjustment so ribbon face points upward
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(dir, up).normalize();
    const trueNormal = new THREE.Vector3().crossVectors(right, dir).normalize();
    const basis = new THREE.Matrix4().makeBasis(right, dir, trueNormal);
    m.quaternion.setFromRotationMatrix(basis);
    group.add(m);
  });

  return group;
}
