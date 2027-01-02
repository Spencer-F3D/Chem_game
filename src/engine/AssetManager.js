import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { buildCollisionGrid, makeTriangle } from './CollisionGrid.js';

export class AssetManager {
  constructor() {
    this.loader = new GLTFLoader();
    this.manifest = { player: null, enemy: null, boss: null, world: null };
    this.playerGLTF = null;
    this.enemyGLTF = null;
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

    return { root, bodyGroup, cube, cubeMat, slashMesh, slashMat, isGLB: false };
  }

  // Imported GLB Player (Iron Knight, 1.65m base * 1.5 = 2.48m tall, 27-bone rig, 10 animation clips)
  createGLBPlayerVisual(gltf, { modelScale = 1.5 } = {}) {
    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const model = SkeletonUtils.clone(gltf.scene);
    model.scale.setScalar(modelScale);
    const matMap = new Map();
    const flashMats = [];

    model.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      // Prevent SkillF upward leap or wide swings from being clipped by rest-pose bounds
      obj.frustumCulled = false;

      if (obj.material) {
        const srcMats = Array.isArray(obj.material) ? obj.material : [obj.material];
        const nextMats = srcMats.map((src) => {
          let cloned = matMap.get(src);
          if (!cloned) {
            cloned = src.clone();
            if (cloned.isMeshStandardMaterial) {
              // WorldScene runs without a heavy PMREM envMap; attenuate high metalness
              // so brushed cold steel & forged blade catch Hemisphere/Directional light brightly
              if (cloned.metalness > 0.45) {
                cloned.metalness *= 0.45;
              }
              cloned.envMapIntensity = 0.9;
              flashMats.push({
                mat: cloned,
                baseColor: cloned.emissive ? cloned.emissive.getHex() : 0x000000,
                baseIntensity: cloned.emissiveIntensity ?? 0,
              });
            }
            matMap.set(src, cloned);
          }
          return cloned;
        });
        obj.material = Array.isArray(obj.material) ? nextMats : nextMats[0];
      }
    });

    bodyGroup.add(model);

    // Soft radial contact shadow under the knight's boots
    let shadowTex = null;
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      g.addColorStop(0, 'rgba(2, 6, 23, 0.56)');
      g.addColorStop(0.45, 'rgba(2, 6, 23, 0.26)');
      g.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      shadowTex = new THREE.CanvasTexture(c);
    }

    const shadowMat = new THREE.MeshBasicMaterial({
      color: shadowTex ? 0xffffff : 0x020617,
      map: shadowTex,
      transparent: true,
      opacity: shadowTex ? 0.82 : 0.36,
      depthWrite: false,
    });
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.55 * modelScale, 1.55 * modelScale), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    root.add(shadow);

    // Subtle melee slash arc VFX aligned to chest-height horizontal swings
    const slashGeo = new THREE.RingGeometry(0.95 * modelScale, 2.35 * modelScale, 24, 1, -Math.PI * 0.42, Math.PI * 0.84);
    const slashMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const slashMesh = new THREE.Mesh(slashGeo, slashMat);
    slashMesh.rotation.x = -Math.PI / 2;
    slashMesh.rotation.z = -Math.PI / 2;
    slashMesh.position.y = 1.02 * modelScale;
    root.add(slashMesh);

    const mixer = new THREE.AnimationMixer(model);
    const clips = {};
    (gltf.animations || []).forEach((c) => {
      clips[c.name] = c;
    });

    return {
      root,
      bodyGroup,
      model,
      modelScale,
      mixer,
      clips,
      flashMats,
      clonedMaterials: [...matMap.values()],
      shadow,
      shadowMat,
      shadowTex,
      cube: null,
      cubeMat: null,
      slashMesh,
      slashMat,
      isGLB: true,
    };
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

    return { root, cyl, cylMat, windupRingMat, height, radius, isGLB: false };
  }

  // Imported GLB Enemy (Ruin Sentinel, 18-joint rig, 8 animation clips)
  // Default modelScale = 1.45 -> 2.54m tall (~1.54x of 1.65m player height)
  createGLBEnemyVisual(gltf, { isBoss = false, modelScale = 1.45 } = {}) {
    const root = new THREE.Group();
    const model = SkeletonUtils.clone(gltf.scene);
    model.scale.setScalar(modelScale);
    const matMap = new Map();
    const flashMats = [];

    model.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      // Keep animated Windup / DieF launches from popping out due to rest-pose bounds
      obj.frustumCulled = false;

      if (obj.material) {
        const srcMats = Array.isArray(obj.material) ? obj.material : [obj.material];
        const nextMats = srcMats.map((src) => {
          const isCore = src.name === 'Mat_CrimsonCore';
          if (isCore) {
            if (src.isMeshStandardMaterial) {
              src.envMapIntensity = 0.85;
            }
            return src;
          }
          let cloned = matMap.get(src);
          if (!cloned) {
            cloned = src.clone();
            if (cloned.isMeshStandardMaterial) {
              cloned.envMapIntensity = 0.85;
              flashMats.push({
                mat: cloned,
                baseColor: cloned.emissive ? cloned.emissive.getHex() : 0x000000,
                baseIntensity: cloned.emissiveIntensity ?? 0,
              });
            }
            matMap.set(src, cloned);
          }
          return cloned;
        });
        obj.material = Array.isArray(obj.material) ? nextMats : nextMats[0];
      }
    });

    root.add(model);

    const scale = isBoss ? 1.0 : modelScale;
    const radius = isBoss ? 0.92 : Number((0.54 * scale).toFixed(2));
    const height = isBoss ? 2.6 : Number((1.75 * scale).toFixed(2));

    let shadowTex = null;
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      g.addColorStop(0, 'rgba(2, 6, 23, 0.58)');
      g.addColorStop(0.45, 'rgba(2, 6, 23, 0.28)');
      g.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      shadowTex = new THREE.CanvasTexture(c);
    }

    const shadowMat = new THREE.MeshBasicMaterial({
      color: shadowTex ? 0xffffff : 0x020617,
      map: shadowTex,
      transparent: true,
      opacity: shadowTex ? 0.85 : 0.34,
      depthWrite: false,
    });
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(radius * 3.0, radius * 3.0), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    root.add(shadow);

    const mixer = new THREE.AnimationMixer(model);
    const clips = {};
    (gltf.animations || []).forEach((c) => {
      clips[c.name] = c;
    });
    const rootBone = model.getObjectByName('Root') || null;

    return {
      root,
      model,
      modelScale: scale,
      mixer,
      clips,
      rootBone,
      flashMats,
      clonedMaterials: [...matMap.values()],
      shadow,
      shadowMat,
      shadowTex,
      cyl: null,
      cylMat: null,
      windupRingMat: null,
      height,
      radius,
      isGLB: true,
    };
  }

  // Interactable Gate / Chest / Lab Console
  createInteractableVisual({ kind = 'gate', color = 0x38bdf8 }) {
    const root = new THREE.Group();

    if (kind === 'chest') {
      const base = new THREE.Mesh(
        new RoundedBoxGeometry(1.5, 0.95, 1.05, 2, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xa14a0c, roughness: 0.48, metalness: 0.42 }),
      );
      base.position.y = 0.475;
      base.castShadow = true;
      root.add(base);

      const trim = new THREE.Mesh(
        new RoundedBoxGeometry(1.58, 0.2, 1.13, 2, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.36, roughness: 0.3, metalness: 0.78 }),
      );
      trim.position.y = 0.80;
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
        new RoundedBoxGeometry(1.2, 1.1, 0.9, 2, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.56, metalness: 0.26 }),
      );
      ped.position.y = 0.55;
      ped.castShadow = true;
      root.add(ped);

      const screenMat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.65,
      });
      const screen = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.65, 0.14, 2, 0.03), screenMat);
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

    // Default: Stage Gate Portal (beveled basalt arch with brushed-metal trim & glowing veil)
    const pillarGeo = new RoundedBoxGeometry(0.54, 3.65, 0.54, 2, 0.06);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x455667, roughness: 0.66, metalness: 0.14 });
    const plinthGeo = new RoundedBoxGeometry(0.72, 0.28, 0.72, 2, 0.05);
    const leftPlinth = new THREE.Mesh(plinthGeo, pillarMat);
    leftPlinth.position.set(-1.55, 0.14, 0);
    const rightPlinth = new THREE.Mesh(plinthGeo, pillarMat);
    rightPlinth.position.set(1.55, 0.14, 0);

    const left = new THREE.Mesh(pillarGeo, pillarMat);
    left.position.set(-1.55, 1.82, 0);
    left.castShadow = true;
    const right = new THREE.Mesh(pillarGeo, pillarMat);
    right.position.set(1.55, 1.82, 0);
    right.castShadow = true;
    const top = new THREE.Mesh(new RoundedBoxGeometry(3.88, 0.52, 0.68, 2, 0.06), pillarMat);
    top.position.set(0, 3.7, 0);
    top.castShadow = true;

    const goldCapMat = new THREE.MeshStandardMaterial({
      color: 0xe6b55d,
      emissive: 0xc27b1d,
      emissiveIntensity: 0.24,
      roughness: 0.30,
      metalness: 0.78,
    });
    const capTop = new THREE.Mesh(new RoundedBoxGeometry(4.06, 0.16, 0.78, 2, 0.04), goldCapMat);
    capTop.position.set(0, 3.98, 0);
    root.add(leftPlinth, rightPlinth);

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

  // Oriented energy seal wall for stage exits & gold shortcut portals.
  // Renders a soft, borderless feathered GLSL energy veil strictly fitted inside the doorway
  // (no harsh oversized glass slabs, wireframe boxes or vertical stripes!), while physics stays wide/tall.
  createSealWallVisual({
    width = 5.0,
    height = 4.0,
    visualWidth = null,
    visualHeight = null,
    hideVisual = false,
    color = 0xe11d48,
    opacity = 0.42,
    yOffset = 0,
  } = {}) {
    const root = new THREE.Group();
    if (hideVisual) {
      return { root, planeMat: null, timeUniform: null };
    }

    const isGold = color === 0xf59e0b;
    const isEmerald = color === 0x10b981;
    const vw = visualWidth ?? width;
    const vh = visualHeight ?? height;
    const timeUniform = { value: 0 };

    const veilMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: timeUniform,
        uColor: { value: new THREE.Color(isEmerald ? 0x10b981 : isGold ? 0xf59e0b : 0xf43f5e) },
        uHighlight: { value: new THREE.Color(isEmerald ? 0xa7f3d0 : isGold ? 0xffe8a3 : 0xfecdd3) },
        uIsGold: { value: isGold || isEmerald ? 1.0 : 0.0 },
        uOpacity: { value: Math.min(0.66, opacity + (isEmerald ? 0.18 : isGold ? 0.14 : 0.08)) },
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
        uniform vec3 uHighlight;
        uniform float uIsGold;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          // Soft horizontal & vertical edge feathering so the veil dissolves cleanly into mist & stone
          float edgeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
          float edgeTop = uIsGold > 0.5 ? smoothstep(1.0, 0.88, vUv.y) : smoothstep(1.0, 0.35, vUv.y);
          float baseGlow = smoothstep(0.28, 0.0, vUv.y);

          // Gentle drifting energy shimmer & diagonal wave
          float wave1 = sin(vUv.y * 14.0 - uTime * 2.1 + sin(vUv.x * 6.0) * 0.8) * 0.5 + 0.5;
          float wave2 = sin(vUv.x * 10.0 + vUv.y * 5.0 + uTime * 1.15) * 0.5 + 0.5;
          float shimmer = wave1 * 0.55 + wave2 * 0.45;

          vec3 col = mix(uColor, uHighlight, shimmer * 0.45 + baseGlow * 0.42);
          float veil = (0.38 + shimmer * 0.24 + baseGlow * 0.65) * edgeX * edgeTop;
          // Crisp luminous ground threshold line so locked boundaries stay unmistakably readable
          float floorLine = smoothstep(0.045, 0.0, vUv.y) * smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
          float alpha = clamp((veil + floorLine * 0.85) * uOpacity, 0.0, 0.86);
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const plane = new THREE.Mesh(new THREE.PlaneGeometry(vw, vh), veilMat);
    plane.position.y = yOffset + vh * 0.5;
    plane.renderOrder = 8;
    root.add(plane);

    // Subtle slim ground threshold rune bar (flush with floor, never bulky)
    const threshMat = new THREE.MeshBasicMaterial({
      color: isEmerald ? 0x6ee7b7 : isGold ? 0xfcd34d : 0xfb7185,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const thresh = new THREE.Mesh(new THREE.BoxGeometry(vw * 0.94, 0.07, 0.14), threshMat);
    thresh.position.y = yOffset + 0.035;
    thresh.renderOrder = 9;
    root.add(thresh);

    return { root, planeMat: veilMat, timeUniform };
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
