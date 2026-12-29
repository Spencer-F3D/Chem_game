import * as THREE from 'three';

export class WorldScene {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.assets = assets;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1220);
    this.scene.fog = new THREE.FogExp2(0x0b1220, 0.0042);

    this.camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 450);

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

    window.addEventListener('resize', () => this.resize());
  }

  _setupLights() {
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.95);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xffffff, 1.25);
    dir.position.set(55, 92, 48);
    dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);
    dir.shadow.camera.near = 5;
    dir.shadow.camera.far = 280;
    dir.shadow.camera.left = -110;
    dir.shadow.camera.right = 110;
    dir.shadow.camera.top = 110;
    dir.shadow.camera.bottom = -110;
    dir.shadow.bias = -0.0006;
    this.scene.add(dir);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.42);
    rim.position.set(-70, 42, -65);
    this.scene.add(rim);
  }

  _setupFloor() {
    // Matte dark floor plane (hidden when world.glb is active)
    this.whiteboxFloorGroup = new THREE.Group();
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 220),
      new THREE.MeshStandardMaterial({ color: 0x111a2c, roughness: 0.92, metalness: 0.05 }),
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(0, 0, -52);
    plane.receiveShadow = true;
    this.whiteboxFloorGroup.add(plane);

    // Crisp 2m grid
    const grid = new THREE.GridHelper(160, 80, 0x334155, 0x1e293b);
    grid.position.set(0, 0.015, -52);
    this.whiteboxFloorGroup.add(grid);
    this.scene.add(this.whiteboxFloorGroup);
  }

  setWorldGLTF(gltfScene) {
    this.worldModelGroup.clear();
    this.staticGroup.clear();
    if (this.whiteboxFloorGroup) this.whiteboxFloorGroup.visible = false;

    this.scene.background = new THREE.Color(0x0d1526);
    this.scene.fog = new THREE.FogExp2(0x0d1526, 0.0028);

    gltfScene.traverse((obj) => {
      if (!obj.isMesh) return;
      if (obj.name.startsWith('COL_')) {
        obj.visible = false;
        return;
      }
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) {
            m.map.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
          }
        });
      }
    });

    this.worldModelGroup.add(gltfScene);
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
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.16, 0.16),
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
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.65, 1.0, 36), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    this.fxGroup.add(mesh);
    this.shockwaves.push({ mesh, mat, maxRadius, life: duration, maxLife: duration });
  }

  updateFX(dt) {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.fxGroup.remove(sw.mesh);
        sw.mesh.geometry.dispose();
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
        s.mesh.geometry.dispose();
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
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
