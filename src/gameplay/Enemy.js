import { COMBAT, PHYSICS } from '../config/constants.js';
import { resolveActorVsMesh } from '../engine/CollisionGrid.js';
import { clampToArena, resolveActorVsBoxes } from '../engine/Physics.js';

const LOOP_ANIMS = new Set(['Idle', 'Chase']);
const RETREAT_ANIMS = new Set(['Hurt', 'HurtQ']);

export class Enemy {
  constructor(def, visual) {
    this.id = def.id;
    this.isBoss = !!def.isBoss;
    this.visual = visual;
    this.mesh = visual.root;
    this.radius = visual.radius;
    this.height = visual.height;
    this.modelScale = visual.modelScale ?? 1.0;
    this.isGLB = !!visual.isGLB && !!visual.mixer && !!visual.clips;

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

    this.state = 'patrol'; // patrol | chase | windup | attack | recover | hurt | hurt_q | dying | dead
    this.stateTimer = 0;
    this.attackDidHit = false;
    this.deathTimer = 0;
    this.deathHoldDuration = 2.35;
    this.hitFlash = 0;
    this.patrolAngle = Math.random() * Math.PI * 2;
    this.attackCooldown = 0.4;
    this.lastColliders = [];
    this.lastCollisionGrid = null;

    this.activeAction = null;
    this.activeAnim = '';
    if (this.isGLB) {
      this._playAnim('Idle', { fade: 0, speed: 1.0 });
    }
    this.syncMesh();
  }

  _resetRootBone() {
    const rb = this.visual.rootBone;
    if (!rb) return;
    rb.position.set(0, 0, 0);
    rb.quaternion.identity();
  }

  _commitRootMotion(colliders = this.lastColliders, collisionGrid = this.lastCollisionGrid) {
    const rb = this.visual.rootBone;
    if (!rb) return;
    const rx = rb.position.x * this.modelScale;
    const rz = rb.position.z * this.modelScale;
    if (Math.abs(rx) > 1e-4 || Math.abs(rz) > 1e-4) {
      const cosY = Math.cos(this.rotY);
      const sinY = Math.sin(this.rotY);
      this.x += rx * cosY + rz * sinY;
      this.z += -rx * sinY + rz * cosY;

      if (collisionGrid) {
        resolveActorVsMesh(this, collisionGrid, this.radius, this.height, PHYSICS.stepHeight, this.grounded);
        this._clampToArenaCircle();
      } else if (colliders) {
        resolveActorVsBoxes(this, colliders, this.radius, this.height, 0.28);
        clampToArena(this, PHYSICS.arenaBounds, this.radius);
      }
    }
    this._resetRootBone();
  }

  _clampToArenaCircle() {
    if (this.arenaCenter && this.arenaRadius > 0) {
      const cx = this.x - this.arenaCenter[0];
      const cz = this.z - this.arenaCenter[1];
      const cDist = Math.hypot(cx, cz);
      if (cDist > this.arenaRadius) {
        this.x = this.arenaCenter[0] + (cx / cDist) * this.arenaRadius;
        this.z = this.arenaCenter[1] + (cz / cDist) * this.arenaRadius;
      }
    }
  }

  _playAnim(name, { fade = 0.14, speed = 1.0, restart = false, forceOnce = false } = {}) {
    if (!this.isGLB) return;
    const clip = this.visual.clips[name];
    if (!clip) return;

    const sameClip = this.activeAnim === name && this.activeAction;
    if (sameClip && !restart) {
      this.activeAction.setEffectiveTimeScale(speed);
      return;
    }

    const leavingRetreat = RETREAT_ANIMS.has(this.activeAnim) && !this._isDeathAnim(name);
    if (leavingRetreat) {
      this._commitRootMotion();
    }

    const next = this.visual.mixer.clipAction(clip);
    const shouldLoop = !forceOnce && LOOP_ANIMS.has(name);
    next.setLoop(shouldLoop ? 2201 : 2200, shouldLoop ? Infinity : 1); // LoopRepeat = 2201, LoopOnce = 2200
    next.clampWhenFinished = !shouldLoop;
    next.setEffectiveTimeScale(speed);
    next.setEffectiveWeight(1.0);
    next.enabled = true;
    next.reset();

    if (this.activeAction && this.activeAction !== next) {
      if (leavingRetreat || this._isDeathAnim(name)) {
        this.activeAction.stop();
      } else if (fade > 0) {
        this.activeAction.crossFadeTo(next, fade, false);
      } else {
        this.activeAction.stop();
      }
    } else if (sameClip && restart) {
      this.activeAction.stop();
    }

    next.play();
    this.activeAction = next;
    this.activeAnim = name;
  }

  _isDeathAnim(name) {
    return name === 'Die' || name === 'DieF';
  }

  _setHitFlashVisual(active) {
    if (this.isGLB) {
      const list = this.visual.flashMats || [];
      for (let i = 0; i < list.length; i++) {
        const entry = list[i];
        if (!entry.mat?.emissive) continue;
        if (active) {
          entry.mat.emissive.setHex(0xffffff);
          entry.mat.emissiveIntensity = 0.72;
        } else {
          entry.mat.emissive.setHex(entry.baseColor);
          entry.mat.emissiveIntensity = entry.baseIntensity;
        }
      }
      return;
    }

    if (active) {
      this.visual.cylMat.emissive.setHex(0xffffff);
      this.visual.cylMat.emissiveIntensity = 0.85;
      if (this.visual.windupRingMat) this.visual.windupRingMat.opacity = 0;
      this.visual.cyl.scale.set(1, 1, 1);
    }
  }

  takeDamage(amount, knockDirX, knockDirZ, hitType = 'normal') {
    if (!this.alive) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.hitFlash = 0.14;

    if (this.hp <= 0) {
      this.alive = false;
      this._setHitFlashVisual(false);
      if (this.isGLB) {
        // Face away from the incoming knockback vector so Die / DieF falls away from the player
        if (Math.hypot(knockDirX, knockDirZ) > 0.01) {
          this.rotY = Math.atan2(-knockDirX, -knockDirZ);
        }
        const useDieF = hitType === 'ult' && !!this.visual.clips.DieF;
        const clipName = useDieF ? 'DieF' : (this.visual.clips.Die ? 'Die' : null);
        if (clipName) {
          this.state = 'dying';
          this.deathTimer = 0;
          const dur = this.visual.clips[clipName].duration || (useDieF ? 1.65 : 1.25);
          this.deathHoldDuration = dur + (useDieF ? 1.2 : 1.1);
          this._playAnim(clipName, { fade: 0.05, speed: 1.0, restart: true, forceOnce: true });
          if (this.visual.shadowMat) {
            this.visual.shadowMat.opacity = useDieF ? 0.0 : 0.22;
          }
          this.syncMesh();
          return true;
        }
      }
      this.state = 'dead';
      this.mesh.visible = false;
      return true;
    }

    if (this.isGLB) {
      const canStaggerSkill = hitType === 'skill' && !!this.visual.clips.HurtQ;
      const canStaggerNormal = hitType !== 'skill' && this.state !== 'windup' && this.state !== 'attack' && !!this.visual.clips.Hurt;

      if (canStaggerSkill || canStaggerNormal) {
        // Commit any in-progress retreat before starting a fresh stagger step
        if (RETREAT_ANIMS.has(this.activeAnim)) {
          this._commitRootMotion();
        }
        if (Math.hypot(knockDirX, knockDirZ) > 0.01) {
          this.rotY = Math.atan2(-knockDirX, -knockDirZ);
        }
        // Let Root Motion drive the exact backward step distance without double velocity knockback
        this.vx = 0;
        this.vz = 0;
        if (canStaggerSkill) {
          this.state = 'hurt_q';
          this.stateTimer = this.visual.clips.HurtQ.duration || 2.0;
          this._playAnim('HurtQ', { fade: 0.06, speed: 1.0, restart: true, forceOnce: true });
        } else {
          this.state = 'hurt';
          this.stateTimer = this.visual.clips.Hurt.duration || 1.0;
          this._playAnim('Hurt', { fade: 0.06, speed: 1.0, restart: true, forceOnce: true });
        }
        this.syncMesh();
      }
      return false;
    }

    // Legacy whitebox knockback & brief recover
    const kb = this.isBoss ? COMBAT.knockbackSpeed * 0.45 : COMBAT.knockbackSpeed;
    this.vx = knockDirX * kb;
    this.vz = knockDirZ * kb;
    if (this.state !== 'windup') {
      this.state = 'recover';
      this.stateTimer = 0.22;
    }
    return false;
  }

  updateDeath(dt) {
    if (this.alive || this.state !== 'dying' || !this.isGLB) return;
    this.deathTimer += dt;
    this.visual.mixer.update(dt);
    if (this.hitFlash > 0) {
      this.hitFlash = Math.max(0, this.hitFlash - dt);
      if (this.hitFlash <= 0) this._setHitFlashVisual(false);
    }
    if (this.deathTimer >= this.deathHoldDuration) {
      this.mesh.visible = false;
      this.state = 'dead';
    }
  }

  update(dt, player, colliders, collisionGrid = null) {
    if (!this.alive) return null;

    this.lastColliders = colliders;
    this.lastCollisionGrid = collisionGrid;

    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
    if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dt);

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dz = player.z - this.z;
    const dist = Math.hypot(dx, dz);
    const sameLayer = Math.abs(dy) < 4.5;
    const aggro = this.isBoss ? 22 : 16;
    const strikeDist = this.isBoss ? 2.6 : (this.isGLB ? 2.35 : 1.95);

    let hitPlayer = null;
    let desiredAnim = 'Idle';
    let animSpeed = 1.0;

    if (this.state === 'hurt' || this.state === 'hurt_q') {
      this.stateTimer -= dt;
      this.vx = 0;
      this.vz = 0;
      desiredAnim = this.state === 'hurt_q' ? 'HurtQ' : 'Hurt';
      if (this.stateTimer <= 0) {
        this._commitRootMotion(colliders, collisionGrid);
        this.state = 'chase';
        desiredAnim = dist < aggro && sameLayer ? 'Chase' : 'Idle';
      }
    } else if (this.state === 'attack') {
      // GLB-only melee swing state aligned with the Attack clip (impact at t ≈ 0.15s)
      this.stateTimer -= dt;
      const clipDur = this.visual.clips?.Attack?.duration || 0.65;
      const elapsed = clipDur - this.stateTimer;
      desiredAnim = 'Attack';
      this.vx *= Math.pow(0.04, dt);
      this.vz *= Math.pow(0.04, dt);
      if (!this.attackDidHit && elapsed >= 0.15) {
        this.attackDidHit = true;
        if (dist <= strikeDist + 0.72 && Math.abs(dy) < 1.9) {
          const nx = dist > 0.01 ? dx / dist : Math.sin(this.rotY);
          const nz = dist > 0.01 ? dz / dist : Math.cos(this.rotY);
          hitPlayer = { damage: this.isBoss ? 18 : 12, nx, nz };
        }
        this.vx = Math.sin(this.rotY) * 5.2;
        this.vz = Math.cos(this.rotY) * 5.2;
      }
      if (this.stateTimer <= 0) {
        this.state = 'recover';
        this.stateTimer = 0.25;
        this.attackCooldown = 1.05;
        desiredAnim = 'Idle';
      }
    } else if (this.state === 'recover') {
      this.stateTimer -= dt;
      this.vx *= Math.pow(0.05, dt);
      this.vz *= Math.pow(0.05, dt);
      desiredAnim = 'Idle';
      if (this.stateTimer <= 0) this.state = 'chase';
    } else if (this.state === 'windup') {
      this.stateTimer -= dt;
      this.vx *= Math.pow(0.02, dt);
      this.vz *= Math.pow(0.02, dt);
      if (dist > 0.01) this.rotY = Math.atan2(dx, dz);
      desiredAnim = 'Windup';
      animSpeed = 1.2;
      if (this.stateTimer <= 0) {
        if (this.isGLB && this.visual.clips.Attack) {
          this.state = 'attack';
          this.attackDidHit = false;
          this.stateTimer = this.visual.clips.Attack.duration || 0.65;
          desiredAnim = 'Attack';
          animSpeed = 1.0;
        } else {
          // Legacy whitebox instant lunge at end of windup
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
      }
    } else if (dist < aggro && sameLayer) {
      this.state = 'chase';
      if (dist > 0.01) this.rotY = Math.atan2(dx, dz);
      if (dist <= strikeDist && this.attackCooldown <= 0) {
        this.state = 'windup';
        if (this.isGLB && this.visual.clips.Windup) {
          this.stateTimer = (this.visual.clips.Windup.duration || 0.75) / 1.2;
          desiredAnim = 'Windup';
          animSpeed = 1.2;
        } else {
          this.stateTimer = this.isBoss ? 0.42 : 0.48;
        }
      } else if (dist > strikeDist * 0.75) {
        const spd = this.isBoss ? 4.3 : 3.7;
        this.vx = (dx / dist) * spd;
        this.vz = (dz / dist) * spd;
        desiredAnim = 'Chase';
      } else {
        this.vx *= 0.8;
        this.vz *= 0.8;
        desiredAnim = 'Idle';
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
        desiredAnim = 'Chase';
        animSpeed = 0.55;
      } else {
        this.vx *= 0.8;
        this.vz *= 0.8;
        desiredAnim = 'Idle';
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
      this._clampToArenaCircle();
      if (this.y < this.spawnY - 6) {
        this._resetRootBone();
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

    // Drive GLB animation mixer & material flash
    if (this.isGLB) {
      const fade = (this.activeAnim === 'Windup' && desiredAnim === 'Attack') ? 0.02 : 0.14;
      this._playAnim(desiredAnim, { fade, speed: animSpeed });
      this.visual.mixer.update(dt);
      this._setHitFlashVisual(this.hitFlash > 0);
    } else if (this.hitFlash > 0) {
      this._setHitFlashVisual(true);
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
    if (this.isGLB && this.visual.shadow && this.visual.rootBone) {
      this.visual.shadow.position.x = this.visual.rootBone.position.x * this.modelScale;
      this.visual.shadow.position.z = this.visual.rootBone.position.z * this.modelScale;
    }
  }
}
