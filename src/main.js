import './styles/main.css';
import * as THREE from 'three';
import { COMBAT, PHYSICS, SCORING } from './config/constants.js';
import { t } from './config/i18n.js';
import { ARENA_BLOCKS, SANDBOX_STATIONS, STAGE_BARRIERS, STAGES, WORLD_MAP_LAYOUT } from './data/stages.js';
import { AssetManager } from './engine/AssetManager.js';
import { SoundFX } from './engine/Audio.js';
import { CameraRig } from './engine/CameraRig.js';
import { ARENA_ZONES, findActiveArenaIndex } from './engine/EnvironmentArt.js';
import {
  isEffectivelyFullscreen,
  isFullscreenSupported,
  isPortraitViewport,
  isStandaloneMode,
  lockLandscapeSafe,
  onFullscreenChange,
  onOrientationChange,
  requestFullscreenSafe,
  shouldEnforceFullscreen,
} from './engine/Fullscreen.js';
import { InputManager } from './engine/Input.js';
import { resolveCircleVsCircle } from './engine/Physics.js';
import { WorldScene } from './engine/WorldScene.js';
import { Enemy } from './gameplay/Enemy.js';
import { GameState } from './gameplay/GameState.js';
import { Player } from './gameplay/Player.js';
import { TutorialGuide } from './gameplay/TutorialGuide.js';
import { DotCrossModal } from './ui/DotCrossModal.js';
import { HudUI } from './ui/HudUI.js';
import { OverlayUI } from './ui/OverlayUI.js';
import { QuizModal } from './ui/QuizModal.js';
import { TouchControlsUI } from './ui/TouchControlsUI.js';

class BondQuestApp {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.state = new GameState();
    this.audio = new SoundFX(this.state.muted);
    this.assets = new AssetManager();
    this.world = new WorldScene(this.canvas, this.assets);
    this.cameraRig = new CameraRig(this.world.camera);
    this.input = new InputManager(this.canvas);

    this.hud = new HudUI();
    this.overlays = new OverlayUI();
    this.quizModal = new QuizModal();
    this.dcModal = new DotCrossModal();
    this.touchUI = new TouchControlsUI(this.input, this.audio);
    this.currentNearest = null;
    this.fullscreenBlocked = false;
    this.fsGuardEl = document.getElementById('fullscreenGuard');
    this.fsGuardIconEl = document.getElementById('fsGuardIcon');
    this.fsGuardTitleEl = document.getElementById('fsGuardTitle');
    this.fsGuardDescEl = document.getElementById('fsGuardDesc');
    this.btnEnterFs = document.getElementById('btnEnterFullscreen');
    this.iosFsTipEl = document.getElementById('iosFullscreenTip');

    this.input.onTouchDetected = () => {
      this._syncTouchMode();
    };

    this.colliders = ARENA_BLOCKS.map((b) => ({ ...b, active: true }));
    this.barriers = STAGE_BARRIERS.map((b) => ({ ...b, active: true }));
    this.allColliders = [...this.colliders, ...this.barriers];
    this.collisionGrid = null;
    this.worldLoaded = false;
    this.currentCheckpoint = WORLD_MAP_LAYOUT.checkpoints[0];
    this.visitedCheckpoints = new Set(['start']);

    this.world.buildWhiteboxGeometry(this.colliders, this.barriers);

    this.player = new Player(this.assets.createPlayerVisual());
    this.world.scene.add(this.player.mesh);

    this.enemies = [];
    this.interactables = [];
    this.sealWalls = [];
    this.summitPortal = null;
    this.summitPortalUnlocked = false;
    this.summitPortalTriggered = false;
    this.hitstopTimer = 0;
    this.tutorial = new TutorialGuide();
    this._prevGrounded = true;
    this._prevDashCooldown = 0;
    this._ultWasReady = false;
    this._wasTutFrozen = false;

    this._bindUI();
    this._syncTouchMode();
    this._syncLanguage();
    this._setupWorldEntities();
    this.overlays.show('title');
    this.hud.setVisible(false);

    // Expose read-only debug hooks for QA
    window.__bqV2 = {
      state: this.state,
      player: this.player,
      playerModelLoaded: () => Boolean(this.assets.playerGLTF),
      playerAnim: () => this.player.activeAnim || '',
      enemies: () => this.enemies,
      enemyModelLoaded: () => Boolean(this.assets.enemyGLTF),
      sealWalls: () => this.sealWalls.map((s) => ({ id: s.id, active: s.active, kind: s.kind })),
      summitPortalUnlocked: () => this.summitPortalUnlocked,
      summitPortal: () => (this.summitPortal
        ? {
            x: this.summitPortal.x,
            y: this.summitPortal.y,
            z: this.summitPortal.z,
            visible: Boolean(this.summitPortal.visual?.root?.visible),
          }
        : null),
      camera: this.world.camera,
      worldLoaded: () => this.worldLoaded,
      isTouchMode: () => this.input.isTouchMode(),
      fullscreenState: () => ({
        supported: isFullscreenSupported(),
        standalone: isStandaloneMode(),
        active: isEffectivelyFullscreen(),
        enforced: shouldEnforceFullscreen(),
        portrait: isPortraitViewport(),
        blocked: this.fullscreenBlocked,
      }),
      trimStitchCount: () => this.world.trimStitchCount || 0,
      setCorridorFog: (val, clearSec = 3.0) => {
        const idx = val >= 0.5 ? -1 : findActiveArenaIndex(this.player.x, this.player.y, this.player.z);
        this.world.lastArenaIdx = idx;
        this.world.arenaClearElapsed = idx >= 0 ? Math.max(0, Math.min(3.0, clearSec)) : 0.0;
        const lin = idx >= 0 ? this.world.arenaClearElapsed / 3.0 : 0.0;
        const eased = 1 - Math.pow(1 - lin, 3);
        this.world.atmoUniforms.uArenaClearProgress.value = eased;
        this.world.atmoUniforms.uIsolateEnabled.value = 1.0;
        this.world.atmoUniforms.uActiveArenaIdx.value = idx;
        this.world.atmoUniforms.uPlayerPos.value.set(this.player.x, this.player.y, this.player.z);
        if (idx >= 0 && ARENA_ZONES[idx]) {
          const a = ARENA_ZONES[idx];
          this.world.atmoUniforms.uActiveArenaCenter.value.set(a.x, a.y, a.z, a.r);
          this.world.isoMistCurrentRadius = 16.2 + (a.r + 14.5 - 16.2) * eased;
          this.world.isoMistCurrentCenter.set(this.player.x, this.player.y, this.player.z).lerp(new THREE.Vector3(a.x, a.y, a.z), eased);
          if (this.world.planarReflector) {
            this.world.planarReflector.visible = true;
            this.world.planarReflector.position.set(a.x, a.y + 0.05, a.z);
          }
        } else {
          this.world.isoMistCurrentRadius = 16.2;
          this.world.isoMistCurrentCenter.set(this.player.x, this.player.y, this.player.z);
          if (this.world.planarReflector) this.world.planarReflector.visible = false;
        }
        if (this.world.isoMistDome) {
          this.world.isoMistDome.visible = true;
          this.world.isoMistDome.position.copy(this.world.isoMistCurrentCenter);
          this.world.isoMistDome.scale.setScalar(this.world.isoMistCurrentRadius);
        }
        this._syncSealWallVisibility(idx);
      },
      inCorridor: () => this.world.atmoUniforms.uActiveArenaIdx.value < 0 ? 1 : 0,
      setTouchMode: (mode) => {
        this.input.setTouchModeOverride(mode);
        this._syncTouchMode();
      },
      collisionTriangles: () => (this.collisionGrid ? this.collisionGrid.triangleCount : 0),
      checkpoint: () => this.currentCheckpoint,
      tutorial: () => (this.state.isSandbox ? null : this._buildTutorialSnapshot()),
      teleport: (x, y, z) => {
        this.player.x = x;
        this.player.y = y;
        this.player.z = z;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.vz = 0;
        this.player.fallTimer = 0;
        this.player.syncMesh();
      },
    };

    this._initWorldMap();

    this.lastTime = performance.now();
    requestAnimationFrame((now) => this._loop(now));
  }

  async _initWorldMap() {
    await this.assets.loadManifest();
    const [worldGltf, enemyGltf, playerGltf] = await Promise.all([
      this.assets.manifest?.world ? this.assets.loadOptionalGLB(this.assets.manifest.world) : Promise.resolve(null),
      this.assets.manifest?.enemy ? this.assets.loadOptionalGLB(this.assets.manifest.enemy) : Promise.resolve(null),
      this.assets.manifest?.player ? this.assets.loadOptionalGLB(this.assets.manifest.player) : Promise.resolve(null),
    ]);
    if (playerGltf?.scene) {
      this.assets.playerGLTF = playerGltf;
      const nextVisual = this.assets.createGLBPlayerVisual(playerGltf, { modelScale: 1.5 });
      const prevMesh = this.player.setVisual(nextVisual);
      if (prevMesh) this.world.scene.remove(prevMesh);
      this.world.scene.add(this.player.mesh);
    }
    if (enemyGltf?.scene) {
      this.assets.enemyGLTF = enemyGltf;
    }
    if (!worldGltf?.scene) {
      if (this.assets.enemyGLTF) this._setupWorldEntities();
      return;
    }

    const extracted = this.assets.extractCollisionGridFromGLTF(worldGltf.scene);
    if (extracted.triangleCount === 0) return;

    this.collisionGrid = extracted.grid;
    this.worldLoaded = true;
    this.world.setWorldGLTF(worldGltf.scene, WORLD_MAP_LAYOUT.checkpoints);
    this.cameraRig.useWideOrbit = true;
    this.allColliders = [];
    this._setupWorldEntities();

    if (this.state.mode === 'playing') {
      this._resetPlayerToSpawn(this.state.isSandbox);
    }
  }

  _createEnemyVisual(isBoss = false) {
    if (!isBoss && this.assets.enemyGLTF) {
      return this.assets.createGLBEnemyVisual(this.assets.enemyGLTF, { isBoss: false });
    }
    return this.assets.createEnemyVisual({ isBoss });
  }

  _disposeDynamicEnemies() {
    for (const e of this.enemies) {
      if (e.visual?.mixer) {
        e.visual.mixer.stopAllAction();
        e.visual.mixer.uncacheRoot(e.visual.model);
      }
      if (Array.isArray(e.visual?.clonedMaterials)) {
        e.visual.clonedMaterials.forEach((m) => m?.dispose?.());
      }
      if (e.visual?.shadowMat) e.visual.shadowMat.dispose();
      if (e.visual?.shadowTex) e.visual.shadowTex.dispose();
    }
  }

  _resetPlayerToSpawn(sandbox = false) {
    if (this.worldLoaded) {
      const sp = WORLD_MAP_LAYOUT.spawn;
      this.currentCheckpoint = WORLD_MAP_LAYOUT.checkpoints[0];
      this.visitedCheckpoints = new Set(['start']);
      this.player.reset({ x: sp.x, y: sp.y, z: sp.z }, sp.yaw + Math.PI);
      this.cameraRig.reset(this.player, sp.yaw);
    } else if (sandbox) {
      this.player.reset({ x: 0, y: 0, z: -99 }, Math.PI);
      this.cameraRig.reset(this.player, 0);
    } else {
      this.player.reset({ x: 0, y: 0, z: 6 }, Math.PI);
      this.cameraRig.reset(this.player, 0);
    }
  }

  _bindUI() {
    const toggleLang = () => {
      this.audio.click();
      this.state.lang = this.state.lang === 'en' ? 'zh' : 'en';
      this.state.save();
      this._syncLanguage();
    };
    const toggleMute = () => {
      this.state.muted = !this.state.muted;
      this.audio.setMuted(this.state.muted);
      this.state.save();
      this._syncLanguage();
    };

    document.getElementById('btnLangTitle').addEventListener('click', toggleLang);
    document.getElementById('btnLangHud').addEventListener('click', toggleLang);
    document.getElementById('btnMuteHud').addEventListener('click', toggleMute);
    document.getElementById('btnPauseMute').addEventListener('click', toggleMute);

    const btnTouchToggle = document.getElementById('btnTouchTogglePause');
    if (btnTouchToggle) {
      btnTouchToggle.addEventListener('click', () => {
        this.audio.click();
        const next = this.input.isTouchMode() ? 'off' : 'on';
        this.input.setTouchModeOverride(next);
        this._syncTouchMode();
      });
    }

    const btnTutToggle = document.getElementById('btnTutToggle');
    if (btnTutToggle) {
      btnTutToggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.audio.click();
        this.tutorial.toggleCollapsed();
        if (!this.state.isSandbox && this.state.mode === 'playing') {
          this.hud.updateTutorial(this._buildTutorialSnapshot(), this.state.lang);
        }
      });
    }

    const interactBtn = document.getElementById('interactPrompt');
    if (interactBtn) {
      interactBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.state.mode === 'playing' && this.currentNearest) {
          if (!this.state.isSandbox && this.tutorial.isFrozen() && this.tutorial.activeGate?.actionType === 'interact') {
            this._completeSpotlightGate();
          }
          this._handleInteract(this.currentNearest);
        }
      });
    }

    // Spotlight curtain click handler: blocks all clicks except LMB during the 'attack' gate on desktop
    const spotlightEl = document.getElementById('tutorialSpotlight');
    if (spotlightEl) {
      spotlightEl.addEventListener('pointerdown', (e) => {
        if (this.state.mode !== 'playing' || this.state.isSandbox || !this.tutorial.isFrozen()) return;
        e.preventDefault();
        e.stopPropagation();
        if (!this.input.isTouchMode() && e.button === 0 && this.tutorial.activeGate?.allowPointerAttack) {
          this._completeSpotlightGate();
          this.input.triggerTouchAttack();
          this.input.lockPointer();
        }
      });
    }

    // Capture-phase keyboard whitelist: while a spotlight tutorial gate is active,
    // ONLY the 1-2 specified keys are accepted; all other keys are blocked.
    window.addEventListener('keydown', (e) => {
      if (this.state.mode !== 'playing' || this.state.isSandbox || !this.tutorial.isFrozen()) return;
      if (e.code === 'F11' || e.code === 'F12') return;
      if (this.tutorial.matchesGateKey(e.code)) {
        const done = this._completeSpotlightGate();
        if (done?.actionType === 'interact') {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (this.currentNearest) this._handleInteract(this.currentNearest);
        }
        // For move/jump/dash/attack/skill/ult, allow the event through to InputManager
        // so the player immediately performs that exact action on unpause!
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);

    // Fullscreen guard button: re-enter fullscreen & resume immediately
    if (this.btnEnterFs) {
      this.btnEnterFs.addEventListener('click', () => {
        this.audio.click();
        this._requestAndEnforceFullscreen({ lockOnSuccess: this.state.mode === 'playing' });
      });
    }

    // Track fullscreen exit AND orientation change during active play
    const syncGuards = () => {
      this.world.resize();
      this._evaluateGuards();
    };
    onFullscreenChange(syncGuards);
    onOrientationChange(syncGuards);

    // Unlock WebAudio on first touch gesture (required on iOS Safari)
    window.addEventListener('pointerdown', () => {
      this.audio.ensureCtx();
    }, { once: true, passive: true });

    const startWithFullscreen = (sandbox) => {
      this.audio.click();
      this._requestAndEnforceFullscreen({ lockOnSuccess: true });
      this.startRun(sandbox);
      if (!this.input.isTouchMode()) {
        this.input.lockPointer();
      }
    };

    document.getElementById('btnStartTutorial').addEventListener('click', () => {
      startWithFullscreen(false);
    });
    const btnSandbox = document.getElementById('btnStartSandbox');
    if (btnSandbox) {
      btnSandbox.addEventListener('click', () => {
        startWithFullscreen(true);
      });
    }

    document.getElementById('btnRestartHud').addEventListener('click', () => startWithFullscreen(this.state.isSandbox));
    document.getElementById('btnPauseRestart').addEventListener('click', () => startWithFullscreen(this.state.isSandbox));
    document.getElementById('btnGameOverRestart').addEventListener('click', () => startWithFullscreen(this.state.isSandbox));
    document.getElementById('btnPlayAgain').addEventListener('click', () => startWithFullscreen(false));
    document.getElementById('btnEnterSandbox').addEventListener('click', () => startWithFullscreen(true));

    document.getElementById('btnPauseHud').addEventListener('click', () => this.setPaused(true));
    document.getElementById('btnResume').addEventListener('click', () => {
      this.audio.click();
      this._requestAndEnforceFullscreen({ lockOnSuccess: true });
      this.setPaused(false);
      if (!this.input.isTouchMode()) {
        this.input.lockPointer();
      }
    });

    const backToTitle = () => {
      this._setFullscreenBlocked(false);
      this.summitPortalUnlocked = false;
      this.summitPortalTriggered = false;
      this.hud.clearSpotlightHighlight();
      this.state.resetRun('title');
      this.input.setGameplayActive(false);
      this.touchUI.setVisible(false);
      this.hud.updateEnemyBars([]);
      this.hud.setVisible(false);
      this.overlays.show('title');
    };
    document.getElementById('btnPauseTitle').addEventListener('click', backToTitle);
    document.getElementById('btnGameOverTitle').addEventListener('click', backToTitle);

    window.addEventListener('keydown', (e) => {
      if (this.quizModal.handleKey(e.code) || this.dcModal.handleKey(e.code)) return;

      if (e.code === 'Escape') {
        if (this.state.mode === 'playing') this.setPaused(true);
        else if (this.state.mode === 'paused') this.setPaused(false);
      } else if (e.code === 'KeyR' && (this.state.mode === 'playing' || this.state.mode === 'gameover')) {
        this.startRun(this.state.isSandbox);
      } else if (e.code === 'KeyM' && this.state.mode === 'playing') {
        toggleMute();
      } else if (e.code === 'KeyH' && this.state.mode === 'playing' && !this.state.isSandbox) {
        this.tutorial.toggleCollapsed();
        this.hud.updateTutorial(this._buildTutorialSnapshot(), this.state.lang);
      }
    });
  }

  _evaluateGuards() {
    const activeMode = this.state.mode === 'playing' || this.state.mode === 'quiz' || this.state.mode === 'dotcross';
    if (!activeMode) {
      this._setFullscreenBlocked(false);
      return;
    }
    const needsFs = shouldEnforceFullscreen() && !isEffectivelyFullscreen();
    const needsLandscape = this.input.isTouchMode() && isPortraitViewport();

    if (this.fsGuardIconEl) {
      this.fsGuardIconEl.classList.toggle('hidden', !needsLandscape);
    }
    const lang = this.state.lang;
    if (needsFs && needsLandscape) {
      if (this.fsGuardTitleEl) this.fsGuardTitleEl.textContent = t(lang, 'fsAndRotateTitle');
      if (this.fsGuardDescEl) this.fsGuardDescEl.textContent = t(lang, 'fsAndRotateDesc');
    } else if (needsLandscape) {
      if (this.fsGuardTitleEl) this.fsGuardTitleEl.textContent = t(lang, 'rotateTitle');
      if (this.fsGuardDescEl) this.fsGuardDescEl.textContent = t(lang, 'rotateDesc');
    } else {
      if (this.fsGuardTitleEl) this.fsGuardTitleEl.textContent = t(lang, 'fsRequiredTitle');
      if (this.fsGuardDescEl) this.fsGuardDescEl.textContent = t(lang, 'fsRequiredDesc');
    }
    if (this.btnEnterFs) {
      this.btnEnterFs.textContent = t(lang, 'fsEnterBtn');
      this.btnEnterFs.classList.toggle('hidden', !needsFs && !isFullscreenSupported());
    }
    this._setFullscreenBlocked(needsFs || needsLandscape);
  }

  _requestAndEnforceFullscreen({ lockOnSuccess = false } = {}) {
    if (this.input.isTouchMode()) {
      lockLandscapeSafe();
    }
    if (!shouldEnforceFullscreen()) {
      this._evaluateGuards();
      return;
    }
    if (isEffectivelyFullscreen()) {
      lockLandscapeSafe();
      this._evaluateGuards();
      if (!this.fullscreenBlocked && lockOnSuccess && this.state.mode === 'playing' && !this.input.isTouchMode()) {
        this.input.lockPointer();
      }
      return;
    }
    requestFullscreenSafe(document.documentElement).then((res) => {
      if (res.ok && this.input.isTouchMode()) {
        lockLandscapeSafe();
      }
      this._evaluateGuards();
      if (!this.fullscreenBlocked && lockOnSuccess && this.state.mode === 'playing' && !this.input.isTouchMode()) {
        this.input.lockPointer();
      }
    });
  }

  _setFullscreenBlocked(blocked) {
    this.fullscreenBlocked = !!blocked;
    if (this.fsGuardEl) {
      this.fsGuardEl.classList.toggle('hidden', !this.fullscreenBlocked);
    }
    if (this.fullscreenBlocked) {
      this.input.setGameplayActive(false);
      this.touchUI.setVisible(false);
    } else if (this.state.mode === 'playing') {
      this.input.setGameplayActive(true);
      this.touchUI.setVisible(this.input.isTouchMode());
    }
  }

  _syncTouchMode() {
    const isTouch = this.input.isTouchMode();
    document.body.classList.toggle('is-touch', isTouch);
    this.hud.setTouchMode(isTouch);
    this.overlays.setTouchMode(isTouch);
    this.touchUI.setVisible(isTouch && this.state.mode === 'playing' && !this.fullscreenBlocked);
    this._syncLanguage();
    if (!this.state.isSandbox && this.state.mode === 'playing') {
      this.hud.updateTutorial(this._buildTutorialSnapshot(), this.state.lang);
    }
  }

  _syncLanguage() {
    this.hud.applyLang(this.state.lang, this.state.muted);
    this.overlays.applyLang(this.state.lang, this.state.muted);
    this.touchUI.applyLang(this.state.lang);
    if (this.fsGuardTitleEl) this.fsGuardTitleEl.textContent = t(this.state.lang, 'fsRequiredTitle');
    if (this.fsGuardDescEl) this.fsGuardDescEl.textContent = t(this.state.lang, 'fsRequiredDesc');
    if (this.btnEnterFs) this.btnEnterFs.textContent = t(this.state.lang, 'fsEnterBtn');
    if (this.fullscreenBlocked) this._evaluateGuards();
    if (this.iosFsTipEl) {
      this.iosFsTipEl.textContent = t(this.state.lang, 'iosFsTip');
      const showIosTip = !isFullscreenSupported() && !isStandaloneMode();
      this.iosFsTipEl.classList.toggle('hidden', !showIosTip);
    }
  }

  _setupWorldEntities() {
    this._disposeDynamicEnemies();
    this.world.dynamicGroup.clear();
    this.enemies = [];
    this.interactables = [];
    this.sealWalls = [];
    this.summitPortal = null;

    if (this.worldLoaded) {
      WORLD_MAP_LAYOUT.enemies.forEach((ed) => {
        const vis = this._createEnemyVisual(ed.isBoss);
        this.world.dynamicGroup.add(vis.root);
        const enemy = new Enemy(ed, vis);
        enemy.stageIndex = ed.stageIndex;
        enemy.enemyGroup = ed.enemyGroup || null;
        this.enemies.push(enemy);
      });

      WORLD_MAP_LAYOUT.stageInteractables.forEach((item) => {
        const vis = this.assets.createInteractableVisual({ kind: item.kind });
        vis.root.position.set(item.x, item.y, item.z);
        if (item.rotY) vis.root.rotation.y = item.rotY;
        this.world.dynamicGroup.add(vis.root);
        this.interactables.push({
          ...item,
          visual: vis,
          cleared: false,
        });
      });

      // Stage main-path exit seal walls + invisible L/R wing colliders
      // (soft feathered GLSL veils fit doorway openings cleanly; zero bulky outer panels!)
      (WORLD_MAP_LAYOUT.stageSealWalls || []).forEach((sw) => {
        const active = !this.state.isSandbox;
        const vis = this.assets.createSealWallVisual({
          width: sw.width,
          height: sw.height,
          visualWidth: sw.visualWidth,
          visualHeight: sw.visualHeight,
          yOffset: sw.visualYOffset ?? 0,
          color: sw.color ?? 0xf43f5e,
          opacity: 0.42,
        });
        vis.root.position.set(sw.x, sw.y, sw.z);
        vis.root.rotation.y = Math.atan2(sw.nx, sw.nz);
        vis.root.visible = active;
        this.world.dynamicGroup.add(vis.root);
        this.sealWalls.push({ ...sw, kind: 'stage_seal', active, visual: vis });

        // Keep perpendicular side wing colliders 100% solid in physics, invisible in visuals
        if (sw.wings && sw.wings > 0) {
          const tx = -sw.nz;
          const tz = sw.nx;
          const hw = sw.width * 0.5;
          for (const side of [-1, 1]) {
            const wingW = sw.wings;
            const wx = sw.x + tx * hw * side;
            const wz = sw.z + tz * hw * side;
            const wVis = this.assets.createSealWallVisual({
              width: wingW,
              height: sw.height,
              hideVisual: true,
            });
            wVis.root.position.set(wx, sw.y, wz);
            wVis.root.rotation.y = Math.atan2(tx * side, tz * side);
            wVis.root.visible = false;
            this.world.dynamicGroup.add(wVis.root);
            this.sealWalls.push({
              id: `${sw.id}-wing-${side < 0 ? 'l' : 'r'}`,
              stageIndex: sw.stageIndex,
              enemyGroup: sw.enemyGroup || null,
              x: wx,
              y: sw.y,
              z: wz,
              nx: tx * side,
              nz: tz * side,
              width: wingW,
              height: sw.height,
              thickness: 1.0,
              kind: 'stage_seal',
              active,
              visual: wVis,
            });
          }
        }
      });

      // All 6 amber-gold shortcut portals (soft shimmering veil fitted snugly inside each stone arch!)
      (WORLD_MAP_LAYOUT.goldPortalGates || []).forEach((gp) => {
        const vis = this.assets.createSealWallVisual({
          width: gp.width,
          height: gp.height,
          visualWidth: gp.visualWidth,
          visualHeight: gp.visualHeight,
          yOffset: gp.visualYOffset ?? 0,
          color: 0xf59e0b,
          opacity: 0.44,
        });
        vis.root.position.set(gp.x, gp.y, gp.z);
        vis.root.rotation.y = Math.atan2(gp.nx, gp.nz);
        const active = !this.state.isSandbox;
        vis.root.visible = active;
        this.world.dynamicGroup.add(vis.root);

        const wallEntry = { ...gp, kind: 'gold_seal', active, visual: vis };
        this.sealWalls.push(wallEntry);
        this.interactables.push({
          ...gp,
          stageIndex: gp.requiredStageIndex ?? -1,
          wallEntry,
          cleared: !active,
        });
      });

      if (!this.state.isSandbox && WORLD_MAP_LAYOUT.summitGoal) {
        const sg = WORLD_MAP_LAYOUT.summitGoal;
        const sgVis = this.assets.createSealWallVisual({
          width: sg.visualWidth,
          height: sg.visualHeight,
          visualWidth: sg.visualWidth,
          visualHeight: sg.visualHeight,
          yOffset: sg.visualYOffset ?? 0,
          color: 0x10b981,
          opacity: 0.46,
        });
        sgVis.root.position.set(sg.x, sg.y, sg.z);
        sgVis.root.rotation.y = Math.atan2(sg.nx, sg.nz);
        sgVis.root.visible = this.summitPortalUnlocked;
        this.world.dynamicGroup.add(sgVis.root);
        this.summitPortal = { ...sg, visual: sgVis };
      }

      if (this.state.isSandbox) {
        WORLD_MAP_LAYOUT.sandboxStations.forEach((sb) => {
          const vis = this.assets.createInteractableVisual({ kind: sb.kind, color: sb.color });
          vis.root.position.set(sb.x, sb.y, sb.z);
          this.world.dynamicGroup.add(vis.root);
          this.interactables.push({
            ...sb,
            stageIndex: -1,
            visual: vis,
            cleared: false,
          });
        });
      }
      this.world.applyAtmosphereToObject(this.world.dynamicGroup, { rimStrength: 0.34, sssStrength: 0.1 });
      this.world.applyAtmosphereToObject(this.player.mesh, { rimStrength: 0.38, sssStrength: 0.08 });
      return;
    }

    // Legacy whitebox fallback
    STAGES.forEach((st, stIdx) => {
      st.enemies.forEach((ed) => {
        const vis = this._createEnemyVisual(ed.isBoss);
        this.world.dynamicGroup.add(vis.root);
        const enemy = new Enemy(ed, vis);
        enemy.stageIndex = stIdx;
        this.enemies.push(enemy);
      });

      const gateVis = this.assets.createInteractableVisual({ kind: st.gate.kind });
      gateVis.root.position.set(st.gate.x, 0, st.gate.z);
      this.world.dynamicGroup.add(gateVis.root);
      this.interactables.push({
        ...st.gate,
        y: 0,
        stageIndex: stIdx,
        visual: gateVis,
        cleared: false,
      });

      if (st.chest) {
        const chestVis = this.assets.createInteractableVisual({ kind: 'chest' });
        chestVis.root.position.set(st.chest.x, 0, st.chest.z);
        this.world.dynamicGroup.add(chestVis.root);
        this.interactables.push({
          ...st.chest,
          y: 0,
          stageIndex: stIdx,
          visual: chestVis,
          cleared: false,
        });
      }
    });

    // Spawn Sandbox stations
    SANDBOX_STATIONS.forEach((sb) => {
      const vis = this.assets.createInteractableVisual({ kind: sb.kind, color: sb.color });
      vis.root.position.set(sb.x, sb.y, sb.z);
      this.world.dynamicGroup.add(vis.root);
      this.interactables.push({
        ...sb,
        stageIndex: -1,
        visual: vis,
        cleared: false,
      });
    });

    if (!this.state.isSandbox) {
      const sg = {
        id: 'summit-goal',
        kind: 'summit_portal',
        x: 0,
        y: 0,
        z: -98.5,
        nx: 0,
        nz: 1,
        visualWidth: 6.0,
        visualHeight: 4.5,
        visualYOffset: 0,
        triggerRadius: 3.4,
        promptRadius: 5.5,
        labelEn: 'Summit Gate · Enter Open World',
        labelZh: '頂端大門 · 前往大世界',
      };
      const sgVis = this.assets.createSealWallVisual({
        width: sg.visualWidth,
        height: sg.visualHeight,
        visualWidth: sg.visualWidth,
        visualHeight: sg.visualHeight,
        yOffset: 0,
        color: 0x10b981,
        opacity: 0.46,
      });
      sgVis.root.position.set(sg.x, sg.y, sg.z);
      sgVis.root.visible = this.summitPortalUnlocked;
      this.world.dynamicGroup.add(sgVis.root);
      this.summitPortal = { ...sg, visual: sgVis };
    }
  }

  startRun(sandbox = false) {
    this.summitPortalUnlocked = false;
    this.summitPortalTriggered = false;
    this.state.resetRun('playing');
    this.state.isSandbox = sandbox;
    this._setupWorldEntities();

    if (sandbox) {
      if (!this.worldLoaded) this.barriers.forEach((b) => this.world.setBarrierActive(b.id, false));
      this._resetPlayerToSpawn(true);
      this.player.ultEnergy = COMBAT.ultMaxEnergy;
      if (!this.worldLoaded) this._spawnSandboxWave();
    } else {
      if (!this.worldLoaded) this.barriers.forEach((b) => this.world.setBarrierActive(b.id, true));
      this._resetPlayerToSpawn(false);
    }

    this.overlays.show(null);
    this.hud.setVisible(true);
    this.input.setGameplayActive(!this.fullscreenBlocked);
    this.touchUI.setVisible(this.input.isTouchMode() && !this.fullscreenBlocked);
    this.tutorial.reset();
    this._prevGrounded = true;
    this._prevDashCooldown = 0;
    this._ultWasReady = false;
    this._wasTutFrozen = false;
    this.hud.clearSpotlightHighlight();
    if (!sandbox) {
      this.tutorial.notifyStart();
      this._syncSpotlightFreeze();
      this.hud.updateTutorial(this._buildTutorialSnapshot(), this.state.lang);
    } else {
      this.hud.updateTutorial(null, this.state.lang);
    }
    this._updateInteractableVisuals();
  }

  _syncSpotlightFreeze() {
    const frozen = !this.state.isSandbox && this.state.mode === 'playing' && this.tutorial.isFrozen();
    if (frozen && !this._wasTutFrozen) {
      this.input.clearAll();
      this.input.unlockPointer();
    }
    this._wasTutFrozen = frozen;
  }

  _completeSpotlightGate() {
    const done = this.tutorial.completeActiveGate();
    this._wasTutFrozen = false;
    this.audio.click();
    this.hud.updateTutorial(this._buildTutorialSnapshot(), this.state.lang);
    return done;
  }

  _pollTouchGateRelease() {
    const gate = this.tutorial.activeGate;
    if (!gate) return false;
    if (gate.actionType === 'move' && this.input.getMoveVector().len >= 0.22) {
      this._completeSpotlightGate();
      return true;
    }
    if (gate.actionType === 'jump' && (this.input.isDown('Space') || this.input.justPressed.has('Space'))) {
      this._completeSpotlightGate();
      return true;
    }
    if (gate.actionType === 'dash' && (this.input.justPressed.has('ShiftLeft') || this.input.justPressed.has('ShiftRight'))) {
      this._completeSpotlightGate();
      return true;
    }
    if (gate.actionType === 'attack' && this.input.attackQueued) {
      this._completeSpotlightGate();
      return true;
    }
    if (gate.actionType === 'skill' && (this.input.justPressed.has('KeyQ') || this.input.justPressed.has('KeyK'))) {
      this._completeSpotlightGate();
      return true;
    }
    if (gate.actionType === 'ult' && this.input.justPressed.has('KeyF')) {
      this._completeSpotlightGate();
      return true;
    }
    return false;
  }

  _buildTutorialSnapshot() {
    return this.tutorial.getSnapshot({
      player: this.player,
      cameraYaw: this.cameraRig.yaw,
      enemies: this.enemies,
      interactables: this.interactables,
      checkpoints: WORLD_MAP_LAYOUT.checkpoints,
      worldLoaded: this.worldLoaded,
      summitGoal: this.summitPortal,
    });
  }

  setPaused(paused) {
    if (paused && this.state.mode === 'playing') {
      this.state.mode = 'paused';
      this._setFullscreenBlocked(false);
      this.input.setGameplayActive(false);
      this.touchUI.setVisible(false);
      this.hud.updateEnemyBars([]);
      this.overlays.show('pause');
    } else if (!paused && this.state.mode === 'paused') {
      this.state.mode = 'playing';
      this.overlays.show(null);
      if (!this.fullscreenBlocked) {
        this.input.setGameplayActive(true);
        this.touchUI.setVisible(this.input.isTouchMode());
      }
    }
  }

  _spawnSandboxWave() {
    const spots = this.worldLoaded
      ? [
          { id: `sb-e1-${Date.now()}`, x: -60, y: 2, z: 6, hp: 70, isBoss: false, arenaCenter: [-66, 10], arenaRadius: 12 },
          { id: `sb-e2-${Date.now()}`, x: -60, y: 2, z: 14, hp: 70, isBoss: false, arenaCenter: [-66, 10], arenaRadius: 12 },
          { id: `sb-boss-${Date.now()}`, x: -72, y: 2, z: 10, hp: 160, isBoss: true, arenaCenter: [-66, 10], arenaRadius: 12 },
        ]
      : [
          { id: `sb-e1-${Date.now()}`, x: -6, y: 0, z: -112, hp: 70, isBoss: false },
          { id: `sb-e2-${Date.now()}`, x: 6, y: 0, z: -112, hp: 70, isBoss: false },
          { id: `sb-boss-${Date.now()}`, x: 0, y: 0, z: -114, hp: 160, isBoss: true },
        ];
    spots.forEach((ed) => {
      const vis = this._createEnemyVisual(ed.isBoss);
      this.world.dynamicGroup.add(vis.root);
      if (this.worldLoaded) {
        this.world.applyAtmosphereToObject(vis.root, { rimStrength: 0.34, sssStrength: 0.1 });
      }
      const enemy = new Enemy(ed, vis);
      enemy.stageIndex = -1;
      this.enemies.push(enemy);
      this.world.spawnBurst(ed.x, (ed.y ?? 0) + 1.0, ed.z, 0xf43f5e, 8);
    });
    this.hud.showBanner(t(this.state.lang, 'bannerWaveSpawned'));
  }

  _stageEnemiesAlive(stageIdx) {
    return this.enemies.filter((e) => e.alive && e.stageIndex === stageIdx).length;
  }

  _groupEnemiesAlive(groupName) {
    return this.enemies.filter((e) => e.alive && e.enemyGroup === groupName).length;
  }

  _isInteractableUnlocked(item) {
    if (this.state.isSandbox) return true;
    if (item.enemyGroup && this._groupEnemiesAlive(item.enemyGroup) > 0) return false;
    if (item.stageIndex === -1) return true;
    return this._stageEnemiesAlive(item.stageIndex) === 0;
  }

  _syncSealWallVisibility(activeArenaIdx) {
    if (!this.worldLoaded) return;
    const ownArena = activeArenaIdx >= 0 ? ARENA_ZONES[activeArenaIdx] : null;
    for (const sw of this.sealWalls) {
      if (!sw.visual) continue;
      if (!sw.active || sw.id.includes('-wing-')) {
        sw.visual.root.visible = false;
        continue;
      }
      const dPlayer = Math.hypot(sw.x - this.player.x, sw.z - this.player.z);
      const dyPlayer = Math.abs(sw.y - this.player.y);
      const nearPlayer = dPlayer <= 16.5 && dyPlayer <= 6.5;
      const inOwnArena = ownArena
        ? Math.hypot(sw.x - ownArena.x, sw.z - ownArena.z) <= ownArena.r + 11.5 && Math.abs(sw.y - ownArena.y) <= 7.5
        : false;
      sw.visual.root.visible = nearPlayer || inOwnArena;
    }
  }

  _updateInteractableVisuals() {
    for (const item of this.interactables) {
      if (item.kind !== 'gate') continue;
      const unlocked = item.cleared || this._isInteractableUnlocked(item);
      const color = item.cleared ? 0x22c55e : unlocked ? 0x38bdf8 : 0xef4444;
      item.visual.coreMat.color.setHex(color);
      item.visual.ringMat.color.setHex(color);
    }
  }

  _projectToScreen(wx, wy, wz) {
    const v = new THREE.Vector3(wx, wy, wz).project(this.world.camera);
    const vv = window.visualViewport;
    const vw = (vv && vv.width) || window.innerWidth;
    const vh = (vv && vv.height) || window.innerHeight;
    return {
      x: (v.x * 0.5 + 0.5) * vw,
      y: (-v.y * 0.5 + 0.5) * vh,
    };
  }

  _handleInteract(item) {
    if (item.kind === 'summit_portal') {
      this._enterSummitVictory();
      return;
    }

    if (item.mode === 'spawn_wave') {
      this._spawnSandboxWave();
      this.audio.click();
      return;
    }

    if (!this._isInteractableUnlocked(item)) {
      this.audio.wrong();
      const hintKey = item.kind === 'gold_portal' ? 'lockedPortalEnemies' : 'lockedGateHint';
      this.hud.showBanner(t(this.state.lang, hintKey), 2.0);
      return;
    }

    if (item.mode === 'quiz') {
      this.state.mode = 'quiz';
      if (!this.state.isSandbox) this.tutorial.notifyQuizOpen();
      this.input.setGameplayActive(false);
      this.touchUI.setVisible(false);
      this.hud.updateEnemyBars([]);
      this.quizModal.open(item.compoundId, {
        sandbox: this.state.isSandbox && !!item.allowSwitch,
        lang: this.state.lang,
        onAnswerEvent: (res) => {
          if (res.correct) {
            this.audio.correct();
            this.state.quizStats.correctSteps++;
            this.player.addEnergy(COMBAT.quizEnergyGain);
            this.state.addScore(res.firstTry ? SCORING.quizFirstTry : SCORING.quizRetry);
          } else {
            this.audio.wrong();
            this.state.quizStats.wrongSteps++;
            if (res.isTrap) this.state.quizStats.misconceptionsCaught++;
            this.state.addScore(SCORING.wrongPenalty);
          }
        },
        onComplete: () => {
          this.state.mode = 'playing';
          this._requestAndEnforceFullscreen({ lockOnSuccess: true });
          this.input.setGameplayActive(!this.fullscreenBlocked);
          this.touchUI.setVisible(this.input.isTouchMode() && !this.fullscreenBlocked);
          if (item.kind === 'gold_portal') {
            if (!item.cleared) {
              item.cleared = true;
              if (item.wallEntry) {
                item.wallEntry.active = false;
                if (item.wallEntry.visual) item.wallEntry.visual.root.visible = false;
              }
              this.audio.stageClear();
              this.world.spawnBurst(item.x, item.y + 1.8, item.z, 0xfbbf24, 18);
              this.hud.showBanner(t(this.state.lang, 'bannerPortalOpen'), 2.0);
            }
          } else if (!this.state.isSandbox && !item.cleared) {
            item.cleared = true;
            this._onTutorialItemCleared(item.stageIndex);
          }
        },
        onCloseSandbox: () => {
          this.state.mode = 'playing';
          this._requestAndEnforceFullscreen({ lockOnSuccess: true });
          this.input.setGameplayActive(!this.fullscreenBlocked);
          this.touchUI.setVisible(this.input.isTouchMode() && !this.fullscreenBlocked);
        },
      });
    } else if (item.mode === 'dotcross') {
      this.state.mode = 'dotcross';
      if (!this.state.isSandbox) this.tutorial.notifyDotCrossOpen();
      this.input.setGameplayActive(false);
      this.touchUI.setVisible(false);
      this.hud.updateEnemyBars([]);
      this.dcModal.open(item.dcId, {
        sandbox: this.state.isSandbox && !!item.allowSwitch,
        lang: this.state.lang,
        onResult: (res) => {
          if (res.correct) {
            this.audio.correct();
            this.state.quizStats.correctSteps++;
            this.player.addEnergy(COMBAT.quizEnergyGain);
            this.state.addScore(res.firstTry ? SCORING.dotCrossFirstTry : SCORING.dotCrossRetry);
          } else {
            this.audio.wrong();
            this.state.quizStats.wrongSteps++;
            this.state.addScore(SCORING.wrongPenalty);
          }
        },
        onComplete: () => {
          this.state.mode = 'playing';
          this._requestAndEnforceFullscreen({ lockOnSuccess: true });
          this.input.setGameplayActive(!this.fullscreenBlocked);
          this.touchUI.setVisible(this.input.isTouchMode() && !this.fullscreenBlocked);
          if (!this.state.isSandbox && !item.cleared) {
            item.cleared = true;
            this._onTutorialItemCleared(item.stageIndex);
          }
        },
        onCloseSandbox: () => {
          this.state.mode = 'playing';
          this._requestAndEnforceFullscreen({ lockOnSuccess: true });
          this.input.setGameplayActive(!this.fullscreenBlocked);
          this.touchUI.setVisible(this.input.isTouchMode() && !this.fullscreenBlocked);
        },
      });
    }
  }

  _onTutorialItemCleared(stageIdx) {
    this.audio.stageClear();
    this.state.addScore(SCORING.stageClear);
    this._updateInteractableVisuals();

    if (stageIdx < 2) {
      if (this.worldLoaded) {
        this.sealWalls
          .filter((s) => s.kind === 'stage_seal' && s.stageIndex === stageIdx)
          .forEach((s) => {
            s.active = false;
            if (s.visual) s.visual.root.visible = false;
            this.world.spawnBurst(s.x, s.y + 2.0, s.z, 0x38bdf8, 22);
          });
      } else {
        const st = STAGES[stageIdx];
        this.world.setBarrierActive(st.barrierId, false);
      }
      this.state.stageIndex = stageIdx + 1;
      this.hud.showBanner(`${t(this.state.lang, 'bannerStageClear')} · ${t(this.state.lang, 'bannerBarrierDown')}`);
    } else {
      // Stage 3 requires BOTH Gate 3 and Reward Chest, then opens the Summit Gate
      // so the player exits the quiz normally and ascends to the topmost door first.
      const s3Done = this.interactables
        .filter((x) => x.stageIndex === 2 && x.kind !== 'gold_portal')
        .every((x) => x.cleared);
      if (s3Done) {
        if (this.worldLoaded) {
          this.sealWalls
            .filter((s) => s.kind === 'stage_seal' && s.stageIndex === 2)
            .forEach((s) => {
              s.active = false;
              if (s.visual) s.visual.root.visible = false;
              this.world.spawnBurst(s.x, s.y + 2.0, s.z, 0x22c55e, 24);
            });
        } else {
          this.world.setBarrierActive(STAGES[2].barrierId, false);
        }
        this.summitPortalUnlocked = true;
        this.state.sandboxUnlocked = true;
        this.state.save();
        if (this.summitPortal?.visual) {
          this.summitPortal.visual.root.visible = true;
          this.world.spawnBurst(this.summitPortal.x, this.summitPortal.y + 2.2, this.summitPortal.z, 0x34d399, 26);
        }
        this.hud.showBanner(t(this.state.lang, 'bannerSummitOpen'), 3.2);
      } else {
        const gateDone = this.interactables.find((x) => x.id === 'gate-3')?.cleared;
        this.hud.showBanner(t(this.state.lang, gateDone ? 'objChest' : 'objGate'));
      }
    }
  }

  _enterSummitVictory() {
    if (this.summitPortalTriggered || this.state.isSandbox) return;
    this.summitPortalTriggered = true;
    this.audio.stageClear();
    if (this.summitPortal) {
      this.world.spawnBurst(this.summitPortal.x, this.summitPortal.y + 2.2, this.summitPortal.z, 0x34d399, 28);
      this.world.spawnBurst(this.summitPortal.x, this.summitPortal.y + 1.8, this.summitPortal.z, 0xfbbf24, 18);
    }
    this.state.sandboxUnlocked = true;
    this.state.save();
    this.state.mode = 'victory';
    this._setFullscreenBlocked(false);
    this.hud.clearSpotlightHighlight();
    this.input.setGameplayActive(false);
    this.touchUI.setVisible(false);
    this.hud.updateEnemyBars([]);
    this.overlays.applyLang(this.state.lang, this.state.muted);
    this.overlays.show('victory', this.state);
  }

  _loop(now) {
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.state.mode === 'title') {
      this.cameraRig.updateTitleOrbit(rawDt);
      this.player.updateIdleVisual(rawDt);
      this.world.setPlayerAtmosphere(this.player.x, this.player.y, this.player.z, -1, false, rawDt);
      this.world.updateFX(rawDt);
      this.world.render();
      requestAnimationFrame((n) => this._loop(n));
      return;
    }

    if (this.state.mode === 'playing' && !this.fullscreenBlocked) {
      if (!this.state.isSandbox && this.tutorial.isFrozen()) {
        this._syncSpotlightFreeze();
        this.hud.updateTutorial(this._buildTutorialSnapshot(), this.state.lang);
        if (this._pollTouchGateRelease()) {
          this._stepGameplay(rawDt);
        }
        this.world.render();
        requestAnimationFrame((n) => this._loop(n));
        return;
      }
      if (this.hitstopTimer > 0) {
        this.hitstopTimer -= rawDt;
      } else {
        this._stepGameplay(rawDt);
      }
    }

    this.world.updateFX(rawDt);
    // Drive smooth drifting GLSL shimmer on all active seal & gold-portal energy veils
    for (const sw of this.sealWalls) {
      if (sw.visual?.timeUniform) {
        sw.visual.timeUniform.value = this.world.envTime;
      }
    }
    if (this.summitPortal?.visual?.timeUniform && this.summitPortal.visual.root.visible) {
      this.summitPortal.visual.timeUniform.value = this.world.envTime;
    }
    this.world.render();
    this.input.endFrame();
    requestAnimationFrame((n) => this._loop(n));
  }

  _damageEnemy(e, dmg, kx, kz, { burstColor = 0x38bdf8, burstCount = 7, textColor = '#f8fafc', energyGain = 0, hitType = 'normal' } = {}) {
    const killed = e.takeDamage(dmg, kx, kz, hitType);
    this.state.bumpCombo();
    this.state.addScore(SCORING.hit);
    if (energyGain > 0) this.player.addEnergy(energyGain);
    this.world.spawnBurst(e.x, e.y + 1.0, e.z, burstColor, burstCount);

    const scr = this._projectToScreen(e.x, e.y + e.height + 0.3, e.z);
    this.hud.spawnFloatingText(scr.x, scr.y, `-${dmg}`, textColor);

    if (killed) {
      this.audio.enemyDown();
      this.state.addScore(e.isBoss ? SCORING.bossKill : SCORING.kill);
      this.world.spawnBurst(e.x, e.y + 1.0, e.z, 0xef4444, 16);
      if (e.enemyGroup && this._groupEnemiesAlive(e.enemyGroup) === 0) {
        let unlockedAny = false;
        this.sealWalls
          .filter((s) => s.kind === 'stage_seal' && s.enemyGroup === e.enemyGroup && s.active)
          .forEach((s) => {
            s.active = false;
            if (s.visual) s.visual.root.visible = false;
            if (!s.id.includes('-wing-')) {
              this.world.spawnBurst(s.x, s.y + 2.0, s.z, 0x38bdf8, 22);
              unlockedAny = true;
            }
          });
        if (unlockedAny) {
          this.audio.stageClear();
          this.hud.showBanner(t(this.state.lang, 'bannerOutpostClear'), 2.4);
          if (!this.state.isSandbox && e.enemyGroup === 'outpost') {
            this.tutorial.notifyOutpostCleared();
          }
        }
      }
      if (!this.state.isSandbox && e.stageIndex >= 0 && this._stageEnemiesAlive(e.stageIndex) === 0) {
        this.tutorial.notifyStageEnemiesCleared(e.stageIndex);
      }
      this._updateInteractableVisuals();
    }
  }

  _applyRadialCast(cast, { ringColor, burstColor, textColor, hitstop, shake, knockMul = 1, hitType = 'skill' }) {
    this.world.spawnShockwave(this.player.x, this.player.y + 0.14, this.player.z, cast.radius, ringColor, 0.44);
    this.world.spawnBurst(this.player.x, this.player.y + 0.8, this.player.z, ringColor, 14);
    let hitAny = false;

    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dx = e.x - this.player.x;
      const dz = e.z - this.player.z;
      const dist = Math.hypot(dx, dz);
      if (dist > cast.radius + e.radius || Math.abs(e.y - this.player.y) > 2.8) continue;

      hitAny = true;
      const kx = dist > 0.01 ? (dx / dist) * knockMul : 0;
      const kz = dist > 0.01 ? (dz / dist) * knockMul : 1;
      const dmg = cast.damage + this.state.combo * 2;
      this._damageEnemy(e, dmg, kx, kz, { burstColor, burstCount: 12, textColor, hitType });
    }

    if (hitAny) {
      this.audio.hit(true);
      this.hitstopTimer = hitstop;
    }
    this.cameraRig.addShake(shake);
  }

  _stepGameplay(dt) {
    this.state.tick(dt);
    const look = this.input.consumeLook();
    const { normalHit, skillCast, ultCast } = this.player.update(
      dt,
      this.input,
      this.cameraRig.yaw,
      this.allColliders,
      this.audio,
      this.collisionGrid,
      this.sealWalls,
    );

    if (!this.state.isSandbox) {
      this.tutorial.notifyMove(this.player);
      if (Math.abs(look.dx) + Math.abs(look.dy) > 0) {
        this.tutorial.notifyLook(look.dx, look.dy);
      }
      if (this._prevGrounded && !this.player.grounded && this.player.vy > 3) {
        this.tutorial.notifyJump();
      }
      if (this._prevDashCooldown <= 0 && this.player.dashCooldown > 0) {
        this.tutorial.notifyDash();
      }
      this._prevGrounded = this.player.grounded;
      this._prevDashCooldown = this.player.dashCooldown;
    }

    // Checkpoints & natural fall respawn (world.glb)
    if (this.worldLoaded) {
      // Hard anti-skip guard: cannot enter Summit Goal while Stage 3 seal is still active
      if (!this.state.isSandbox) {
        const summitLocked = this.sealWalls.some((s) => s.id === 'seal-boss-summit' && s.active);
        if (summitLocked && this.player.y >= 23.6 && this.player.x < -10.5 && this.player.z < -27.5) {
          const cp = this.currentCheckpoint || WORLD_MAP_LAYOUT.checkpoints[0];
          this.player.x = cp.x;
          this.player.y = cp.y + 0.25;
          this.player.z = cp.z;
          this.player.vx = 0;
          this.player.vy = 0;
          this.player.vz = 0;
          this.player.syncMesh();
          this.hud.showBanner(t(this.state.lang, 'lockedGateHint'), 2.2);
        }
      }
      for (const cp of WORLD_MAP_LAYOUT.checkpoints) {
        if (this.player.y < cp.minY || this.player.y > cp.maxY) continue;
        const d = Math.hypot(this.player.x - cp.x, this.player.z - cp.z);
        if (d <= cp.radius && cp.id !== this.currentCheckpoint?.id) {
          this.currentCheckpoint = cp;
          if (!this.visitedCheckpoints.has(cp.id)) {
            this.visitedCheckpoints.add(cp.id);
            const cpLabel = this.state.lang === 'zh' ? cp.labelZh : cp.labelEn;
            this.hud.showBanner(`${t(this.state.lang, 'bannerCheckpoint')} ${cpLabel}`, 2.0);
          }
          if (!this.state.isSandbox) {
            this.tutorial.notifyCheckpoint(cp.id);
          }
        }
      }

      if (this.player.fallTimer >= PHYSICS.maxFallTime || this.player.y < PHYSICS.fallThreshold) {
        const cp = this.currentCheckpoint || WORLD_MAP_LAYOUT.checkpoints[0];
        this.player.x = cp.x;
        this.player.y = cp.y + 0.25;
        this.player.z = cp.z;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.vz = 0;
        this.player.fallTimer = 0;
        this.player.syncMesh();
        const cpLabel = this.state.lang === 'zh' ? cp.labelZh : cp.labelEn;
        this.hud.showBanner(`${t(this.state.lang, 'bannerRespawnFall')} ${cpLabel}`, 2.2);
      }
    }

    // 1. Normal 3-hit melee attack
    if (normalHit) {
      const fwdX = Math.sin(this.player.rotY);
      const fwdZ = Math.cos(this.player.rotY);
      let hitAny = false;

      for (const e of this.enemies) {
        if (!e.alive) continue;
        const dx = e.x - this.player.x;
        const dz = e.z - this.player.z;
        const dist = Math.hypot(dx, dz);
        if (dist > COMBAT.attackRange + e.radius || Math.abs(e.y - this.player.y) > 2.0) continue;
        const dot = dist > 0.01 ? (dx / dist) * fwdX + (dz / dist) * fwdZ : 1;
        if (dot < COMBAT.attackConeDot && dist > 1.2) continue;

        hitAny = true;
        const dmg = normalHit.damage + this.state.combo * 2;
        const kx = dist > 0.01 ? dx / dist : fwdX;
        const kz = dist > 0.01 ? dz / dist : fwdZ;
        this._damageEnemy(e, dmg, kx, kz, {
          burstColor: normalHit.heavy ? 0xfbbf24 : 0x38bdf8,
          burstCount: normalHit.heavy ? 12 : 7,
          textColor: normalHit.heavy ? '#fbbf24' : '#f8fafc',
          energyGain: normalHit.heavy ? COMBAT.heavyHitEnergyGain : COMBAT.hitEnergyGain,
        });
      }

      if (hitAny) {
        if (!this.state.isSandbox) this.tutorial.notifyNormalHit();
        this.audio.hit(normalHit.heavy);
        this.hitstopTimer = COMBAT.hitstopSec;
        this.cameraRig.addShake(normalHit.heavy ? 0.42 : 0.22);
      }
    }

    // 2. Skill cast (Q / K)
    if (skillCast) {
      if (!this.state.isSandbox) this.tutorial.notifySkillCast();
      this._applyRadialCast(skillCast, {
        ringColor: 0x38bdf8,
        burstColor: 0x38bdf8,
        textColor: '#38bdf8',
        hitstop: 0.05,
        shake: 0.32,
        knockMul: 1.3,
        hitType: 'skill',
      });
    }

    // 3. Ultimate cast (F)
    if (ultCast) {
      if (!this.state.isSandbox) this.tutorial.notifyUltCast();
      this.world.spawnShockwave(this.player.x, this.player.y + 0.16, this.player.z, ultCast.radius * 0.65, 0x38bdf8, 0.36);
      this._applyRadialCast(ultCast, {
        ringColor: 0xfbbf24,
        burstColor: 0xfbbf24,
        textColor: '#fbbf24',
        hitstop: 0.075,
        shake: 0.55,
        knockMul: 1.7,
        hitType: 'ult',
      });
      const pScr = this._projectToScreen(this.player.x, this.player.y + (this.player.isGLB ? 2.65 : 1.9), this.player.z);
      this.hud.spawnFloatingText(pScr.x, pScr.y, `+${ultCast.heal} HP`, '#22c55e');
    }

    // Update enemies & actor-actor separation (also advance death clips on defeated GLB sentinels)
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.alive) {
        e.updateDeath(dt);
        continue;
      }
      const strike = e.update(dt, this.player, this.allColliders, this.collisionGrid);
      if (strike && this.player.takeDamage(strike.damage, strike.nx, strike.nz)) {
        if (!this.state.isSandbox) {
          this.tutorial.notifyPlayerHurt(this.player.hp / this.player.maxHp);
        }
        this.audio.hurt();
        this.hud.flashDamage();
        this.cameraRig.addShake(0.35);
        const scr = this._projectToScreen(this.player.x, this.player.y + (this.player.isGLB ? 2.6 : 1.8), this.player.z);
        this.hud.spawnFloatingText(scr.x, scr.y, `-${strike.damage}`, '#f43f5e');
        if (this.player.hp <= 0) {
          this.state.mode = 'gameover';
          this._setFullscreenBlocked(false);
          this.hud.clearSpotlightHighlight();
          this.input.setGameplayActive(false);
          this.touchUI.setVisible(false);
          this.hud.updateEnemyBars([]);
          this.overlays.show('gameover');
          return;
        }
      }

      // Enemy vs Player separation
      resolveCircleVsCircle(this.player, e, 0.55, e.radius, 0.35);
      // Enemy vs Enemy separation
      for (let j = i + 1; j < this.enemies.length; j++) {
        if (this.enemies[j].alive) {
          resolveCircleVsCircle(e, this.enemies[j], e.radius, this.enemies[j].radius, 0.5);
        }
      }
    }
    this.player.syncMesh();

    // Find nearest interactable (respecting vertical layer height & wider radius for gold portals)
    let nearest = null;
    let bestDist = 4.2;
    for (const item of this.interactables) {
      if (item.cleared && (!this.state.isSandbox || item.kind === 'gold_portal')) continue;
      if (Math.abs((item.y ?? 0) - this.player.y) > 3.5) continue;
      const maxRange = item.kind === 'gold_portal' ? 4.2 : 3.4;
      const d = Math.hypot(item.x - this.player.x, item.z - this.player.z);
      if (d <= maxRange && d < bestDist) {
        bestDist = d;
        nearest = item;
      }
    }

    // Check if the unlocked topmost Summit Gate is reached to lead into the Open World
    if (this.summitPortalUnlocked && !this.state.isSandbox && !this.summitPortalTriggered && this.summitPortal) {
      const sp = this.summitPortal;
      const dSp = Math.hypot(this.player.x - sp.x, this.player.z - sp.z);
      const dySp = Math.abs(this.player.y - sp.y);
      if (dSp <= sp.triggerRadius && dySp <= 2.6) {
        this._enterSummitVictory();
        return;
      }
      if (!nearest && dSp <= sp.promptRadius && dySp <= 3.0) {
        nearest = sp;
      }
    }

    this.currentNearest = nearest;
    if (nearest && this.input.consumePress('KeyE')) {
      this._handleInteract(nearest);
    }

    this.cameraRig.update(dt, this.player, look, this.allColliders, this.collisionGrid);

    // Strict per-platform isolation fog: ONLY current platform + 6.8–14.5m next reachable route visible!
    const activeArenaIdx = this.worldLoaded ? findActiveArenaIndex(this.player.x, this.player.y, this.player.z) : -1;
    this.world.setPlayerAtmosphere(this.player.x, this.player.y, this.player.z, activeArenaIdx, this.worldLoaded, dt);
    this._syncSealWallVisibility(activeArenaIdx);

    // Project alive enemy HP bars (damaged enemies or bosses within range)
    const vv = window.visualViewport;
    const vw = (vv && vv.width) || window.innerWidth;
    const vh = (vv && vv.height) || window.innerHeight;
    const barItems = [];
    const projV = new THREE.Vector3();
    for (const e of this.enemies) {
      if (!e.alive || (!e.isBoss && e.hp >= e.maxHp)) continue;
      if (Math.hypot(e.x - this.player.x, e.z - this.player.z) > 32) continue;
      projV.set(e.x, e.y + e.height + 0.45, e.z).project(this.world.camera);
      if (projV.z > 1) continue;
      barItems.push({
        x: (projV.x * 0.5 + 0.5) * vw,
        y: (-projV.y * 0.5 + 0.5) * vh,
        hp: e.hp,
        maxHp: e.maxHp,
        isBoss: e.isBoss,
      });
    }
    this.hud.updateEnemyBars(barItems);

    // Build objective & prompt text
    const lang = this.state.lang;
    let objectiveText = t(lang, 'objSandbox');
    if (!this.state.isSandbox) {
      const stageEnemies = this.enemies.filter((e) => e.stageIndex === this.state.stageIndex);
      const alive = stageEnemies.filter((e) => e.alive).length;
      if (alive > 0) {
        objectiveText = `${t(lang, 'objDefeat')} (${stageEnemies.length - alive}/${stageEnemies.length})`;
      } else if (this.state.stageIndex === 2) {
        const gateDone = this.interactables.find((x) => x.id === 'gate-3')?.cleared;
        const chestDone = this.interactables.find((x) => x.id === 'chest-3')?.cleared;
        objectiveText = !gateDone
          ? t(lang, 'objGate')
          : !chestDone
            ? t(lang, 'objChest')
            : t(lang, 'objSummit');
      } else {
        objectiveText = t(lang, 'objGate');
      }
    }

    let interactText = '';
    let interactLocked = false;
    if (nearest) {
      const unlocked = this._isInteractableUnlocked(nearest);
      const lbl = lang === 'zh' ? nearest.labelZh : nearest.labelEn;
      if (!unlocked) {
        const hintKey = nearest.kind === 'gold_portal' ? 'lockedPortalEnemies' : 'lockedGateHint';
        interactText = `${lbl} — ${t(lang, hintKey)}`;
        interactLocked = true;
      } else {
        const prefix = this.input.isTouchMode() ? t(lang, 'promptTapPrefix') : t(lang, 'promptPrefix');
        interactText = `${prefix} ${lbl}`;
      }
    }

    this.hud.update(dt, {
      state: this.state,
      player: this.player,
      objectiveText,
      interactText,
      interactLocked,
      pointerLocked: this.input.pointerLocked,
    });
    if (!this.state.isSandbox) {
      const ultReadyNow = this.player.ultEnergy >= COMBAT.ultMaxEnergy;
      if (ultReadyNow && !this._ultWasReady) {
        this.tutorial.notifyUltReady();
      }
      this._ultWasReady = ultReadyNow;

      if (nearest && nearest.kind === 'gold_portal' && !nearest.cleared) {
        this.tutorial.notifyNearGoldPortal();
      }
      for (const sw of this.sealWalls) {
        if (!sw.active || sw.kind !== 'stage_seal' || sw.id.includes('-wing-')) continue;
        if (Math.abs(sw.y - this.player.y) <= 3.5 && Math.hypot(sw.x - this.player.x, sw.z - this.player.z) <= 3.2) {
          this.tutorial.notifySealBlocked();
          break;
        }
      }

      const gate1Done = !!this.interactables.find((x) => x.id === 'gate-1')?.cleared;
      const gate2Done = !!this.interactables.find((x) => x.id === 'gate-2')?.cleared;
      const nearStage1Enemy = this.enemies.some(
        (e) => e.alive && e.stageIndex === 0 && Math.abs(e.y - this.player.y) <= 3.5 && Math.hypot(e.x - this.player.x, e.z - this.player.z) <= 12.5,
      );
      const nearStage2Enemy = this.enemies.some(
        (e) => e.alive && e.stageIndex === 1 && Math.abs(e.y - this.player.y) <= 3.5 && Math.hypot(e.x - this.player.x, e.z - this.player.z) <= 14.0,
      );
      const nearUnlockedQuizGate = !!(nearest && !nearest.cleared && nearest.mode === 'quiz' && this._isInteractableUnlocked(nearest));
      const nearUnlockedDcGate = !!(nearest && !nearest.cleared && nearest.mode === 'dotcross' && this._isInteractableUnlocked(nearest));
      this.tutorial.tick(dt, {
        stageIndex: this.state.stageIndex,
        worldLoaded: this.worldLoaded,
        checkpointId: this.currentCheckpoint?.id || 'start',
        s1Done: gate1Done,
        s2Done: gate2Done,
        nearStage1Enemy,
        nearStage2Enemy,
        nearUnlockedQuizGate,
        nearUnlockedDcGate,
      });
      this._syncSpotlightFreeze();
      this.hud.updateTutorial(this._buildTutorialSnapshot(), this.state.lang);
    }
    this.touchUI.update(this.player);
  }
}

new BondQuestApp();
