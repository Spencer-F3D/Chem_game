// Guided 5-Phase New-Player Tutorial & Solo Trial State Machine
// Zero DOM dependencies so it can be unit-tested directly in scripts/verify.mjs.

const COMPASS_SECTORS = [
  { arrow: '↑', key: 'dirAhead' },
  { arrow: '↗', key: 'dirFrontRight' },
  { arrow: '→', key: 'dirRight' },
  { arrow: '↘', key: 'dirBackRight' },
  { arrow: '↓', key: 'dirBehind' },
  { arrow: '↙', key: 'dirBackLeft' },
  { arrow: '←', key: 'dirLeft' },
  { arrow: '↖', key: 'dirFrontLeft' },
];

// Forced freeze-frame spotlight tutorial gates (Phases 0-2 only; CP3 Outpost & CP4 Boss stay 100% solo)
export const TUTORIAL_GATES = {
  move: {
    id: 'move',
    titleKey: 'gateMoveTitle',
    descKey: 'gateMoveDesc',
    keyBadgeEn: 'W / ↑',
    keyBadgeZh: 'W / ↑',
    touchBadgeKey: 'gateMoveTouchBadge',
    allowedCodes: ['KeyW', 'ArrowUp'],
    allowPointerAttack: false,
    touchTargetId: 'touchJoystick',
    pcHighlightId: null,
    actionType: 'move',
  },
  jump: {
    id: 'jump',
    titleKey: 'gateJumpTitle',
    descKey: 'gateJumpDesc',
    keyBadgeEn: 'SPACE',
    keyBadgeZh: 'SPACE 空白鍵',
    touchBadgeKey: 'gateJumpTouchBadge',
    allowedCodes: ['Space'],
    allowPointerAttack: false,
    touchTargetId: 'btnTouchJump',
    pcHighlightId: null,
    actionType: 'jump',
  },
  dash: {
    id: 'dash',
    titleKey: 'gateDashTitle',
    descKey: 'gateDashDesc',
    keyBadgeEn: 'SHIFT',
    keyBadgeZh: 'SHIFT',
    touchBadgeKey: 'gateDashTouchBadge',
    allowedCodes: ['ShiftLeft', 'ShiftRight'],
    allowPointerAttack: false,
    touchTargetId: 'btnTouchDash',
    pcHighlightId: null,
    actionType: 'dash',
  },
  attack: {
    id: 'attack',
    titleKey: 'gateAttackTitle',
    descKey: 'gateAttackDesc',
    keyBadgeEn: 'LMB / J',
    keyBadgeZh: '滑鼠左鍵 / J',
    touchBadgeKey: 'gateAttackTouchBadge',
    allowedCodes: ['KeyJ'],
    allowPointerAttack: true,
    touchTargetId: 'btnTouchAttack',
    pcHighlightId: 'slotNormal',
    actionType: 'attack',
  },
  interact_quiz: {
    id: 'interact_quiz',
    titleKey: 'gateQuizTitle',
    descKey: 'gateQuizDesc',
    keyBadgeEn: 'E',
    keyBadgeZh: 'E',
    touchBadgeKey: 'gateInteractTouchBadge',
    allowedCodes: ['KeyE'],
    allowPointerAttack: false,
    touchTargetId: 'interactPrompt',
    pcHighlightId: 'interactPrompt',
    actionType: 'interact',
  },
  skill: {
    id: 'skill',
    titleKey: 'gateSkillTitle',
    descKey: 'gateSkillDesc',
    keyBadgeEn: 'Q / K',
    keyBadgeZh: 'Q / K',
    touchBadgeKey: 'gateSkillTouchBadge',
    allowedCodes: ['KeyQ', 'KeyK'],
    allowPointerAttack: false,
    touchTargetId: 'btnTouchSkill',
    pcHighlightId: 'slotSkill',
    actionType: 'skill',
  },
  ult: {
    id: 'ult',
    titleKey: 'gateUltTitle',
    descKey: 'gateUltDesc',
    keyBadgeEn: 'F',
    keyBadgeZh: 'F',
    touchBadgeKey: 'gateUltTouchBadge',
    allowedCodes: ['KeyF'],
    allowPointerAttack: false,
    touchTargetId: 'btnTouchUlt',
    pcHighlightId: 'slotUlt',
    actionType: 'ult',
  },
  interact_dc: {
    id: 'interact_dc',
    titleKey: 'gateDcTitle',
    descKey: 'gateDcDesc',
    keyBadgeEn: 'E',
    keyBadgeZh: 'E',
    touchBadgeKey: 'gateInteractTouchBadge',
    allowedCodes: ['KeyE'],
    allowPointerAttack: false,
    touchTargetId: 'interactPrompt',
    pcHighlightId: 'interactPrompt',
    actionType: 'interact',
  },
};

export function computeRelativeCompass(playerPos, targetPos, cameraYaw) {
  const dx = targetPos.x - playerPos.x;
  const dy = (targetPos.y ?? playerPos.y) - playerPos.y;
  const dz = targetPos.z - playerPos.z;
  const horizDist = Math.hypot(dx, dz);
  const dist = Math.hypot(dx, dy, dz);

  // Camera forward when yaw=0 is (0, 0, -1); right is (+1, 0, 0)
  const fwdX = -Math.sin(cameraYaw);
  const fwdZ = -Math.cos(cameraYaw);
  const rightX = Math.cos(cameraYaw);
  const rightZ = -Math.sin(cameraYaw);

  const fwdDot = dx * fwdX + dz * fwdZ;
  const rightDot = dx * rightX + dz * rightZ;
  const angle = Math.atan2(rightDot, fwdDot); // -PI..PI, 0 = ahead, +PI/2 = right

  const idx = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
  const sector = COMPASS_SECTORS[idx];
  const elev = dy >= 4.0 ? 'up' : dy <= -4.0 ? 'down' : 'level';

  return {
    arrow: sector.arrow,
    dirKey: sector.key,
    dist: Math.round(dist),
    horizDist: Math.round(horizDist),
    elev,
  };
}

export class TutorialGuide {
  constructor() {
    this.reset();
  }

  reset() {
    this.phaseIndex = 0; // 0: basics, 1: combat+quiz, 2: skills+dotcross, 3: solo outpost, 4: solo boss
    this.actions = {
      movedDist: 0,
      moved: false,
      lookDelta: 0,
      looked: false,
      jumped: false,
      dashed: false,
      attackHit: false,
      skillCast: false,
      ultCast: false,
      quizOpened: false,
      dotCrossOpened: false,
    };
    this.triggeredTips = new Set();
    this.tipQueue = [];
    this.activeTip = null;
    this.activeTipTimer = 0;
    this.collapsed = false;
    this.lastPlayerPos = null;
    this._sealBumpCooldown = 0;

    // Forced freeze-frame spotlight gate state
    this.completedGates = new Set();
    this.activeGate = null;
    this.gateCooldown = 0;
  }

  isFrozen() {
    return this.activeGate !== null;
  }

  triggerGate(gateId, { ignoreCooldown = false } = {}) {
    if (this.phaseIndex >= 3) return false; // Never freeze during CP3 Outpost or CP4 Boss solo trials
    if (this.activeGate) return false;
    if (!ignoreCooldown && this.gateCooldown > 0) return false;
    if (this.completedGates.has(gateId)) return false;
    const def = TUTORIAL_GATES[gateId];
    if (!def) return false;
    this.activeGate = def;
    return true;
  }

  matchesGateKey(code) {
    if (!this.activeGate) return false;
    return this.activeGate.allowedCodes.includes(code);
  }

  completeActiveGate() {
    if (!this.activeGate) return null;
    const done = this.activeGate;
    this.completedGates.add(done.id);
    this.activeGate = null;
    this.gateCooldown = 0.9;

    // Mark corresponding checklist action immediately when player performs the gated input
    if (done.id === 'jump') this.actions.jumped = true;
    else if (done.id === 'dash') this.actions.dashed = true;
    else if (done.id === 'skill') this.actions.skillCast = true;
    else if (done.id === 'ult') this.actions.ultCast = true;
    return done;
  }

  toggleCollapsed() {
    this.collapsed = !this.collapsed;
    return this.collapsed;
  }

  queueTip(tipId, textKey, duration = 5.5, { once = true, priority = false } = {}) {
    if (once && this.triggeredTips.has(tipId)) return false;
    if (once) this.triggeredTips.add(tipId);
    const entry = { id: tipId, textKey, duration };
    if (priority) {
      this.activeTip = entry;
      this.activeTipTimer = duration;
    } else if (!this.activeTip) {
      this.activeTip = entry;
      this.activeTipTimer = duration;
    } else {
      // Avoid duplicate queued tip
      if (!this.tipQueue.some((t) => t.id === tipId)) {
        this.tipQueue.push(entry);
      }
    }
    return true;
  }

  notifyStart() {
    this.queueTip('welcome', 'tipWelcome', 6.0);
    this.triggerGate('move', { ignoreCooldown: true });
  }

  notifyMove(playerPos) {
    if (!this.lastPlayerPos) {
      this.lastPlayerPos = { x: playerPos.x, z: playerPos.z };
      return;
    }
    const step = Math.hypot(playerPos.x - this.lastPlayerPos.x, playerPos.z - this.lastPlayerPos.z);
    this.lastPlayerPos.x = playerPos.x;
    this.lastPlayerPos.z = playerPos.z;
    if (step > 0 && step < 5.0 && !this.actions.moved) {
      this.actions.movedDist += step;
      if (this.actions.movedDist >= 2.5) {
        this.actions.moved = true;
      }
    }
  }

  notifyLook(dx, dy) {
    if (this.actions.looked) return;
    this.actions.lookDelta += Math.abs(dx) + Math.abs(dy);
    if (this.actions.lookDelta >= 60) {
      this.actions.looked = true;
    }
  }

  notifyJump() {
    this.actions.jumped = true;
  }

  notifyDash() {
    this.actions.dashed = true;
  }

  notifyNormalHit() {
    this.actions.attackHit = true;
  }

  notifySkillCast() {
    this.actions.skillCast = true;
  }

  notifyUltCast() {
    this.actions.ultCast = true;
  }

  notifyUltReady() {
    this.queueTip('ult_ready', 'tipUltReady', 5.5);
    if (this.phaseIndex <= 2) {
      this.triggerGate('ult', { ignoreCooldown: true });
    }
  }

  notifyPlayerHurt(hpRatio) {
    this.queueTip('first_hurt', 'tipFirstHurt', 5.5);
    if (hpRatio <= 0.4) {
      this.queueTip('low_hp', 'tipLowHp', 5.5);
    }
  }

  notifyNearGoldPortal() {
    this.queueTip('gold_portal', 'tipGoldPortal', 5.5);
  }

  notifySealBlocked() {
    if (this._sealBumpCooldown > 0) return;
    this._sealBumpCooldown = 4.5;
    this.queueTip('seal_wall', 'tipSealWall', 5.0, { once: true, priority: true });
  }

  notifyQuizOpen() {
    this.actions.quizOpened = true;
    this.queueTip('quiz_open', 'tipQuizExplain', 5.5);
  }

  notifyDotCrossOpen() {
    this.actions.dotCrossOpened = true;
    this.queueTip('dc_open', 'tipDotCrossExplain', 5.5);
  }

  notifyStageEnemiesCleared(stageIdx) {
    if (stageIdx === 0) {
      this.queueTip('s1_cleared', 'tipS1Cleared', 5.5, { priority: true });
    } else if (stageIdx === 1) {
      this.queueTip('s2_cleared', 'tipS2Cleared', 5.5, { priority: true });
    } else if (stageIdx === 2) {
      this.queueTip('boss_cleared', 'tipBossCleared', 5.5, { priority: true });
    }
  }

  notifyOutpostCleared() {
    this.queueTip('outpost_cleared', 'tipOutpostCleared', 5.5, { priority: true });
  }

  notifyCheckpoint(cpId) {
    if (cpId === 'stage1') {
      if (this.phaseIndex < 1) this.phaseIndex = 1;
      this.queueTip('enter_cp1', 'tipEnterStage1', 6.0, { priority: true });
    } else if (cpId === 'stage2') {
      if (this.phaseIndex < 2) this.phaseIndex = 2;
      this.queueTip('enter_cp2', 'tipEnterStage2', 6.0, { priority: true });
    } else if (cpId === 'stage3') {
      if (this.phaseIndex < 3) this.phaseIndex = 3;
      this.queueTip('enter_cp3', 'tipEnterOutpost', 6.5, { priority: true });
    } else if (cpId === 'stage4') {
      if (this.phaseIndex < 4) this.phaseIndex = 4;
      this.queueTip('enter_cp4', 'tipEnterBoss', 6.5, { priority: true });
    }
  }

  tick(dt, context) {
    if (this._sealBumpCooldown > 0) this._sealBumpCooldown = Math.max(0, this._sealBumpCooldown - dt);
    if (this.gateCooldown > 0) this.gateCooldown = Math.max(0, this.gateCooldown - dt);

    // Sync phase forward with progression (never regresses backward)
    const {
      stageIndex = 0,
      worldLoaded = true,
      checkpointId = 'start',
      s1Done = false,
      s2Done = false,
      nearStage1Enemy = false,
      nearStage2Enemy = false,
      nearUnlockedQuizGate = false,
      nearUnlockedDcGate = false,
    } = context;

    if (!worldLoaded) {
      // Legacy whitebox fallback: 0 basics -> 1 stage1 -> 2 stage2 -> 4 boss stage3
      const basicsDone = this.actions.moved && this.actions.jumped && this.actions.dashed;
      if (stageIndex === 0 && (basicsDone || this.actions.attackHit) && this.phaseIndex < 1) {
        this.phaseIndex = 1;
      } else if (stageIndex === 1 && this.phaseIndex < 2) {
        this.phaseIndex = 2;
      } else if (stageIndex >= 2 && this.phaseIndex < 4) {
        this.phaseIndex = 4;
      }
    } else {
      if ((checkpointId === 'stage1' || this.actions.attackHit) && this.phaseIndex < 1) {
        this.phaseIndex = 1;
      }
      if ((s1Done || stageIndex >= 1 || checkpointId === 'stage2') && this.phaseIndex < 2) {
        this.phaseIndex = 2;
      }
      if ((s2Done || stageIndex >= 2 || checkpointId === 'stage3') && this.phaseIndex < 3) {
        this.phaseIndex = 3;
      }
      if (checkpointId === 'stage4' && this.phaseIndex < 4) {
        this.phaseIndex = 4;
      }
    }

    // Check basics completion hint at CP0
    if (
      this.phaseIndex === 0 &&
      this.actions.moved &&
      this.actions.looked &&
      this.actions.jumped &&
      this.actions.dashed
    ) {
      this.queueTip('basics_done', 'tipBasicsDone', 5.5);
    }

    // Auto-trigger contextual freeze-frame spotlight gates (only in tutorial phases 0-2)
    if (!this.activeGate && this.phaseIndex <= 2 && this.gateCooldown <= 0) {
      if (this.phaseIndex === 0) {
        if (!this.completedGates.has('move')) {
          this.triggerGate('move');
        } else if (this.actions.moved && !this.completedGates.has('jump')) {
          this.triggerGate('jump');
        } else if (this.actions.jumped && !this.completedGates.has('dash')) {
          this.triggerGate('dash');
        }
      } else if (this.phaseIndex === 1) {
        if (nearStage1Enemy && !this.completedGates.has('attack')) {
          this.triggerGate('attack');
        } else if (nearUnlockedQuizGate && !this.completedGates.has('interact_quiz')) {
          this.triggerGate('interact_quiz');
        }
      } else if (this.phaseIndex === 2) {
        if (nearStage2Enemy && !this.completedGates.has('skill')) {
          this.triggerGate('skill');
        } else if (nearUnlockedDcGate && !this.completedGates.has('interact_dc')) {
          this.triggerGate('interact_dc');
        }
      }
    }

    // Advance active coach tip timer
    if (this.activeTip) {
      this.activeTipTimer -= dt;
      if (this.activeTipTimer <= 0) {
        this.activeTip = this.tipQueue.shift() || null;
        this.activeTipTimer = this.activeTip ? this.activeTip.duration : 0;
      }
    }
  }

  getSnapshot({
    player,
    cameraYaw,
    enemies,
    interactables,
    checkpoints,
    worldLoaded,
    summitGoal = null,
  }) {
    const countGroup = (predicate) => {
      const list = enemies.filter(predicate);
      const alive = list.filter((e) => e.alive);
      return { total: list.length, killed: list.length - alive.length, aliveList: alive };
    };

    const s1 = countGroup((e) => e.stageIndex === 0);
    const s2 = countGroup((e) => e.stageIndex === 1);
    const outpost = countGroup((e) => e.enemyGroup === 'outpost');
    const bossRoom = countGroup((e) => e.stageIndex === 2);

    const gate1 = interactables.find((x) => x.id === 'gate-1');
    const gate2 = interactables.find((x) => x.id === 'gate-2');
    const gate3 = interactables.find((x) => x.id === 'gate-3');
    const chest3 = interactables.find((x) => x.id === 'chest-3');

    const cpById = (id) => (checkpoints || []).find((c) => c.id === id);

    let badgeKey = 'tutBadgeGuide';
    let titleKey = 'tutPhase0Title';
    let noteKey = 'tutPhase0Note';
    let isSolo = false;
    let steps = [];
    let targetPos = null;
    let targetLabelKey = 'tutTargetStage1';

    if (this.phaseIndex === 0) {
      badgeKey = 'tutBadgeStep1';
      titleKey = 'tutPhase0Title';
      noteKey = 'tutPhase0Note';
      steps = [
        { id: 'move', labelKey: 'tutStepMove', done: this.actions.moved },
        { id: 'look', labelKey: 'tutStepLook', done: this.actions.looked },
        { id: 'jump', labelKey: 'tutStepJump', done: this.actions.jumped },
        { id: 'dash', labelKey: 'tutStepDash', done: this.actions.dashed },
      ];
      const cp1 = cpById('stage1');
      if (worldLoaded && cp1) {
        targetPos = { x: cp1.x, y: cp1.y, z: cp1.z };
        targetLabelKey = 'tutTargetStage1';
      } else if (s1.aliveList[0]) {
        targetPos = s1.aliveList[0];
        targetLabelKey = 'tutTargetEnemy';
      }
    } else if (this.phaseIndex === 1) {
      badgeKey = 'tutBadgeStep2';
      titleKey = 'tutPhase1Title';
      noteKey = 'tutPhase1Note';
      steps = [
        { id: 'attack', labelKey: 'tutStepAttack', done: this.actions.attackHit },
        {
          id: 's1_enemies',
          labelKey: 'tutStepS1Enemies',
          done: s1.total > 0 && s1.killed >= s1.total,
          progress: `${s1.killed}/${s1.total}`,
        },
        { id: 's1_gate', labelKey: 'tutStepS1Gate', done: !!gate1?.cleared },
      ];
      if (s1.aliveList.length > 0) {
        targetPos = this._nearestOf(player, s1.aliveList);
        targetLabelKey = 'tutTargetEnemy';
      } else if (gate1 && !gate1.cleared) {
        targetPos = gate1;
        targetLabelKey = 'tutTargetGate1';
      } else {
        const cp2 = cpById('stage2');
        if (cp2) {
          targetPos = { x: cp2.x, y: cp2.y, z: cp2.z };
          targetLabelKey = 'tutTargetStage2';
        }
      }
    } else if (this.phaseIndex === 2) {
      badgeKey = 'tutBadgeStep3';
      titleKey = 'tutPhase2Title';
      noteKey = 'tutPhase2Note';
      steps = [
        { id: 'skill_q', labelKey: 'tutStepSkill', done: this.actions.skillCast },
        { id: 'ult_f', labelKey: 'tutStepUlt', done: this.actions.ultCast },
        {
          id: 's2_enemies',
          labelKey: 'tutStepS2Enemies',
          done: s2.total > 0 && s2.killed >= s2.total,
          progress: `${s2.killed}/${s2.total}`,
        },
        { id: 's2_gate', labelKey: 'tutStepS2Gate', done: !!gate2?.cleared },
      ];
      const cp2 = cpById('stage2');
      const farFromCp2 =
        worldLoaded && cp2 && Math.hypot(player.x - cp2.x, player.z - cp2.z) > 24 && Math.abs(player.y - cp2.y) > 3;
      if (farFromCp2) {
        targetPos = { x: cp2.x, y: cp2.y, z: cp2.z };
        targetLabelKey = 'tutTargetStage2';
      } else if (s2.aliveList.length > 0) {
        targetPos = this._nearestOf(player, s2.aliveList);
        targetLabelKey = 'tutTargetEnemy';
      } else if (gate2 && !gate2.cleared) {
        targetPos = gate2;
        targetLabelKey = 'tutTargetGate2';
      } else {
        const cp3 = cpById('stage3');
        if (cp3) {
          targetPos = { x: cp3.x, y: cp3.y, z: cp3.z };
          targetLabelKey = 'tutTargetOutpost';
        }
      }
    } else if (this.phaseIndex === 3) {
      badgeKey = 'tutBadgeSolo';
      titleKey = 'tutPhase3Title';
      noteKey = 'tutPhase3Note';
      isSolo = true;
      steps = [
        {
          id: 's3_outpost',
          labelKey: 'tutStepOutpost',
          done: outpost.total > 0 && outpost.killed >= outpost.total,
          progress: `${outpost.killed}/${outpost.total}`,
        },
        { id: 'reach_boss', labelKey: 'tutStepReachBoss', done: false },
      ];
      const cp3 = cpById('stage3');
      const farFromCp3 =
        worldLoaded && cp3 && Math.hypot(player.x - cp3.x, player.z - cp3.z) > 24 && Math.abs(player.y - cp3.y) > 3;
      if (farFromCp3 && outpost.aliveList.length > 0) {
        targetPos = { x: cp3.x, y: cp3.y, z: cp3.z };
        targetLabelKey = 'tutTargetOutpost';
      } else if (outpost.aliveList.length > 0) {
        targetPos = this._nearestOf(player, outpost.aliveList);
        targetLabelKey = 'tutTargetOutpostGuard';
      } else {
        const cp4 = cpById('stage4');
        if (cp4) {
          targetPos = { x: cp4.x, y: cp4.y, z: cp4.z };
          targetLabelKey = 'tutTargetBossSanctum';
        }
      }
    } else {
      badgeKey = 'tutBadgeBoss';
      titleKey = 'tutPhase4Title';
      noteKey = 'tutPhase4Note';
      isSolo = true;
      steps = [
        {
          id: 'boss_clear',
          labelKey: 'tutStepBossFight',
          done: bossRoom.total > 0 && bossRoom.killed >= bossRoom.total,
          progress: `${bossRoom.killed}/${bossRoom.total}`,
        },
        { id: 's3_gate', labelKey: 'tutStepS3Gate', done: !!gate3?.cleared },
        { id: 's3_chest', labelKey: 'tutStepS3Chest', done: !!chest3?.cleared },
        { id: 'summit_gate', labelKey: 'tutStepSummitGate', done: false },
      ];
      if (bossRoom.aliveList.length > 0) {
        const guards = bossRoom.aliveList.filter((e) => !e.isBoss);
        if (guards.length > 0) {
          targetPos = this._nearestOf(player, guards);
          targetLabelKey = 'tutTargetGuard';
        } else {
          targetPos = bossRoom.aliveList[0];
          targetLabelKey = 'tutTargetBoss';
        }
      } else if (gate3 && !gate3.cleared) {
        targetPos = gate3;
        targetLabelKey = 'tutTargetGate3';
      } else if (chest3 && !chest3.cleared) {
        targetPos = chest3;
        targetLabelKey = 'tutTargetChest3';
      } else if (summitGoal) {
        targetPos = summitGoal;
        targetLabelKey = 'tutTargetSummitGate';
      }
    }

    const compass = targetPos ? computeRelativeCompass(player, targetPos, cameraYaw) : null;

    return {
      phaseIndex: this.phaseIndex,
      isSolo,
      collapsed: this.collapsed,
      badgeKey,
      titleKey,
      noteKey,
      steps,
      compass,
      targetLabelKey,
      activeTip: this.activeTip,
      activeGate: this.activeGate,
    };
  }

  _nearestOf(player, list) {
    let best = list[0];
    let bestD = Infinity;
    for (const item of list) {
      const d = Math.hypot(item.x - player.x, item.z - player.z);
      if (d < bestD) {
        bestD = d;
        best = item;
      }
    }
    return best;
  }
}
