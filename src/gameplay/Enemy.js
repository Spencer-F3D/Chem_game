import { COMBAT, PHYSICS } from '../config/constants.js';
import { resolveActorVsMesh } from '../engine/CollisionGrid.js';
import { clampToArena, resolveActorVsBoxes } from '../engine/Physics.js';

export class Enemy {
  constructor(def, visual) {
    this.id = def.id;
    this.isBoss = !!def.isBoss;
    this.visual = visual;
    this.mesh = visual.root;
    this.radius = visual.radius;
    this.height = visual.height;

    this.spawnX = def.x;
    this.spawnY = def.y ?? 0;
    this.spawnZ = def.z;
    this.x = def.x;
    this.y = def.y ?? 0;
    this.z = def.z;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.rotY = 0;
    this.grounded = true;
    this.arenaCenter = def.arenaCenter || null;
    this.arenaRadius = def.arenaRadius || 0;

    this.maxHp = def.hp || (this.isBoss ? 180 : 70);
    this.hp = this.maxHp;
    this.alive = true;

    this.state = 'patrol'; // patrol | chase | windup | recover
    this.stateTimer = 0;
    this.hitFlash = 0;
    this.patrolAngle = Math.random() * Math.PI * 2;
    this.attackCooldown = 0.4;
    this.syncMesh();
  }

  takeDamage(amount, knockDirX, knockDirZ) {
    if (!this.alive) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.hitFlash = 0.14;
    const kb = this.isBoss ? COMBAT.knockbackSpeed * 0.45 : COMBAT.knockbackSpeed;
    this.vx = knockDirX * kb;
    this.vz = knockDirZ * kb;
    if (this.state !== 'windup') {
      this.state = 'recover';
      this.stateTimer = 0.22;
    }
    if (this.hp <= 0) {
      this.alive = false;
      this.mesh.visible = false;
      return true;
    }
    return false;
  }

  update(dt, player, colliders, collisionGrid = null) {
    if (!this.alive) return null;

    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
    if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dt);

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dz = player.z - this.z;
    const dist = Math.hypot(dx, dz);
    const sameLayer = Math.abs(dy) < 4.5;
    const aggro = this.isBoss ? 22 : 16;
    const strikeDist = this.isBoss ? 2.6 : 1.95;

    let hitPlayer = null;

    if (this.state === 'recover') {
      this.stateTimer -= dt;
      this.vx *= Math.pow(0.05, dt);
      this.vz *= Math.pow(0.05, dt);
      if (this.stateTimer <= 0) this.state = 'chase';
    } else if (this.state === 'windup') {
      this.stateTimer -= dt;
      this.vx *= Math.pow(0.02, dt);
      this.vz *= Math.pow(0.02, dt);
      if (dist > 0.01) this.rotY = Math.atan2(dx, dz);
      if (this.stateTimer <= 0) {
        // Lunge & check hit
        if (dist <= strikeDist + 0.65 && Math.abs(dy) < 1.8) {
          const nx = dist > 0.01 ? dx / dist : 0;
          const nz = dist > 0.01 ? dz / dist : 1;
          hitPlayer = { damage: this.isBoss ? 18 : 12, nx, nz };
        }
        this.vx = Math.sin(this.rotY) * 6.5;
        this.vz = Math.cos(this.rotY) * 6.5;
        this.state = 'recover';
        this.stateTimer = this.isBoss ? 0.65 : 0.75;
        this.attackCooldown = this.isBoss ? 0.9 : 1.1;
      }
    } else if (dist < aggro && sameLayer) {
      this.state = 'chase';
      if (dist > 0.01) this.rotY = Math.atan2(dx, dz);
      if (dist <= strikeDist && this.attackCooldown <= 0) {
        this.state = 'windup';
        this.stateTimer = this.isBoss ? 0.42 : 0.48;
      } else if (dist > strikeDist * 0.75) {
        const spd = this.isBoss ? 4.3 : 3.7;
        this.vx = (dx / dist) * spd;
        this.vz = (dz / dist) * spd;
      } else {
        this.vx *= 0.8;
        this.vz *= 0.8;
      }
    } else {
      this.state = 'patrol';
      this.patrolAngle += dt * 0.8;
      const targetX = this.spawnX + Math.cos(this.patrolAngle) * 2.2;
      const targetZ = this.spawnZ + Math.sin(this.patrolAngle) * 2.2;
      const pdx = targetX - this.x;
      const pdz = targetZ - this.z;
      const pDist = Math.hypot(pdx, pdz);
      if (pDist > 0.2) {
        this.vx = (pdx / pDist) * 1.8;
        this.vz = (pdz / pDist) * 1.8;
        this.rotY = Math.atan2(pdx, pdz);
      }
    }

    // Gravity & collision
    this.vy += PHYSICS.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.z += this.vz * dt;
    if (collisionGrid) {
      const col = resolveActorVsMesh(this, collisionGrid, this.radius, this.height, PHYSICS.stepHeight, this.grounded);
      this.grounded = col.grounded;
      // Keep enemies leashed within their own platform so they don't walk off cliffs
      if (this.arenaCenter && this.arenaRadius > 0) {
        const cx = this.x - this.arenaCenter[0];
        const cz = this.z - this.arenaCenter[1];
        const cDist = Math.hypot(cx, cz);
        if (cDist > this.arenaRadius) {
          this.x = this.arenaCenter[0] + (cx / cDist) * this.arenaRadius;
          this.z = this.arenaCenter[1] + (cz / cDist) * this.arenaRadius;
        }
      }
      if (this.y < this.spawnY - 6) {
        this.x = this.spawnX;
        this.y = this.spawnY + 0.5;
        this.z = this.spawnZ;
        this.vx = 0;
        this.vy = 0;
        this.vz = 0;
      }
    } else {
      resolveActorVsBoxes(this, colliders, this.radius, this.height, 0.28);
      clampToArena(this, PHYSICS.arenaBounds, this.radius);
    }

    // Visual material states: hit flash > windup telegraph > normal
    if (this.hitFlash > 0) {
      this.visual.cylMat.emissive.setHex(0xffffff);
      this.visual.cylMat.emissiveIntensity = 0.85;
      if (this.visual.windupRingMat) this.visual.windupRingMat.opacity = 0;
      this.visual.cyl.scale.set(1, 1, 1);
    } else if (this.state === 'windup') {
      this.visual.cylMat.emissive.setHex(0xf97316);
      this.visual.cylMat.emissiveIntensity = 0.75;
      if (this.visual.windupRingMat) this.visual.windupRingMat.opacity = 0.75;
      this.visual.cyl.scale.set(1.08, 0.9, 1.08);
    } else {
      this.visual.cylMat.emissive.setHex(0x000000);
      this.visual.cylMat.emissiveIntensity = 0;
      if (this.visual.windupRingMat) this.visual.windupRingMat.opacity = 0;
      this.visual.cyl.scale.set(1, 1, 1);
    }

    this.syncMesh();
    return hitPlayer;
  }

  syncMesh() {
    this.mesh.position.set(this.x, this.y, this.z);
    this.mesh.rotation.y = this.rotY;
  }
}
