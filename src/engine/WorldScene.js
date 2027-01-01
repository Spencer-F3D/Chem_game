import * as THREE from 'three';
import { CAMERA } from '../config/constants.js';
import {
  applyZonedAtmosphereFog,
  buildEnvironmentProps,
  createAtmosphereUniforms,
  createCloudSea,
  createFloorGuideStrips,
  createSkyDome,
  createStoneTextures,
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
    this.renderer.shadowMap.type = this.isMobilePerf ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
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
    dir.shadow.bias = -0.0005;
    dir.shadow.normalBias = 0.035;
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
    [stoneTex.floor.map, stoneTex.floor.roughnessMap, stoneTex.jumpMap, stoneTex.checkpointMap].forEach((tx) => {
      if (tx) tx.anisotropy = maxAniso;
    });

    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stoneTex.floor.map,
      roughnessMap: stoneTex.floor.roughnessMap,
      roughness: 0.86,
      metalness: 0.04,
    });
    applyZonedAtmosphereFog(floorMat, this.atmoUniforms, { isFloor: true, fogScale: 0.88 });

    const sideMat = new THREE.MeshStandardMaterial({
      color: 0x6f8394,
      roughness: 0.84,
      metalness: 0.06,
    });
    applyZonedAtmosphereFog(sideMat, this.atmoUniforms, { fogScale: 0.96 });

    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x3b4a5c,
      roughness: 0.72,
      metalness: 0.14,
    });
    applyZonedAtmosphereFog(trimMat, this.atmoUniforms, { fogScale: 0.92 });

    const stairTrimMat = new THREE.MeshStandardMaterial({
      color: 0x435365,
      roughness: 0.72,
      metalness: 0.15,
    });
    applyZonedAtmosphereFog(stairTrimMat, this.atmoUniforms, { fogScale: 0.92 });

    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x8998a3,
      roughness: 0.82,
      metalness: 0.08,
    });
    applyZonedAtmosphereFog(pillarMat, this.atmoUniforms, { fogScale: 0.94 });

    const jumpPadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stoneTex.jumpMap,
      roughness: 0.74,
      metalness: 0.08,
    });
    applyZonedAtmosphereFog(jumpPadMat, this.atmoUniforms, { fogScale: 0.82 });

    const jumpSideMat = new THREE.MeshStandardMaterial({
      color: 0xb8904d,
      roughness: 0.76,
      metalness: 0.14,
    });
    applyZonedAtmosphereFog(jumpSideMat, this.atmoUniforms, { fogScale: 0.86 });

    const cpMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stoneTex.checkpointMap,
      emissive: 0x58a9bd,
      emissiveIntensity: 0.26,
      roughness: 0.56,
      metalness: 0.16,
    });
    applyZonedAtmosphereFog(cpMat, this.atmoUniforms, { fogScale: 0.55 });

    const portalMat = new THREE.MeshStandardMaterial({
      color: 0xde8a1e,
      emissive: 0x995308,
      emissiveIntensity: 0.32,
      roughness: 0.42,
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
    const props = buildEnvironmentProps(checkpoints, pillarMesh, trimMesh, this.atmoUniforms, {
      isMobilePerf: this.isMobilePerf,
    });
    this.envPropsGroup.add(props.group);
    this.envPropsUpdater = props.update;

    const strips = createFloorGuideStrips(this.atmoUniforms);
    this.envPropsGroup.add(strips);
  }

  // Seal open corner gaps between dark slate curb/trim bars (Visual_Solid_Trim)
  // without altering the source world.glb or 3D模型/ workspace.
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
        // Pick extreme XZ vertices at top surface
        let p1 = pts[0];
        let p2 = pts[0];
        let bestD = -1;
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][2] - pts[j][2]);
            if (d > bestD) {
              bestD = d;
              p1 = pts[i];
              p2 = pts[j];
            }
          }
        }
        segs.push({ minY, maxY, h, p1, p2, len: bestD });
      }
      return segs;
    };

    const trimSegs = extractComponents(trimMesh);
    const flatCurbs = trimSegs.filter((s) => s.h > 0.06 && s.h <= 0.25 && s.len > 0.25);
    const tallRails = [
      ...trimSegs.filter((s) => s.h > 0.25 && s.h < 6.0),
      ...(stairTrimMesh ? extractComponents(stairTrimMesh) : []),
    ];

    const bridgeSpecs = [];
    const seen = new Set();

    const addBridge = (a, b, minY, maxY, thickness = 0.44) => {
      const mx = (a[0] + b[0]) * 0.5;
      const mz = (a[2] + b[2]) * 0.5;
      const my = (minY + maxY) * 0.5;
      const k = `${Math.round(mx * 4)},${Math.round(my * 4)},${Math.round(mz * 4)}`;
      if (seen.has(k)) return;
      seen.add(k);
      const dx = b[0] - a[0];
      const dz = b[2] - a[2];
      const dist = Math.hypot(dx, dz);
      const yaw = Math.atan2(dz, dx);
      bridgeSpecs.push({
        x: mx,
        y: my,
        z: mz,
        len: Math.max(thickness, dist + thickness * 0.95),
        h: Math.max(0.11, maxY - minY),
        depth: thickness,
        yaw,
      });
    };

    // 1. Stitch every flat curb-to-curb corner gap (<= 1.25m on same platform level)
    for (let i = 0; i < flatCurbs.length; i++) {
      const a = flatCurbs[i];
      for (let j = i + 1; j < flatCurbs.length; j++) {
        const b = flatCurbs[j];
        if (Math.abs(a.minY - b.minY) > 0.25) continue;
        for (const pa of [a.p1, a.p2]) {
          for (const pb of [b.p1, b.p2]) {
            const d = Math.hypot(pa[0] - pb[0], pa[2] - pb[2]);
            if (d > 0.02 && d <= 1.25) {
              addBridge(pa, pb, Math.min(a.minY, b.minY), Math.max(a.maxY, b.maxY), 0.44);
            }
          }
        }
      }
    }

    // 2. Stitch corner seams between flat curbs and adjacent side rails / stair trims
    for (const rail of tallRails) {
      for (const pr of [rail.p1, rail.p2]) {
        for (const curb of flatCurbs) {
          if (Math.abs(curb.minY - rail.minY) > 0.85 && Math.abs(curb.maxY - rail.maxY) > 0.85) continue;
          for (const pc of [curb.p1, curb.p2]) {
            const d = Math.hypot(pc[0] - pr[0], pc[2] - pr[2]);
            if (d > 0.02 && d <= 1.25) {
              const capTop = rail.maxY - curb.maxY <= 0.85 ? Math.max(curb.maxY, rail.maxY) : curb.maxY;
              addBridge(pc, pr, Math.min(curb.minY, rail.minY), capTop, 0.46);
            }
          }
        }
      }
    }

    // 3. Cap every open tall-rail endpoint where two dark edge segments meet at an angle
    for (let i = 0; i < tallRails.length; i++) {
      const a = tallRails[i];
      for (let j = i + 1; j < tallRails.length; j++) {
        const b = tallRails[j];
        if (Math.abs(a.maxY - b.maxY) > 0.6) continue;
        for (const pa of [a.p1, a.p2]) {
          for (const pb of [b.p1, b.p2]) {
            const d = Math.hypot(pa[0] - pb[0], pa[2] - pb[2]);
            if (d > 0.02 && d <= 1.25) {
              addBridge(pa, pb, Math.min(a.minY, b.minY), Math.max(a.maxY, b.maxY), 0.48);
            }
          }
        }
      }
    }

    if (bridgeSpecs.length === 0) return;
    const mat = Array.isArray(trimMesh.material) ? trimMesh.material[0] : trimMesh.material;
    const unitGeo = new THREE.BoxGeometry(1, 1, 1);
    const inst = new THREE.InstancedMesh(unitGeo, mat, bridgeSpecs.length);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < bridgeSpecs.length; i++) {
      const sp = bridgeSpecs[i];
      dummy.position.set(sp.x, sp.y, sp.z);
      dummy.rotation.set(0, -sp.yaw, 0);
      dummy.scale.set(sp.len, sp.h, sp.depth);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.castShadow = true;
    inst.receiveShadow = true;
    inst.name = 'Trim_Corner_Stitch';
    this.worldModelGroup.add(inst);
    this.trimStitchCount = bridgeSpecs.length;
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
