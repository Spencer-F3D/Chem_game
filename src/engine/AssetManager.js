import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { buildCollisionGrid, makeTriangle } from './CollisionGrid.js';

export class AssetManager {
  constructor() {
    this.loader = new GLTFLoader();
    this.manifest = { player: null, enemy: null, boss: null, world: null };
  }

  async loadManifest(url = './assets/models/manifest.json') {
    try {
      const res = await fetch(url);
      if (res.ok) {
        this.manifest = await res.json();
      }
    } catch {
      // Offline / fallback to whitebox primitives
    }
  }

  async loadOptionalGLB(url) {
    if (!url) return null;
    try {
      return await this.loader.loadAsync(url);
    } catch {
      return null;
    }
  }

  // Stylized Whitebox Player: Cube + +Z visor + contact shadow + slash arc
  createPlayerVisual() {
    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const cubeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.35,
      metalness: 0.15,
    });
    const cube = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.55, 1.0), cubeMat);
    cube.position.y = 0.775;
    cube.castShadow = true;
    cube.receiveShadow = true;
    bodyGroup.add(cube);

    // Visor on +Z face so facing direction is unmistakable
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.75,
      roughness: 0.2,
    });
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.12), visorMat);
    visor.position.set(0, 1.18, 0.49);
    bodyGroup.add(visor);

    // Subtle edge frame for crispness
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01, 1.56, 1.01)),
      new THREE.LineBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45 }),
    );
    edges.position.y = 0.775;
    bodyGroup.add(edges);

    // Ground contact shadow
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 20),
      new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.42 }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    root.add(shadow);

    // Melee slash arc VFX
    const slashGeo = new THREE.RingGeometry(0.95, 2.35, 24, 1, -Math.PI * 0.42, Math.PI * 0.84);
    const slashMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const slashMesh = new THREE.Mesh(slashGeo, slashMat);
    slashMesh.rotation.x = -Math.PI / 2;
    slashMesh.rotation.z = -Math.PI / 2;
    slashMesh.position.y = 0.95;
    root.add(slashMesh);

    return { root, bodyGroup, cube, cubeMat, slashMesh, slashMat };
  }

  // Whitebox Enemy: Red Cylinder (+ optional Boss crown)
  createEnemyVisual({ isBoss = false } = {}) {
    const root = new THREE.Group();
    const radius = isBoss ? 0.92 : 0.54;
    const height = isBoss ? 2.6 : 1.75;

    const cylMat = new THREE.MeshStandardMaterial({
      color: isBoss ? 0xdc2626 : 0xef4444,
      roughness: 0.4,
      metalness: 0.1,
      emissive: 0x000000,
    });
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 20), cylMat);
    cyl.position.y = height / 2;
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    root.add(cyl);

    // +Z facing eye strip
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const eye = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.9, 0.16, 0.12), eyeMat);
    eye.position.set(0, height * 0.72, radius * 0.92);
    root.add(eye);

    if (isBoss) {
      const crown = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.85, 0.09, 10, 24),
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.5,
        }),
      );
      crown.rotation.x = Math.PI / 2;
      crown.position.y = height + 0.18;
      root.add(crown);
    }

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 1.15, 18),
      new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.38 }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    root.add(shadow);

    // Attack windup telegraph ring
    const windupRingMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const windupRing = new THREE.Mesh(
      new THREE.RingGeometry(radius * 1.25, radius * 1.75, 24),
      windupRingMat,
    );
    windupRing.rotation.x = -Math.PI / 2;
    windupRing.position.y = 0.035;
    root.add(windupRing);

    return { root, cyl, cylMat, windupRingMat, height, radius };
  }

  // Interactable Gate / Chest / Lab Console
  createInteractableVisual({ kind = 'gate', color = 0x38bdf8 }) {
    const root = new THREE.Group();

    if (kind === 'chest') {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.95, 1.05),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.45, metalness: 0.35 }),
      );
      base.position.y = 0.475;
      base.castShadow = true;
      root.add(base);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(1.56, 0.18, 1.11),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.4 }),
      );
      trim.position.y = 0.82;
      root.add(trim);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.2, 1.4, 28),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      root.add(ring);

      return { root, coreMat: trim.material, ringMat: ring.material };
    }

    if (kind === 'console') {
      const ped = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 1.1, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.2 }),
      );
      ped.position.y = 0.55;
      ped.castShadow = true;
      root.add(ped);

      const screenMat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.65,
      });
      const screen = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.65, 0.14), screenMat);
      screen.position.set(0, 1.35, 0.1);
      screen.rotation.x = -0.35;
      root.add(screen);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.3, 1.5, 28),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.5 }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      root.add(ring);

      return { root, coreMat: screenMat, ringMat: ring.material };
    }

    // Default: Stage Gate Portal (ruin stone arch with crisp emissive veil)
    const pillarGeo = new THREE.BoxGeometry(0.52, 3.65, 0.52);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x4b5c6e, roughness: 0.62, metalness: 0.2 });
    const left = new THREE.Mesh(pillarGeo, pillarMat);
    left.position.set(-1.55, 1.82, 0);
    left.castShadow = true;
    const right = new THREE.Mesh(pillarGeo, pillarMat);
    right.position.set(1.55, 1.82, 0);
    right.castShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.5, 0.66), pillarMat);
    top.position.set(0, 3.7, 0);
    top.castShadow = true;

    const goldCapMat = new THREE.MeshStandardMaterial({
      color: 0xe6b55d,
      emissive: 0xc27b1d,
      emissiveIntensity: 0.3,
      roughness: 0.38,
      metalness: 0.5,
    });
    const capTop = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 0.74), goldCapMat);
    capTop.position.set(0, 3.98, 0);

    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xe11d48,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
    });
    const core = new THREE.Mesh(new THREE.PlaneGeometry(2.58, 3.35), coreMat);
    core.position.set(0, 1.72, 0);
    core.renderOrder = 8;

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xe11d48,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.78, 2.08, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    ring.renderOrder = 8;

    root.add(left, right, top, capTop, core, ring);
    return { root, coreMat, ringMat };
  }

  // Oriented energy seal wall for stage exits & gold shortcut portals (high contrast in sunlit sky)
  createSealWallVisual({ width = 5.0, height = 4.0, color = 0xe11d48, opacity = 0.42 } = {}) {
    const root = new THREE.Group();
    const isGold = color === 0xf59e0b;
    const tunedColor = isGold ? 0xd97706 : 0xe11d48;
    const tunedOpacity = Math.min(0.58, opacity + 0.1);
    const planeMat = new THREE.MeshBasicMaterial({
      color: tunedColor,
      transparent: true,
      opacity: tunedOpacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), planeMat);
    plane.position.y = height * 0.5;
    plane.renderOrder = 8;
    root.add(plane);

    // Subtle crisp vertical rune bars so seals pop cleanly against bright cyan-gold cloudscape
    const barMat = new THREE.MeshBasicMaterial({
      color: isGold ? 0xfef08a : 0xfda4af,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const stride = isGold ? 1.55 : 2.1;
    const count = Math.max(2, Math.floor(width / stride));
    for (let i = 0; i < count; i++) {
      const rx = -width * 0.5 + ((i + 0.5) / count) * width;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, height, 0.09), barMat);
      rib.position.set(rx, height * 0.5, 0);
      rib.renderOrder = 9;
      root.add(rib);
    }

    const frameMat = new THREE.LineBasicMaterial({ color: isGold ? 0xb45309 : 0x9f1239, transparent: true, opacity: 0.95 });
    const frame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(width, height, 0.1)),
      frameMat,
    );
    frame.position.y = height * 0.5;
    frame.renderOrder = 10;
    root.add(frame);

    const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.18, 0.24), barMat);
    bottomBar.position.y = 0.09;
    bottomBar.renderOrder = 9;
    root.add(bottomBar);

    return { root, planeMat, frameMat, barMat };
  }

  // Extract COL_* meshes as a spatial-grid triangle mesh collider (supports slopes & polygons)
  extractCollisionGridFromGLTF(sceneRoot) {
    const triangles = [];
    const va = new THREE.Vector3();
    const vb = new THREE.Vector3();
    const vc = new THREE.Vector3();
    let meshCount = 0;

    sceneRoot.updateMatrixWorld(true);
    sceneRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.name.startsWith('COL_')) return;
      obj.visible = false;
      meshCount++;
      const geo = obj.geometry;
      const pos = geo?.attributes?.position;
      if (!pos) return;
      const idx = geo.index;
      const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
      for (let i = 0; i < triCount; i++) {
        const i0 = idx ? idx.getX(i * 3) : i * 3;
        const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
        const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
        va.fromBufferAttribute(pos, i0).applyMatrix4(obj.matrixWorld);
        vb.fromBufferAttribute(pos, i1).applyMatrix4(obj.matrixWorld);
        vc.fromBufferAttribute(pos, i2).applyMatrix4(obj.matrixWorld);
        const tri = makeTriangle(va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z);
        if (tri) triangles.push(tri);
      }
    });

    return {
      grid: buildCollisionGrid(triangles),
      meshCount,
      triangleCount: triangles.length,
    };
  }

  // Extract COL_* meshes from a future imported world.glb (legacy AABB mode)
  extractCollidersFromGLTF(sceneRoot) {
    const colliders = [];
    const box = new THREE.Box3();
    sceneRoot.traverse((obj) => {
      if (obj.isMesh && obj.name.startsWith('COL_')) {
        obj.visible = false;
        obj.updateWorldMatrix(true, false);
        box.setFromObject(obj);
        colliders.push({
          minX: box.min.x,
          maxX: box.max.x,
          minY: box.min.y,
          maxY: box.max.y,
          minZ: box.min.z,
          maxZ: box.max.z,
          active: true,
        });
      }
    });
    return colliders;
  }
}
