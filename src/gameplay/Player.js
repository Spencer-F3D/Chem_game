import { COMBAT, PHYSICS } from '../config/constants.js';
import { resolveActorVsMesh, resolveActorVsSealWalls } from '../engine/CollisionGrid.js';
import { clampToArena, resolveActorVsBoxes } from '../engine/Physics.js';

const LOOP_ANIMS = new Set(['Idle', 'Run']);

export class Player {
  constructor(visual) {
    this.visual = visual;
    this.mesh = visual.root;
    this.isGLB = !!visual?.isGLB && !!visual?.mixer && !!visual?.clips;
    this.activeAction = null;
    this.activeAnim = '';
    this.reset({ x: 0, y: 0, z: 6 });
  }

  setVisual(visual) {
    const prevMesh = this.mesh;
    if (this.visual?.mixer) {
      this.visual.mixer.stopAllAction();
      if (this.visual.model) this.visual.mixer.uncacheRoot(this.visual.model);
    }
    this.visual = visual;
    this.mesh = visual.root;
    this.isGLB = !!visual?.isGLB && !!visual?.mixer && !!visual?.clips;
    this.activeAction = null;
    this.activeAnim = '';
    if (this.isGLB) {
      this._playAnim('Idle', { fade: 0, speed: 1.0, restart: true });
    }
    this.syncMesh();
    return prevMesh;
  }

  _playAnim(name, { fade = 0.12, speed = 1.0, restart = false, forceOnce = false } = {}) {
    if (!this.isGLB) return;
    const clip = this.visual.clips[name];
    if (!clip) return;

    const sameClip = this.activeAnim === name && this.activeAction;
    if (sameClip && !restart) {
      this.activeAction.setEffectiveTimeScale(speed);
      return;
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
      if (fade > 0) {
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

  _setEmissiveTint(hex, intensity) {
    if (this.isGLB) {
      const list = this.visual.flashMats || [];
      for (let i = 0; i < list.length; i++) {
        const entry = list[i];
        if (!entry.mat?.emissive) continue;
        if (intensity > 0) {
          entry.mat.emissive.setHex(hex);
          entry.mat.emissiveIntensity = intensity;
        } else {
          entry.mat.emissive.setHex(entry.baseColor);
          entry.mat.emissiveIntensity = entry.baseIntensity;
        }
      }
      return;
    }
    if (this.visual?.cubeMat?.emissive) {
      this.visual.cubeMat.emissive.setHex(hex);
      this.visual.cubeMat.emissiveIntensity = intensity;
    }
  }

  updateIdleVisual(dt) {
    if (!this.isGLB) return;
    this._playAnim('Idle', { fade: 0.14, speed: 1.0 });
    this.visual.mixer.update(dt);
  }

  reset(spawn = { x: 0, y: 0, z: 6 }, rotY = Math.PI) {
    this.x = spawn.x;
    this.y = spawn.y;
    this.z = spawn.z;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.rotY = rotY;
    this.grounded = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.fallTimer = 0;

    this.hp = COMBAT.playerMaxHp;
    this.maxHp = COMBAT.playerMaxHp;
    this.hurtIframes = 0;
    this.hurtAnimTimer = 0;

    this.dashTimer = 0;
    this.dashIframes = 0;
    this.dashCooldown = 0;
    this.dashDirX = 0;
    this.dashDirZ = -1;

    this.ultIframes = 0;
    this.skillCooldown = 0;
    this.ultEnergy = 0;
    this.skillAnimName = '';
    this.skillAnimTimer = 0;

    this.comboIndex = 0;
    this.comboResetTimer = 0;
    this.attackTimer = 0;
    this.attackDidHit = false;
    this.attackQueued = false;
    this.attackFollowThroughTimer = 0;

    this.scaleY = 1;
    this.scaleXZ = 1;
    if (this.visual?.slashMat) this.visual.slashMat.opacity = 0;
    this._setEmissiveTint(0x000000, 0);
    if (this.isGLB) {
      this._playAnim('Idle', { fade: 0, speed: 1.0, restart: true });
    }
    this.syncMesh();
  }

  isInvulnerable() {
    return this.hurtIframes > 0 || this.dashIframes > 0 || this.ultIframes > 0;
  }

  addEnergy(amount) {
    this.ultEnergy = Math.min(COMBAT.ultMaxEnergy, this.ultEnergy + amount);
  }

  takeDamage(amount, knockX = 0, knockZ = 0) {
    if (this.isInvulnerable() || this.hp <= 0) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.hurtIframes = COMBAT.playerHurtIframes;
    this.hurtAnimTimer = 0.36;
    this.vx += knockX * 6;
    this.vz += knockZ * 6;
    this.scaleY = 0.78;
    this.scaleXZ = 1.18;
    if (this.isGLB && this.attackTimer <= 0 && this.skillAnimTimer <= 0 && this.dashTimer <= 0) {
      this._playAnim('Hurt', { fade: 0.05, speed: 1.25, restart: true, forceOnce: true });
    }
    return true;
  }

  update(dt, input, cameraYaw, colliders, audio, collisionGrid = null, sealWalls = null) {
    if (this.hurtIframes > 0) this.hurtIframes = Math.max(0, this.hurtIframes - dt);
    if (this.hurtAnimTimer > 0) this.hurtAnimTimer = Math.max(0, this.hurtAnimTimer - dt);
    if (this.dashIframes > 0) this.dashIframes = Math.max(0, this.dashIframes - dt);
    if (this.ultIframes > 0) this.ultIframes = Math.max(0, this.ultIframes - dt);
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.skillCooldown > 0) this.skillCooldown = Math.max(0, this.skillCooldown - dt);
    if (this.skillAnimTimer > 0) {
      this.skillAnimTimer = Math.max(0, this.skillAnimTimer - dt);
      if (this.skillAnimTimer <= 0) this.skillAnimName = '';
    }
    if (this.attackFollowThroughTimer > 0) {
      this.attackFollowThroughTimer = Math.max(0, this.attackFollowThroughTimer - dt);
    }
    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) this.comboIndex = 0;
    }

    // Jump buffer & coyote time
    if (input.consumePress('Space')) {
      this.jumpBufferTimer = PHYSICS.jumpBuffer;
    } else if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.grounded) {
      this.coyoteTimer = PHYSICS.coyoteTime;
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    // Camera-relative movement input (supports both keyboard & analog touch joystick)
    let inX = 0;
    let inZ = 0;
    let len = 0;
    if (typeof input.getMoveVector === 'function') {
      const mv = input.getMoveVector();
      inX = mv.x;
      inZ = mv.z;
      len = mv.len;
    } else {
      if (input.isDown('KeyW') || input.isDown('ArrowUp')) inZ -= 1;
      if (input.isDown('KeyS') || input.isDown('ArrowDown')) inZ += 1;
      if (input.isDown('KeyA') || input.isDown('ArrowLeft')) inX -= 1;
      if (input.isDown('KeyD') || input.isDown('ArrowRight')) inX += 1;
      len = Math.min(1, Math.hypot(inX, inZ));
      if (len > 0) {
        const raw = Math.hypot(inX, inZ);
        inX /= raw;
        inZ /= raw;
      }
    }

    let moveX = 0;
    let moveZ = 0;
    if (len > 0.001) {
      const cos = Math.cos(cameraYaw);
      const sin = Math.sin(cameraYaw);
      moveX = inX * cos + inZ * sin;
      moveZ = -inX * sin + inZ * cos;
    }

    // Dash trigger
    if ((input.consumePress('ShiftLeft') || input.consumePress('ShiftRight')) && this.dashCooldown <= 0 && this.dashTimer <= 0) {
      this.dashTimer = PHYSICS.dashDuration;
      this.dashIframes = PHYSICS.dashIframes;
      this.dashCooldown = PHYSICS.dashCooldown;
      const moveMag = Math.hypot(moveX, moveZ);
      if (moveMag > 0.05) {
        this.dashDirX = moveX / moveMag;
        this.dashDirZ = moveZ / moveMag;
      } else {
        this.dashDirX = Math.sin(this.rotY);
        this.dashDirZ = Math.cos(this.rotY);
      }
      this.rotY = Math.atan2(this.dashDirX, this.dashDirZ);
      this.scaleY = 0.85;
      this.scaleXZ = 1.12;
      this.skillAnimTimer = 0;
      this.skillAnimName = '';
      this.attackFollowThroughTimer = 0;
      if (this.isGLB) {
        this._playAnim('Dash', { fade: 0.05, speed: 2.2, restart: true, forceOnce: true });
      }
      audio?.dash();
    }

    // Horizontal velocity
    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.vx = this.dashDirX * PHYSICS.dashSpeed;
      this.vz = this.dashDirZ * PHYSICS.dashSpeed;
    } else {
      const targetVx = moveX * PHYSICS.moveSpeed;
      const targetVz = moveZ * PHYSICS.moveSpeed;
      const accel = this.grounded
        ? (len > 0 ? PHYSICS.groundAccel : PHYSICS.groundDecel)
        : PHYSICS.airAccel;
      const step = accel * dt;
      const dvx = targetVx - this.vx;
      const dvz = targetVz - this.vz;
      const dLen = Math.hypot(dvx, dvz);
      if (dLen <= step) {
        this.vx = targetVx;
        this.vz = targetVz;
      } else {
        this.vx += (dvx / dLen) * step;
        this.vz += (dvz / dLen) * step;
      }

      if (len > 0 && this.attackTimer <= 0) {
        const desiredRot = Math.atan2(moveX, moveZ);
        let diff = desiredRot - this.rotY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.rotY += diff * Math.min(1, dt * 16);
      }
    }

    // Jump execution
    let justJumped = false;
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = PHYSICS.jumpSpeed;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.scaleY = 1.24;
      this.scaleXZ = 0.86;
      justJumped = true;
      if (this.isGLB && this.attackTimer <= 0 && this.skillAnimTimer <= 0 && this.dashTimer <= 0) {
        this._playAnim('Jump', { fade: 0.06, speed: 1.05, restart: true, forceOnce: true });
      }
      audio?.jump();
    }

    // Variable jump height cut when Space released early
    if (!input.isDown('Space') && this.vy > 4.5) {
      this.vy *= Math.pow(0.45, dt * 10);
    }

    // Gravity
    const gravMul = this.vy < 0 ? PHYSICS.fallGravityMul : 1.0;
    this.vy += PHYSICS.gravity * gravMul * dt;

    // Integrate & collide
    const wasGrounded = this.grounded;
    const prevX = this.x;
    const prevZ = this.z;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.z += this.vz * dt;

    const col = collisionGrid
      ? resolveActorVsMesh(this, collisionGrid, PHYSICS.playerRadius, PHYSICS.playerHeight, PHYSICS.stepHeight, wasGrounded)
      : resolveActorVsBoxes(this, colliders, PHYSICS.playerRadius, PHYSICS.playerHeight, 0.28);
    this.grounded = col.grounded;
    if (sealWalls && sealWalls.length > 0) {
      resolveActorVsSealWalls(this, sealWalls, PHYSICS.playerRadius, PHYSICS.playerHeight, prevX, prevZ);
    }
    if (!collisionGrid) {
      clampToArena(this, PHYSICS.arenaBounds, PHYSICS.playerRadius);
    }

    // Track continuous descending time for natural fall death/respawn on elevated maps
    if (collisionGrid) {
      if (!this.grounded && this.vy < 0) {
        this.fallTimer += dt;
      } else {
        this.fallTimer = 0;
      }
    } else {
      this.fallTimer = 0;
    }

    if (!wasGrounded && this.grounded) {
      this.scaleY = 0.8;
      this.scaleXZ = 1.15;
      audio?.land();
    }

    // Melee 3-hit combo attack
    if (input.consumeAttack()) {
      if (this.attackTimer <= 0) {
        this._startAttack(audio);
      } else {
        this.attackQueued = true;
      }
    }

    let attackHitWindow = null;
    if (this.attackTimer > 0) {
      const total = COMBAT.attackWindup + COMBAT.attackActive + COMBAT.attackRecovery;
      const elapsed = total - this.attackTimer;
      if (!this.attackDidHit && elapsed >= COMBAT.attackWindup && elapsed <= COMBAT.attackWindup + COMBAT.attackActive) {
        this.attackDidHit = true;
        attackHitWindow = {
          damage: COMBAT.comboDamages[this.comboIndex],
          comboStep: this.comboIndex,
          heavy: this.comboIndex === 2,
        };
      }
      // Slash visual fade
      const slashProg = Math.max(0, 1 - elapsed / (COMBAT.attackWindup + COMBAT.attackActive + 0.08));
      this.visual.slashMat.opacity = slashProg * 0.85;
      this.visual.slashMesh.rotation.z = -Math.PI / 2 + (this.comboIndex % 2 === 0 ? 0.35 : -0.35) * (1 - slashProg);

      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.visual.slashMat.opacity = 0;
        const finishedStep = this.comboIndex;
        this.comboIndex = (this.comboIndex + 1) % 3;
        this.comboResetTimer = COMBAT.comboWindow;
        if (this.attackQueued) {
          this.attackQueued = false;
          this._startAttack(audio);
        } else if (finishedStep === 2 && this.isGLB) {
          this.attackFollowThroughTimer = 0.14;
        }
      }
    }

    // Skill trigger (Q / K)
    let skillCast = null;
    if ((input.consumePress('KeyQ') || input.consumePress('KeyK')) && this.skillCooldown <= 0) {
      this.skillCooldown = COMBAT.skillCooldown;
      this.addEnergy(COMBAT.skillEnergyGain);
      this.scaleY = 0.78;
      this.scaleXZ = 1.25;
      this.attackFollowThroughTimer = 0;
      this.skillAnimName = 'SkillQ';
      this.skillAnimTimer = 0.62;
      if (this.isGLB) {
        this._playAnim('SkillQ', { fade: 0.06, speed: 1.48, restart: true, forceOnce: true });
      }
      audio?.skill();
      skillCast = {
        damage: COMBAT.skillDamage,
        radius: COMBAT.skillRadius,
        knockback: COMBAT.skillKnockback,
      };
    }

    // Ultimate trigger (F)
    let ultCast = null;
    if (input.consumePress('KeyF') && this.ultEnergy >= COMBAT.ultMaxEnergy) {
      this.ultEnergy = 0;
      this.ultIframes = COMBAT.ultIframes;
      this.hp = Math.min(this.maxHp, this.hp + COMBAT.ultHeal);
      this.scaleY = 1.35;
      this.scaleXZ = 0.85;
      this.attackFollowThroughTimer = 0;
      this.skillAnimName = 'SkillF';
      this.skillAnimTimer = 0.96;
      if (this.isGLB) {
        this._playAnim('SkillF', { fade: 0.06, speed: 1.42, restart: true, forceOnce: true });
      }
      audio?.ultimate();
      ultCast = {
        damage: COMBAT.ultDamage,
        radius: COMBAT.ultRadius,
        knockback: COMBAT.ultKnockback,
        heal: COMBAT.ultHeal,
      };
    }

    // Squash & stretch recovery (whitebox only; GLB uses skeletal animations)
    this.scaleY += (1 - this.scaleY) * Math.min(1, dt * 14);
    this.scaleXZ += (1 - this.scaleXZ) * Math.min(1, dt * 14);

    // Drive GLB 10-clip animation state machine
    if (this.isGLB) {
      const horizSpeed = Math.hypot(this.vx, this.vz);
      if (this.skillAnimTimer > 0 && this.skillAnimName) {
        const spd = this.skillAnimName === 'SkillF' ? 1.42 : 1.48;
        this._playAnim(this.skillAnimName, { fade: 0.06, speed: spd, forceOnce: true });
      } else if (this.attackTimer > 0) {
        const atkName = `Attack${this.comboIndex + 1}`;
        const atkSpeed = this.comboIndex === 2 ? 2.2 : 1.75;
        this._playAnim(atkName, { fade: 0.04, speed: atkSpeed, forceOnce: true });
      } else if (this.dashTimer > 0) {
        this._playAnim('Dash', { fade: 0.05, speed: 2.2, forceOnce: true });
      } else if (this.hurtAnimTimer > 0) {
        this._playAnim('Hurt', { fade: 0.05, speed: 1.25, forceOnce: true });
      } else if (this.attackFollowThroughTimer > 0 && len < 0.05 && this.grounded) {
        this._playAnim('Attack3', { fade: 0.04, speed: 2.2, forceOnce: true });
      } else if (!this.grounded) {
        if (!justJumped) {
          this._playAnim('Jump', { fade: 0.08, speed: 1.05, forceOnce: true });
        }
      } else if (horizSpeed > 0.45) {
        const runSpeed = Math.max(0.75, Math.min(1.25, horizSpeed / PHYSICS.moveSpeed));
        this._playAnim('Run', { fade: 0.1, speed: runSpeed });
      } else {
        this._playAnim('Idle', { fade: 0.14, speed: 1.0 });
      }
      this.visual.mixer.update(dt);
    }

    // Visual flash on i-frames / dash / ultimate
    if (this.ultIframes > 0) {
      this._setEmissiveTint(0xfbbf24, this.isGLB ? 0.36 : 0.9);
    } else if (this.dashTimer > 0) {
      this._setEmissiveTint(0x0284c7, this.isGLB ? 0.32 : 0.8);
    } else if (this.hurtIframes > 0 && Math.floor(this.hurtIframes * 20) % 2 === 0) {
      this._setEmissiveTint(0xf43f5e, this.isGLB ? 0.42 : 0.7);
    } else {
      this._setEmissiveTint(0x000000, 0);
    }

    this.syncMesh();
    return { normalHit: attackHitWindow, skillCast, ultCast };
  }

  _startAttack(audio) {
    this.attackTimer = COMBAT.attackWindup + COMBAT.attackActive + COMBAT.attackRecovery;
    this.attackDidHit = false;
    this.skillAnimTimer = 0;
    this.skillAnimName = '';
    this.attackFollowThroughTimer = 0;
    // Small forward lunge
    this.vx += Math.sin(this.rotY) * 4.5;
    this.vz += Math.cos(this.rotY) * 4.5;
    this.scaleY = 0.9;
    this.scaleXZ = 1.1;
    if (this.isGLB) {
      const atkName = `Attack${this.comboIndex + 1}`;
      const atkSpeed = this.comboIndex === 2 ? 2.2 : 1.75;
      this._playAnim(atkName, { fade: 0.04, speed: atkSpeed, restart: true, forceOnce: true });
    }
    audio?.slash(this.comboIndex);
  }

  syncMesh() {
    this.mesh.position.set(this.x, this.y, this.z);
    this.mesh.rotation.y = this.rotY;
    if (this.isGLB) {
      this.visual.bodyGroup.scale.set(1, 1, 1);
    } else if (this.visual?.bodyGroup) {
      this.visual.bodyGroup.scale.set(this.scaleXZ, this.scaleY, this.scaleXZ);
    }
  }
}
