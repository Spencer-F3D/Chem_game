import * as THREE from 'three';
import { CAMERA } from '../config/constants.js';
import {
  ARENA_ZONES,
  applyZonedAtmosphereFog,
  buildEnvironmentProps,
  createAtmosphereUniforms,
  createCloudSea,
  createFloorGuideStrips,
  createIsolationMistDome,
  createPlanarReflectionDisc,
  createSkyDome,
  createStoneTextures,
  createVolumetricSunShafts,
} from './EnvironmentArt.js';

function detectMobilePerf() {
  if (typeof window === 'undefined') return false;
  try {
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const smallSide = Math.min(window.innerWidth, window.innerHeight) <= 768;
    return Boolean(coarse || smallSide);
  } catch {
    return false;
  }
}

export class WorldScene {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.assets = assets;
    this.isMobilePerf = detectMobilePerf();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.isMobilePerf,
      powerPreference: 'high-performance',
    });
    const maxDpr = this.isMobilePerf ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

    const { w, h } = this._getViewportSize();
    this.renderer.setSize(w, h, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xcde5ed);
    this.scene.fog = null;

    const aspect = w / Math.max(1, h);
    const fov = aspect < 0.95 ? (CAMERA.portraitFov ?? 68) : (CAMERA.landscapeFov ?? 56);
    this.camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 740);

    // Shared FX geometries to avoid mobile GPU/GC spikes during combat
    this._sparkGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    this._shockwaveGeo = new THREE.RingGeometry(0.65, 1.0, this.isMobilePerf ? 24 : 36);

    // Shared sky / sea-of-clouds / zoned fog uniforms
    this.atmoUniforms = createAtmosphereUniforms();
    this.envTime = 0;
    this.envPropsUpdater = null;

    this.skyDome = createSkyDome(this.atmoUniforms);
    this.scene.add(this.skyDome);

    this.cloudSea = createCloudSea(this.atmoUniforms);
    this.scene.add(this.cloudSea);

    this.sunShafts = createVolumetricSunShafts(this.atmoUniforms);
    this.scene.add(this.sunShafts);

    this.isoMistDome = createIsolationMistDome(this.atmoUniforms);
    this.isoMistDome.visible = false;
    this.isoMistCurrentRadius = 16.5;
    this.isoMistCurrentCenter = new THREE.Vector3(-66, 2, 10);
    this.arenaClearElapsed = 3.0;
    this.arenaClearDuration = 3.0;
    this.lastArenaIdx = -1;
    this.scene.add(this.isoMistDome);

    this.planarReflector = createPlanarReflectionDisc({ isMobilePerf: this.isMobilePerf });
    this.planarReflector.visible = false;
    this.scene.add(this.planarReflector);

    this.envPropsGroup = new THREE.Group();
    this.scene.add(this.envPropsGroup);

    this._setupLights();
    this._setupFloor();

    this.worldModelGroup = new THREE.Group();
    this.staticGroup = new THREE.Group();
    this.dynamicGroup = new THREE.Group();
    this.fxGroup = new THREE.Group();
    this.scene.add(this.worldModelGroup, this.staticGroup, this.dynamicGroup, this.fxGroup);

    this.sparks = [];
    this.shockwaves = [];
    this.barriers = new Map();

    this._resizeTimer = null;
    const onResize = () => this.resize();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => {
      clearTimeout(this._resizeTimer);
      this._resizeTimer = setTimeout(() => this.resize(), 180);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onResize);
    }
  }

  _getViewportSize() {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    const w = Math.max(1, Math.round((vv && vv.width) || window.innerWidth));
    const h = Math.max(1, Math.round((vv && vv.height) || window.innerHeight));
    return { w, h };
  }

  _setupLights() {
    // Cool-base, warm-sunlight rig: crisp morning cyan-white sky light + oblique warm golden key
    const hemi = new THREE.HemisphereLight(0xdff4fb, 0x5c7385, 1.12);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xffca7a, 1.78);
    dir.position.set(-76, 56, 74);
    dir.castShadow = true;
    const shadowSize = this.isMobilePerf ? 1024 : 2048;
    dir.shadow.mapSize.set(shadowSize, shadowSize);
    dir.shadow.camera.near = 8;
    dir.shadow.camera.far = 310;
    dir.shadow.camera.left = -120;
    dir.shadow.camera.right = 120;
    dir.shadow.camera.top = 120;
    dir.shadow.camera.bottom = -120;
    dir.shadow.bias = -0.00045;
    dir.shadow.normalBias = 0.032;
    dir.shadow.radius = 3.2;
    this.scene.add(dir);

    // Morning cyan rim light opposite the warm key for sculptural cool/warm separation
    const rim = new THREE.DirectionalLight(0x88d4ea, 0.58);
    rim.position.set(82, 48, -78);
    this.scene.add(rim);
  }

  _setupFloor() {
    // Soft alabaster-stone fallback plane (hidden when world.glb is active)
    this.whiteboxFloorGroup = new THREE.Group();
    const fallbackMat = new THREE.MeshStandardMaterial({ color: 0xcbd7dc, roughness: 0.84, metalness: 0.04 });
    applyZonedAtmosphereFog(fallbackMat, this.atmoUniforms, { fogScale: 0.55 });
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 220),
      fallbackMat,
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(0, 0, -52);
    plane.receiveShadow = true;
    this.whiteboxFloorGroup.add(plane);

    // Soft stone seam grid
    const grid = new THREE.GridHelper(160, 80, 0x8ea2b0, 0xb2c2cb);
    grid.position.set(0, 0.015, -52);
    this.whiteboxFloorGroup.add(grid);
    this.scene.add(this.whiteboxFloorGroup);
  }

  setWorldGLTF(gltfScene, checkpoints = []) {
    this.worldModelGroup.clear();
    this.staticGroup.clear();
    this.envPropsGroup.clear();
    this.envPropsUpdater = null;
    if (this.whiteboxFloorGroup) this.whiteboxFloorGroup.visible = false;

    this.scene.background = new THREE.Color(0xcde5ed);
    this.scene.fog = null;

    const stoneTex = createStoneTextures();
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    [
      stoneTex.floor.map, stoneTex.floor.normalMap, stoneTex.floor.roughnessMap,
      stoneTex.trim.map, stoneTex.trim.normalMap, stoneTex.trim.roughnessMap,
      stoneTex.cliff.map, stoneTex.cliff.normalMap, stoneTex.cliff.roughnessMap,
      stoneTex.jump.map, stoneTex.jump.normalMap, stoneTex.jump.roughnessMap,
      stoneTex.checkpointMap,
    ].forEach((tx) => {
      if (tx) tx.anisotropy = maxAniso;
    });

    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.56,
      metalness: 0.06,
    });
    applyZonedAtmosphereFog(floorMat, this.atmoUniforms, {
      isFloor: true,
      proceduralStonePBR: true,
      stoneRepeat: 0.42,
      fogScale: 0.88,
      sssStrength: 0.04,
      rimStrength: 0.16,
    });

    const sideMat = new THREE.MeshStandardMaterial({
      color: 0xd4dcdf,
      map: stoneTex.cliff.map,
      normalMap: stoneTex.cliff.normalMap,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: stoneTex.cliff.roughnessMap,
      roughness: 0.90,
      metalness: 0.04,
    });
    applyZonedAtmosphereFog(sideMat, this.atmoUniforms, {
      worldPlanarStone: true,
      stoneRepeat: 0.22,
      fogScale: 0.96,
      sssStrength: 0.04,
      rimStrength: 0.22,
    });

    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stoneTex.trim.map,
      normalMap: stoneTex.trim.normalMap,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: stoneTex.trim.roughnessMap,
      roughness: 0.82,
      metalness: 0.08,
    });
    applyZonedAtmosphereFog(trimMat, this.atmoUniforms, {
      worldPlanarStone: true,
      stoneRepeat: 0.42,
      fogScale: 0.92,
      sssStrength: 0.05,
      rimStrength: 0.30,
    });

    const stairTrimMat = new THREE.MeshStandardMaterial({
      color: 0xf0f4f5,
      map: stoneTex.trim.map,
      normalMap: stoneTex.trim.normalMap,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: stoneTex.trim.roughnessMap,
      roughness: 0.82,
      metalness: 0.08,
    });
    applyZonedAtmosphereFog(stairTrimMat, this.atmoUniforms, {
      worldPlanarStone: true,
      stoneRepeat: 0.42,
      fogScale: 0.92,
      sssStrength: 0.05,
      rimStrength: 0.30,
    });

    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0xe6eaea,
      map: stoneTex.cliff.map,
      normalMap: stoneTex.cliff.normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: stoneTex.cliff.roughnessMap,
      roughness: 0.86,
      metalness: 0.05,
    });
    applyZonedAtmosphereFog(pillarMat, this.atmoUniforms, {
      worldPlanarStone: true,
      stoneRepeat: 0.24,
      fogScale: 0.94,
      sssStrength: 0.06,
      rimStrength: 0.26,
    });

    const jumpPadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stoneTex.jump.map,
      normalMap: stoneTex.jump.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: stoneTex.jump.roughnessMap,
      roughness: 0.80,
      metalness: 0.06,
    });
    applyZonedAtmosphereFog(jumpPadMat, this.atmoUniforms, { fogScale: 0.82, sssStrength: 0.14, rimStrength: 0.28 });

    const jumpSideMat = new THREE.MeshStandardMaterial({
      color: 0xdec493,
      map: stoneTex.cliff.map,
      roughnessMap: stoneTex.cliff.roughnessMap,
      roughness: 0.84,
      metalness: 0.08,
    });
    applyZonedAtmosphereFog(jumpSideMat, this.atmoUniforms, {
      worldPlanarStone: true,
      stoneRepeat: 0.34,
      fogScale: 0.86,
    });

    const cpMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stoneTex.checkpointMap,
      emissive: 0x58a9bd,
      emissiveIntensity: 0.22,
      roughness: 0.62,
      metalness: 0.14,
    });
    applyZonedAtmosphereFog(cpMat, this.atmoUniforms, { fogScale: 0.55 });

    const portalMat = new THREE.MeshStandardMaterial({
      color: 0xde8a1e,
      emissive: 0x995308,
      emissiveIntensity: 0.30,
      roughness: 0.44,
      metalness: 0.42,
    });
    applyZonedAtmosphereFog(portalMat, this.atmoUniforms, { fogScale: 0.65 });

    let trimMesh = null;
    let stairTrimMesh = null;
    let pillarMesh = null;
    gltfScene.traverse((obj) => {
      if (!obj.isMesh) return;
      if (obj.name.startsWith('COL_')) {
        obj.visible = false;
        return;
      }
      obj.castShadow = true;
      obj.receiveShadow = true;
      switch (obj.name) {
        case 'Visual_Grid_Floor':
          obj.material = floorMat;
          obj.castShadow = false;
          break;
        case 'Visual_Solid_SlabSide':
          obj.material = sideMat;
          break;
        case 'Visual_Solid_Trim':
          obj.material = trimMat;
          trimMesh = obj;
          break;
        case 'Visual_Solid_StairTrim':
          obj.material = stairTrimMat;
          stairTrimMesh = obj;
          break;
        case 'Visual_Solid_Pillar':
          obj.material = pillarMat;
          pillarMesh = obj;
          break;
        case 'Visual_Grid_JumpPad':
          obj.material = jumpPadMat;
          break;
        case 'Visual_Solid_JumpSide':
          obj.material = jumpSideMat;
          break;
        case 'Visual_Grid_Checkpoint':
          obj.material = cpMat;
          obj.castShadow = false;
          break;
        case 'Visual_Solid_Portal':
          obj.material = portalMat;
          break;
        default:
          break;
      }
    });

    this.worldModelGroup.add(gltfScene);
    gltfScene.updateMatrixWorld(true);
    if (trimMesh) {
      this._stitchTrimCorners(trimMesh, stairTrimMesh);
    }

    // Build ruin props, curb-mounted beacon guides, crystal clusters, checkpoint halos & soft motes
    const props = buildEnvironmentProps(checkpoints, pillarMesh, trimMesh, stoneTex, this.atmoUniforms, {
      isMobilePerf: this.isMobilePerf,
    });
    this.envPropsGroup.add(props.group);
    this.envPropsUpdater = props.update;

    const strips = createFloorGuideStrips(this.atmoUniforms);
    this.envPropsGroup.add(strips);
  }

  // Smoothly update player position, 3-second platform fog clearing & planar dew mirror
  setPlayerAtmosphere(x, y, z, activeArenaIdx, isolateEnabled, dt = 0.016) {
    this.atmoUniforms.uPlayerPos.value.set(x, y, z);
    const isoTarget = isolateEnabled ? 1.0 : 0.0;
    const curIso = this.atmoUniforms.uIsolateEnabled.value;
    const nextIso = curIso + (isoTarget - curIso) * (1 - Math.exp(-5.0 * dt));
    this.atmoUniforms.uIsolateEnabled.value = Math.abs(nextIso - isoTarget) < 0.004 ? isoTarget : nextIso;
    this.atmoUniforms.uActiveArenaIdx.value = activeArenaIdx;

    if (activeArenaIdx >= 0 && ARENA_ZONES[activeArenaIdx]) {
      // Trigger a dramatic 3.0-second fog-clearing wave when stepping onto a new platform
      if (activeArenaIdx !== this.lastArenaIdx) {
        this.arenaClearElapsed = 0.0;
        this.lastArenaIdx = activeArenaIdx;
      } else {
        this.arenaClearElapsed = Math.min(this.arenaClearDuration, this.arenaClearElapsed + Math.max(0, dt));
      }
      const lin = Math.max(0, Math.min(1, this.arenaClearElapsed / this.arenaClearDuration));
      const eased = 1 - Math.pow(1 - lin, 3); // easeOutCubic
      this.atmoUniforms.uArenaClearProgress.value = eased;

      const a = ARENA_ZONES[activeArenaIdx];
      this.atmoUniforms.uActiveArenaCenter.value.set(a.x, a.y, a.z, a.r);
      if (this.planarReflector) {
        this.planarReflector.visible = true;
        this.planarReflector.position.set(a.x, a.y + 0.05, a.z);
      }
      // Mist dome gracefully expands from 16.2m -> arena.r + 14.5m over the 3-second clearing window
      const targetR = 16.2 + (a.r + 14.5 - 16.2) * eased;
      this.isoMistCurrentRadius += (targetR - this.isoMistCurrentRadius) * (1 - Math.exp(-5.5 * dt));
      const targetCenter = new THREE.Vector3(x, y, z).lerp(new THREE.Vector3(a.x, a.y, a.z), eased);
      this.isoMistCurrentCenter.lerp(targetCenter, 1 - Math.exp(-5.5 * dt));
    } else {
      this.lastArenaIdx = -1;
      this.arenaClearElapsed = 0.0;
      this.atmoUniforms.uArenaClearProgress.value = 0.0;
      if (this.planarReflector) this.planarReflector.visible = false;
      const targetR = 16.2;
      this.isoMistCurrentRadius += (targetR - this.isoMistCurrentRadius) * (1 - Math.exp(-4.5 * dt));
      this.isoMistCurrentCenter.lerp(new THREE.Vector3(x, y, z), 1 - Math.exp(-6.0 * dt));
    }

    if (this.isoMistDome) {
      this.isoMistDome.visible = this.atmoUniforms.uIsolateEnabled.value > 0.01;
      this.isoMistDome.position.copy(this.isoMistCurrentCenter);
      this.isoMistDome.scale.setScalar(this.isoMistCurrentRadius);
    }
    if (this.sunShafts) {
      this.sunShafts.visible = this.atmoUniforms.uIsolateEnabled.value < 0.85;
    }
  }

  // Apply unified isolation fog + Fresnel rim light + SSS to dynamic actors, gates, chests & seal walls
  applyAtmosphereToObject(root, { rimStrength = 0.32, sssStrength = 0.08 } = {}) {
    if (!root) return;
    root.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        // Keep translucent energy seal curtains intact (managed per-platform visibility in main.js)
        // so they never render jagged cut-out edges against the isolation mist dome.
        if (m.transparent && m.depthWrite === false) return;
        if (m.isMeshStandardMaterial || m.isMeshBasicMaterial) {
          applyZonedAtmosphereFog(m, this.atmoUniforms, {
            useNormals: !m.isMeshBasicMaterial,
            fogScale: 0.9,
            sssStrength,
            rimStrength,
          });
        }
      });
    });
  }

  // Join ALL curb/rail corner gaps AND collinear/angled missing spans (0.01m .. 1.95m)
  // using flush equal-width equal-height stone bridge beams + chamfered octagon corner posts.
  _stitchTrimCorners(trimMesh, stairTrimMesh = null) {
    const extractComponents = (mesh) => {
      const geo = mesh?.geometry;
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
      const key = (v) => `${Math.round(v.x * 50)},${Math.round(v.y * 50)},${Math.round(v.z * 50)}`;

      const tris = [];
      for (let i = 0; i < triCount; i++) {
        const i0 = idx ? idx.getX(i * 3) : i * 3;
        const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
        const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
        va.fromBufferAttribute(pos, i0).applyMatrix4(mesh.matrixWorld);
        vb.fromBufferAttribute(pos, i1).applyMatrix4(mesh.matrixWorld);
        vc.fromBufferAttribute(pos, i2).applyMatrix4(mesh.matrixWorld);
        const pts = [[va.x, va.y, va.z], [vb.x, vb.y, vb.z], [vc.x, vc.y, vc.z]];
        const ks = [key(va), key(vb), key(vc)];
        for (const k of ks) if (!parent.has(k)) parent.set(k, k);
        union(ks[0], ks[1]);
        union(ks[1], ks[2]);
        tris.push({ pts, rootKey: ks[0] });
      }

      const compMap = new Map();
      for (const t of tris) {
        const r = find(t.rootKey);
        if (!compMap.has(r)) compMap.set(r, []);
        compMap.get(r).push(...t.pts);
      }

      const segs = [];
      for (const pts of compMap.values()) {
        let minY = Infinity;
        let maxY = -Infinity;
        for (let i = 0; i < pts.length; i++) {
          if (pts[i][1] < minY) minY = pts[i][1];
          if (pts[i][1] > maxY) maxY = pts[i][1];
        }
        const h = maxY - minY;
        const uniq = new Map();
        for (const p of pts) {
          if (Math.abs(p[1] - maxY) > 0.20) continue;
          const uk = `${Math.round(p[0] * 100)},${Math.round(p[2] * 100)}`;
          if (!uniq.has(uk)) uniq.set(uk, [p[0], p[2]]);
        }
        const topPts = [...uniq.values()];
        if (topPts.length < 3) continue;
        let bestArea = Infinity;
        let best = null;
        for (let i = 0; i < topPts.length; i++) {
          for (let j = i + 1; j < topPts.length; j++) {
            const dx = topPts[j][0] - topPts[i][0];
            const dz = topPts[j][1] - topPts[i][1];
            const len = Math.hypot(dx, dz);
            if (len < 0.08) continue;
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
              const su = maxU - minU;
              const sv = maxV - minV;
              const alongU = su >= sv;
              const halfLen = (alongU ? su : sv) * 0.5;
              const width = alongU ? sv : su;
              const mu = (minU + maxU) * 0.5;
              const mv = (minV + maxV) * 0.5;
              const cx = mu * ux + mv * vx;
              const cz = mu * uz + mv * vz;
              const ax = alongU ? ux : vx;
              const az = alongU ? uz : vz;
              best = {
                minY,
                maxY,
                h,
                len: halfLen * 2,
                width: Math.min(0.46, Math.max(0.22, width)),
                p1: [cx - ax * halfLen, maxY, cz - az * halfLen],
                p2: [cx + ax * halfLen, maxY, cz + az * halfLen],
              };
            }
          }
        }
        if (best) segs.push(best);
      }
      return segs;
    };

    const allSegs = [
      ...extractComponents(trimMesh),
      ...(stairTrimMesh ? extractComponents(stairTrimMesh) : []),
    ].filter((s) => s.h > 0.06 && s.h < 6.0 && s.len > 0.2);

    const postSpecs = [];
    const beamSpecs = [];
    const seen = new Set();

    // Scan EVERY pair of curb/rail endpoints on the same tier up to 1.95m (seals the 0.62–1.76m gaps!)
    for (let i = 0; i < allSegs.length; i++) {
      const a = allSegs[i];
      for (let j = i + 1; j < allSegs.length; j++) {
        const b = allSegs[j];
        if (Math.abs(a.minY - b.minY) > 0.65 && Math.abs(a.maxY - b.maxY) > 0.65) continue;
        // Pick closest endpoint pair between segment a and b
        let bestD = Infinity;
        let bestPa = null;
        let bestPb = null;
        for (const pa of [a.p1, a.p2]) {
          for (const pb of [b.p1, b.p2]) {
            const d = Math.hypot(pa[0] - pb[0], pa[2] - pb[2]);
            if (d < bestD) { bestD = d; bestPa = pa; bestPb = pb; }
          }
        }
        if (bestD < 0.015 || bestD > 2.05) continue;

        const mx = (bestPa[0] + bestPb[0]) * 0.5;
        const mz = (bestPa[2] + bestPb[2]) * 0.5;
        const lowMinY = Math.min(a.minY, b.minY);
        const targetMaxY = Math.min(a.maxY, b.maxY); // stay strictly flush with the lower bar!
        const my = (lowMinY + targetMaxY) * 0.5;
        const k = `${i}-${j}`;
        if (seen.has(k)) continue;
        seen.add(k);

        const matchW = Math.min(a.width, b.width);
        const matchH = Math.max(0.09, targetMaxY - lowMinY);

        if (bestD <= 0.45) {
          postSpecs.push({ x: mx, y: my, z: mz, r: matchW * 0.51, h: matchH });
        } else {
          // Real open gap (0.45m .. 2.05m): flush equal-width equal-height connecting stone rail beam!
          const dx = bestPb[0] - bestPa[0];
          const dz = bestPb[2] - bestPa[2];
          beamSpecs.push({
            x: mx,
            y: my,
            z: mz,
            len: bestD + matchW * 0.44,
            h: matchH,
            w: matchW * 0.98,
            yaw: -Math.atan2(dz, dx),
          });
          postSpecs.push({ x: bestPa[0], y: my, z: bestPa[2], r: matchW * 0.49, h: matchH });
          postSpecs.push({ x: bestPb[0], y: my, z: bestPb[2], r: matchW * 0.49, h: matchH });
        }
      }
    }

    const mat = Array.isArray(trimMesh.material) ? trimMesh.material[0] : trimMesh.material;
    const dummy = new THREE.Object3D();
    if (beamSpecs.length > 0) {
      const bInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, beamSpecs.length);
      beamSpecs.forEach((sp, i) => {
        dummy.position.set(sp.x, sp.y, sp.z);
        dummy.rotation.set(0, sp.yaw, 0);
        dummy.scale.set(sp.len, sp.h, sp.w);
        dummy.updateMatrix();
        bInst.setMatrixAt(i, dummy.matrix);
      });
      bInst.instanceMatrix.needsUpdate = true;
      bInst.castShadow = true;
      bInst.receiveShadow = true;
      bInst.name = 'Trim_Gap_Bridges';
      this.worldModelGroup.add(bInst);
    }
    if (postSpecs.length > 0) {
      const pInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 8), mat, postSpecs.length);
      postSpecs.forEach((sp, i) => {
        dummy.position.set(sp.x, sp.y, sp.z);
        dummy.rotation.set(0, Math.PI / 8, 0);
        dummy.scale.set(sp.r, sp.h, sp.r);
        dummy.updateMatrix();
        pInst.setMatrixAt(i, dummy.matrix);
      });
      pInst.instanceMatrix.needsUpdate = true;
      pInst.castShadow = true;
      pInst.receiveShadow = true;
      pInst.name = 'Trim_Corner_Stitch';
      this.worldModelGroup.add(pInst);
    }
    this.trimStitchCount = beamSpecs.length + postSpecs.length;
  }

  buildWhiteboxGeometry(blocks, barrierDefs) {
    this.staticGroup.clear();
    this.barriers.clear();

    const blockMat = new THREE.MeshStandardMaterial({
      color: 0x243247,
      roughness: 0.72,
      metalness: 0.12,
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.5 });

    for (const b of blocks) {
      const w = b.maxX - b.minX;
      const h = b.maxY - b.minY;
      const d = b.maxZ - b.minZ;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), b.color ? new THREE.MeshStandardMaterial({
        color: b.color, roughness: 0.65, metalness: 0.15,
      }) : blockMat);
      mesh.position.set((b.minX + b.maxX) / 2, (b.minY + b.maxY) / 2, (b.minZ + b.maxZ) / 2);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const lines = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.01, h + 0.01, d + 0.01)), edgeMat);
      mesh.add(lines);
      this.staticGroup.add(mesh);
    }

    // Translucent energy barriers between stages
    for (const bar of barrierDefs) {
      const w = bar.maxX - bar.minX;
      const h = bar.maxY - bar.minY;
      const d = bar.maxZ - bar.minZ;
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set((bar.minX + bar.maxX) / 2, (bar.minY + bar.maxY) / 2, (bar.minZ + bar.maxZ) / 2);
      this.staticGroup.add(mesh);
      this.barriers.set(bar.id, { mesh, collider: bar });
    }
  }

  setBarrierActive(id, active) {
    const entry = this.barriers.get(id);
    if (!entry) return;
    entry.collider.active = active;
    entry.mesh.visible = active;
  }

  spawnBurst(x, y, z, color = 0x38bdf8, count = 10) {
    const maxCount = this.isMobilePerf ? Math.max(4, Math.round(count * 0.65)) : count;
    // Cap simultaneous sparks to stay silky-smooth on mobile WebGL
    if (this.sparks.length > (this.isMobilePerf ? 48 : 120)) return;
    for (let i = 0; i < maxCount; i++) {
      const mesh = new THREE.Mesh(
        this._sparkGeo,
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 }),
      );
      mesh.position.set(x, y, z);
      this.fxGroup.add(mesh);
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 5.0;
      this.sparks.push({
        mesh,
        vx: Math.cos(ang) * spd,
        vy: 2.5 + Math.random() * 4.5,
        vz: Math.sin(ang) * spd,
        life: 0.42,
        maxLife: 0.42,
      });
    }
  }

  spawnShockwave(x, y, z, maxRadius = 5, color = 0x38bdf8, duration = 0.42) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this._shockwaveGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    this.fxGroup.add(mesh);
    this.shockwaves.push({ mesh, mat, maxRadius, life: duration, maxLife: duration });
  }

  updateFX(dt) {
    this.envTime += dt;
    this.atmoUniforms.uTime.value = this.envTime;
    if (this.envPropsUpdater) {
      this.envPropsUpdater(this.envTime);
    }
    if (this.skyDome) {
      this.skyDome.position.copy(this.camera.position);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.fxGroup.remove(sw.mesh);
        sw.mat.dispose();
        this.shockwaves.splice(i, 1);
        continue;
      }
      const p = 1 - sw.life / sw.maxLife;
      const scale = 0.5 + p * sw.maxRadius;
      sw.mesh.scale.setScalar(scale);
      sw.mat.opacity = (1 - p) * 0.85;
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.fxGroup.remove(s.mesh);
        s.mesh.material.dispose();
        this.sparks.splice(i, 1);
        continue;
      }
      s.vy -= 18 * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y = Math.max(0.08, s.mesh.position.y + s.vy * dt);
      s.mesh.position.z += s.vz * dt;
      const frac = s.life / s.maxLife;
      s.mesh.scale.setScalar(frac);
      s.mesh.material.opacity = frac;
    }
  }

  resize() {
    const { w, h } = this._getViewportSize();
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 0.95 ? (CAMERA.portraitFov ?? 68) : (CAMERA.landscapeFov ?? 56);
    this.camera.updateProjectionMatrix();
    const maxDpr = this.isMobilePerf ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(w, h, false);
  }

  render() {
    if (this.skyDome) {
      this.skyDome.position.copy(this.camera.position);
    }
    this.renderer.render(this.scene, this.camera);
  }
}
