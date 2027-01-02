import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { APP_VERSION, COMBAT } from '../src/config/constants.js';
import { UI_STRINGS } from '../src/config/i18n.js';
import { COMPOUNDS, DOTCROSS, GIANT_IDS, GLOSSARY } from '../src/data/chemistry.js';
import { WORLD_MAP_LAYOUT } from '../src/data/stages.js';
import { buildCollisionGrid, makeTriangle, resolveActorVsMesh, resolveActorVsSealWalls, resolveCameraAntiClip } from '../src/engine/CollisionGrid.js';
import { isEffectivelyFullscreen, isFullscreenSupported, isStandaloneMode, shouldEnforceFullscreen } from '../src/engine/Fullscreen.js';
import { InputManager } from '../src/engine/Input.js';
import { clampToArena, raycastCameraDistance, resolveActorVsBoxes, resolveCircleVsCircle } from '../src/engine/Physics.js';
import { DotCrossSession } from '../src/gameplay/DotCrossEngine.js';
import { Enemy } from '../src/gameplay/Enemy.js';
import { Player } from '../src/gameplay/Player.js';
import { QuizSession, buildQuizSteps } from '../src/gameplay/QuizEngine.js';
import { TUTORIAL_GATES, TutorialGuide, computeRelativeCompass } from '../src/gameplay/TutorialGuide.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CJK_RE = /[\u4e00-\u9fff]/;

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`FAIL  ${name}\n      ${err.message}`);
  }
}

// 1. Build output checks
test('build output: site/index.html, .nojekyll, version.json, assets exist', () => {
  const siteDir = path.join(ROOT, 'site');
  assert.ok(existsSync(path.join(siteDir, 'index.html')), 'site/index.html missing');
  assert.ok(existsSync(path.join(siteDir, '.nojekyll')), 'site/.nojekyll missing');
  assert.ok(existsSync(path.join(siteDir, 'version.json')), 'site/version.json missing');
  const assets = readdirSync(path.join(siteDir, 'assets'));
  assert.ok(assets.some((f) => f.endsWith('.js')), 'bundled JS missing in site/assets');
  assert.ok(assets.some((f) => f.endsWith('.css')), 'bundled CSS missing in site/assets');
});

// 2. Chemistry dataset integrity
test('chemistry dataset: 67 compounds (23/27/17), 15 dot-cross, 14 glossary, >=15 traps', () => {
  assert.equal(COMPOUNDS.length, 67);
  assert.equal(COMPOUNDS.filter((c) => c.bond === 1).length, 23);
  assert.equal(COMPOUNDS.filter((c) => c.bond === 2).length, 27);
  assert.equal(COMPOUNDS.filter((c) => c.bond === 3).length, 17);
  assert.equal(DOTCROSS.length, 15);
  assert.equal(GLOSSARY.length, 14);
  assert.ok(COMPOUNDS.filter((c) => c.trap).length >= 15);
});

// 3. Pure-English Chemistry Enforcement
test('pure-English chemistry: zero CJK in all 67 quiz chains & 15 dot-cross diagrams', () => {
  for (const c of COMPOUNDS) {
    const steps = buildQuizSteps(c);
    assert.ok(steps.length >= 4, `${c.id} has fewer than 4 steps`);
    for (const s of steps) {
      assert.ok(!CJK_RE.test(s.prompt), `CJK in prompt for ${c.id}`);
      assert.ok(!CJK_RE.test(s.explain), `CJK in explain for ${c.id}`);
      for (const o of s.options) {
        assert.ok(!CJK_RE.test(o.label), `CJK in option for ${c.id}`);
        if (o.trapName) assert.ok(!CJK_RE.test(o.trapName), `CJK in trapName for ${c.id}`);
        if (o.trapWhy) assert.ok(!CJK_RE.test(o.trapWhy), `CJK in trapWhy for ${c.id}`);
      }
    }
  }
  for (const d of DOTCROSS) {
    assert.ok(!CJK_RE.test(d.hint.en), `CJK in dotcross hint ${d.id}`);
    const dc = new DotCrossSession(d.id);
    const res = dc.check();
    assert.ok(!CJK_RE.test(res.feedback), `CJK in dotcross feedback ${d.id}`);
  }
});

// 4. QuizEngine logic tests
test('QuizEngine: NH4Cl option, GIANT_IDS pairs skip, trap explanation & progression', () => {
  const nh4cl = buildQuizSteps('nh4cl');
  const ebeh = nh4cl.find((s) => s.id === 'ebeh');
  assert.ok(ebeh.options.some((o) => o.label.includes('NH₄⁺')), 'NH4Cl should use ion attraction option');

  for (const gid of GIANT_IDS) {
    const steps = buildQuizSteps(gid);
    assert.ok(!steps.some((s) => s.id === 'pairs'), `${gid} must not have pairs step`);
  }

  const sess = new QuizSession('nacl');
  // Advance to bond step (index 2)
  for (let i = 0; i < 2; i++) {
    const step = sess.currentStep();
    const okIdx = step.options.findIndex((o) => o.correct);
    const res = sess.submitOption(okIdx);
    assert.equal(res.correct, true);
    sess.advance();
  }
  const bondStep = sess.currentStep();
  const trapIdx = bondStep.options.findIndex((o) => o.isTrap);
  assert.ok(trapIdx >= 0, 'NaCl must include misconception trap');
  const trapRes = sess.submitOption(trapIdx);
  assert.equal(trapRes.correct, false);
  assert.equal(trapRes.isTrap, true);
  assert.ok(trapRes.explanation.length > 20);
});

// 5. DotCrossEngine logic tests across all 15 diagrams
test('DotCrossEngine: all 15 diagrams fail when blank and pass when solved', () => {
  for (const d of DOTCROSS) {
    const blank = new DotCrossSession(d.id);
    assert.equal(blank.check().correct, false, `${d.id} should fail when blank`);

    const solved = new DotCrossSession(d.id);
    if (solved.isIonic) {
      d.atoms.forEach((a, idx) => {
        solved.toggleAtomBracket(idx);
        solved.setAtomCharge(idx, a.charge);
        solved.setAtomLonePairs(idx, a.lonePairs);
      });
    } else {
      (d.bonds || []).forEach((b, idx) => solved.setBondPairs(idx, b.pairs));
      d.atoms.forEach((a, idx) => solved.setAtomLonePairs(idx, a.lonePairs));
    }
    const res = solved.check();
    assert.equal(res.correct, true, `${d.id} failed valid solution: ${res.feedback}`);
  }
});

// 6. Physics module tests
test('Physics: ground, platform landing, XZ box separation, exact overlap no-NaN, camera pullback', () => {
  const boxes = [{ minX: -2, maxX: 2, minY: 0, maxY: 1.5, minZ: -2, maxZ: 2, active: true }];

  // Landing on platform
  const actor = { x: 0, y: 1.48, z: 0, vy: -2 };
  const res = resolveActorVsBoxes(actor, boxes, 0.55, 1.65, 0.28);
  assert.equal(res.grounded, true);
  assert.equal(actor.y, 1.5);

  // Horizontal push out of box
  const sideActor = { x: 2.1, y: 0, z: 0, vy: 0 };
  resolveActorVsBoxes(sideActor, boxes, 0.55, 1.65, 0.28);
  assert.ok(sideActor.x >= 2.54, `expected pushed outside x>=2.55, got ${sideActor.x}`);

  // Exact overlap circle-circle should not produce NaN
  const a = { x: 5, z: 5 };
  const b = { x: 5, z: 5 };
  resolveCircleVsCircle(a, b, 0.55, 0.55, 0.5);
  assert.ok(Number.isFinite(a.x) && Number.isFinite(b.x) && a.x !== b.x);

  // Arena clamp
  const oob = { x: 999, z: -999 };
  clampToArena(oob, { minX: -28, maxX: 28, minZ: -118, maxZ: 14 }, 0.55);
  assert.equal(oob.x, 28 - 0.55);
  assert.equal(oob.z, -118 + 0.55);

  // Camera pullback
  const frac = raycastCameraDistance({ x: 0, y: 1.35, z: 5 }, { x: 0, y: 1.35, z: -5 }, boxes, 0.45);
  assert.ok(frac < 0.5, `camera ray should pull back before box, got frac=${frac}`);
});

// 7. i18n parity check
test('i18n: EN and ZH UI chrome keys match and are non-empty', () => {
  const enKeys = Object.keys(UI_STRINGS.en).sort();
  const zhKeys = Object.keys(UI_STRINGS.zh).sort();
  assert.deepEqual(enKeys, zhKeys);
  for (const k of enKeys) {
    assert.ok(UI_STRINGS.en[k].length > 0, `empty EN key ${k}`);
    assert.ok(UI_STRINGS.zh[k].length > 0, `empty ZH key ${k}`);
  }
});

// 8. Combat: enemy damage, i-frames, skill CD, and ultimate energy gates
test('combat: player takes enemy damage when not dashing, i-frames, skill & ult gates work', () => {
  const mkPlayerVisual = () => ({
    root: { position: { set() {} }, rotation: { y: 0 }, visible: true },
    bodyGroup: { scale: { set() {} } },
    cubeMat: { emissive: { setHex() {} }, emissiveIntensity: 0 },
    slashMat: { opacity: 0 },
    slashMesh: { rotation: { z: 0 } },
  });
  const mkEnemyVisual = () => ({
    root: { position: { set() {} }, rotation: { y: 0 }, visible: true },
    cyl: { scale: { set() {} } },
    cylMat: { emissive: { setHex() {} }, emissiveIntensity: 0 },
    windupRingMat: { opacity: 0 },
    height: 1.75,
    radius: 0.54,
  });

  const player = new Player(mkPlayerVisual());
  assert.equal(player.isInvulnerable(), false, 'player must NOT be invulnerable at rest');
  assert.equal(player.takeDamage(12, 0, 1), true, 'player should take damage when vulnerable');
  assert.equal(player.hp, 88);
  assert.equal(player.takeDamage(12, 0, 1), false, 'player should be protected by hurt i-frames');

  // Enemy windup strike hits player
  const freshPlayer = new Player(mkPlayerVisual());
  const enemy = new Enemy({ id: 't1', x: 0, z: 4.8, hp: 70, isBoss: false }, mkEnemyVisual());
  enemy.state = 'windup';
  enemy.stateTimer = 0.01;
  const strike = enemy.update(0.02, freshPlayer, []);
  assert.ok(strike && strike.damage === 12, 'enemy lunge should deliver 12 damage');
  assert.equal(freshPlayer.takeDamage(strike.damage, strike.nx, strike.nz), true);
  assert.equal(freshPlayer.hp, 88);

  // Skill & Ultimate gates
  const pressed = new Set(['KeyQ', 'KeyF']);
  const mockInput = {
    isDown: () => false,
    consumePress: (code) => pressed.delete(code),
    consumeAttack: () => false,
  };
  // First try: Q succeeds (grants 34 energy), F fails because ultEnergy is 34 < 100
  const res1 = freshPlayer.update(0.016, mockInput, 0, [], null);
  assert.ok(res1.skillCast && res1.skillCast.damage === COMBAT.skillDamage);
  assert.equal(res1.ultCast, null);
  assert.equal(freshPlayer.ultEnergy, COMBAT.skillEnergyGain);
  assert.ok(freshPlayer.skillCooldown > 0);

  // Fill energy to 100 and cast F
  freshPlayer.ultEnergy = COMBAT.ultMaxEnergy;
  pressed.add('KeyF');
  const res2 = freshPlayer.update(0.016, mockInput, 0, [], null);
  assert.ok(res2.ultCast && res2.ultCast.damage === COMBAT.ultDamage);
  assert.equal(freshPlayer.ultEnergy, 0);
  assert.equal(freshPlayer.hp, 100, 'ultimate should heal +15 back to 100');
});

// 9. Imported world.glb & CollisionGrid tests
test('world map asset: world.glb (glTF header), manifest.json, and CollisionGrid slope/camera math', () => {
  const worldPath = path.join(ROOT, 'site', 'assets', 'models', 'world.glb');
  assert.ok(existsSync(worldPath), 'site/assets/models/world.glb missing');
  const buf = readFileSync(worldPath);
  assert.equal(buf.subarray(0, 4).toString('ascii'), 'glTF', 'world.glb must start with glTF magic header');
  assert.ok(buf.length > 100000, 'world.glb unexpectedly small');

  const manifest = JSON.parse(readFileSync(path.join(ROOT, 'site', 'assets', 'models', 'manifest.json'), 'utf8'));
  assert.equal(manifest.world, './assets/models/world.glb');

  // Verify triangle-mesh slope grounding & anti-clip camera math
  const slopeTris = [
    makeTriangle(-4, 0, 0, 4, 0, 0, 4, 2, -6),
    makeTriangle(-4, 0, 0, 4, 2, -6, -4, 2, -6),
    // Back wall to test camera anti-clip
    makeTriangle(-4, 0, -6, 4, 0, -6, 4, 6, -6),
    makeTriangle(-4, 0, -6, 4, 6, -6, -4, 6, -6),
  ].filter(Boolean);
  const grid = buildCollisionGrid(slopeTris);
  const walker = { x: 0, y: 1.05, z: -3, vy: -1 };
  const col = resolveActorVsMesh(walker, grid, 0.55, 1.65, 0.48, true);
  assert.equal(col.grounded, true, 'walker should ground on slope triangle');
  // RIM_OFFSETS samples up to z - 0.40 (uphill), so max height at z=-3 is 3.4/3 ≈ 1.1333
  assert.ok(Math.abs(walker.y - 3.4 / 3) < 0.02, `expected uphill rim slope height ~1.133 at z=-3, got ${walker.y}`);

  const cam = resolveCameraAntiClip({ x: 0, y: 2, z: -2 }, { x: 0, y: 2, z: -10 }, grid);
  assert.equal(cam.clipped, true, 'camera ray should clip against wall triangle');
  assert.ok(cam.z > -6.0, `camera should stop in front of wall z=-6, got ${cam.z}`);

  // World map layout sanity
  assert.ok(WORLD_MAP_LAYOUT.checkpoints.length >= 4);
  assert.equal(WORLD_MAP_LAYOUT.enemies.length, 21);
  assert.equal(WORLD_MAP_LAYOUT.stageSealWalls.length, 5);
  assert.ok(WORLD_MAP_LAYOUT.stageSealWalls.some((sw) => sw.id === 'seal-s3-outpost'), 'CP3 outpost exit seal missing');
  for (const sw of WORLD_MAP_LAYOUT.stageSealWalls) {
    assert.ok(sw.width >= 13.0, `${sw.id} width ${sw.width} too narrow to seal corridor`);
    assert.ok(sw.height >= 9.0, `${sw.id} height ${sw.height} too low`);
    assert.ok(sw.thickness >= 1.0, `${sw.id} thickness ${sw.thickness} too thin`);
    assert.ok((sw.wings ?? 0) >= 4.0, `${sw.id} missing L/R wing walls`);
  }
  assert.equal(WORLD_MAP_LAYOUT.goldPortalGates.length, 6);
  for (const gp of WORLD_MAP_LAYOUT.goldPortalGates) {
    assert.ok(COMPOUNDS.some((c) => c.id === gp.compoundId), `gold portal ${gp.id} uses unknown compound ${gp.compoundId}`);
    assert.ok(gp.width >= 6.5 && gp.height >= 6.5, `gold portal ${gp.id} seal must cover pillar edges & lintel`);
  }
  assert.ok(WORLD_MAP_LAYOUT.stageInteractables.some((x) => x.id === 'gate-1'));
  assert.ok(WORLD_MAP_LAYOUT.stageInteractables.some((x) => x.id === 'gate-2'));
  assert.ok(WORLD_MAP_LAYOUT.stageInteractables.some((x) => x.id === 'gate-3'));
  assert.ok(WORLD_MAP_LAYOUT.stageInteractables.some((x) => x.id === 'chest-3'));
  assert.ok(WORLD_MAP_LAYOUT.summitGoal, 'summitGoal portal missing from WORLD_MAP_LAYOUT');
  assert.equal(WORLD_MAP_LAYOUT.summitGoal.kind, 'summit_portal');
  assert.ok(WORLD_MAP_LAYOUT.summitGoal.y >= 25.0, 'summitGoal must sit on top of Summit Goal floor');
  assert.ok(WORLD_MAP_LAYOUT.summitGoal.triggerRadius > 0 && WORLD_MAP_LAYOUT.summitGoal.promptRadius >= WORLD_MAP_LAYOUT.summitGoal.triggerRadius);

  // Oriented seal wall blocking, swept anti-tunneling dash guard & unlock behavior
  const testSeal = [{ id: 's1', x: 0, y: 0, z: 0, nx: 1, nz: 0, width: 5, height: 4, thickness: 0.4, active: true }];
  const blockedActor = { x: 0.2, y: 0, z: 0 };
  assert.equal(resolveActorVsSealWalls(blockedActor, testSeal, 0.55, 1.65), true, 'active seal wall should push player out');
  assert.ok(blockedActor.x >= 0.74, `expected player pushed outside x>=0.75, got ${blockedActor.x}`);
  const dashedActor = { x: -1.4, y: 0, z: 0 };
  assert.equal(resolveActorVsSealWalls(dashedActor, testSeal, 0.55, 1.65, 1.4, 0), true, 'swept dash across seal wall must be blocked');
  assert.ok(dashedActor.x >= 0.74, `swept dash should snap back to prev side x>=0.75, got ${dashedActor.x}`);
  testSeal[0].active = false;
  const openActor = { x: 0.2, y: 0, z: 0 };
  assert.equal(resolveActorVsSealWalls(openActor, testSeal, 0.55, 1.65), false, 'unlocked seal wall must not block');
});

// 10. Mobile & touch input support checks
test('mobile touch: viewport-fit meta, touch DOM shell, analog joystick & Player integration', () => {
  const html = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('viewport-fit=cover'), 'index.html missing viewport-fit=cover');
  assert.ok(html.includes('id="touchControls"'), 'missing #touchControls');
  assert.ok(html.includes('id="touchLookZone"'), 'missing #touchLookZone');
  assert.ok(html.includes('id="touchJoystick"'), 'missing #touchJoystick');
  assert.ok(html.includes('id="btnTouchAttack"'), 'missing #btnTouchAttack');
  assert.ok(html.includes('id="btnTouchJump"'), 'missing #btnTouchJump');
  assert.ok(html.includes('id="btnTouchDash"'), 'missing #btnTouchDash');
  assert.ok(html.includes('id="btnTouchSkill"'), 'missing #btnTouchSkill');
  assert.ok(html.includes('id="btnTouchUlt"'), 'missing #btnTouchUlt');
  assert.ok(html.includes('<button id="interactPrompt"'), '#interactPrompt must be a tappable button');

  const input = new InputManager(null);
  input.setGameplayActive(true);
  input.setTouchMove(0.6, -0.8);
  const mv = input.getMoveVector();
  assert.ok(Math.abs(mv.x - 0.6) < 1e-6 && Math.abs(mv.z - (-0.8)) < 1e-6 && Math.abs(mv.len - 1) < 1e-6);

  // Oversized vector clamps cleanly to unit circle
  input.setTouchMove(2, 0);
  const clamped = input.getMoveVector();
  assert.ok(Math.abs(clamped.x - 1) < 1e-6 && Math.abs(clamped.len - 1) < 1e-6);

  // Touch look & pinch zoom
  input.addTouchLook(14, -6);
  input.addTouchPinch(-1.2);
  const look = input.consumeLook();
  assert.equal(look.isTouch, true);
  assert.equal(look.dx, 14);
  assert.equal(look.dy, -6);
  assert.ok(Math.abs(look.wheel - (-1.2)) < 1e-6);

  // Touch attack, jump hold, dash, skill
  input.triggerTouchAttack();
  assert.equal(input.consumeAttack(), true);
  input.setTouchHeld('Space', true);
  assert.equal(input.isDown('Space'), true);
  assert.equal(input.consumePress('Space'), true);
  input.setTouchHeld('Space', false);
  assert.equal(input.isDown('Space'), false);

  // Player moves with analog touch stick & triggers touch skill
  const mkPlayerVisual = () => ({
    root: { position: { set() {} }, rotation: { y: 0 }, visible: true },
    bodyGroup: { scale: { set() {} } },
    cubeMat: { emissive: { setHex() {} }, emissiveIntensity: 0 },
    slashMat: { opacity: 0 },
    slashMesh: { rotation: { z: 0 } },
  });
  const p = new Player(mkPlayerVisual());
  const startZ = p.z;
  input.setTouchMove(0, -0.5);
  input.triggerTouchPress('KeyQ');
  const res = p.update(0.1, input, 0, [], null);
  assert.ok(p.z < startZ, `player should move forward (-Z) with analog stick, got z=${p.z}`);
  assert.ok(res.skillCast && res.skillCast.damage === COMBAT.skillDamage, 'touch Q should cast skill');

  // clearAll on pause/inactive resets stick & held buttons
  input.setTouchHeld('Space', true);
  input.setGameplayActive(false);
  assert.equal(input.getMoveVector().len, 0);
  assert.equal(input.isDown('Space'), false);
});

// 11. Enforced fullscreen, landscape orientation & PWA manifest checks
test('fullscreen enforcement: manifest.webmanifest landscape, guard modal, safe Node defaults', () => {
  const manifestPath = path.join(ROOT, 'site', 'manifest.webmanifest');
  assert.ok(existsSync(manifestPath), 'site/manifest.webmanifest missing');
  const m = JSON.parse(readFileSync(manifestPath, 'utf8'));
  assert.equal(m.display, 'fullscreen');
  assert.equal(m.orientation, 'landscape');

  const html = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('rel="manifest"'), 'index.html missing manifest link');
  assert.ok(html.includes('id="fullscreenGuard"'), 'missing #fullscreenGuard overlay');
  assert.ok(html.includes('id="fsGuardIcon"'), 'missing #fsGuardIcon rotate graphic');
  assert.ok(html.includes('id="btnEnterFullscreen"'), 'missing #btnEnterFullscreen button');
  assert.ok(html.includes('id="iosFullscreenTip"'), 'missing #iosFullscreenTip element');

  // Node environment safely reports unsupported & does not throw
  assert.equal(isStandaloneMode(), false);
  assert.equal(isFullscreenSupported(), false);
  assert.equal(isEffectivelyFullscreen(), false);
  assert.equal(shouldEnforceFullscreen(), false);
});

// 12. Imported enemy.glb & 8-clip animation state machine checks
test('enemy model asset: enemy.glb (glTF header), manifest.json, and GLB Enemy animation/root-motion lifecycle', () => {
  const enemyPath = path.join(ROOT, 'site', 'assets', 'models', 'enemy.glb');
  assert.ok(existsSync(enemyPath), 'site/assets/models/enemy.glb missing');
  const buf = readFileSync(enemyPath);
  assert.equal(buf.subarray(0, 4).toString('ascii'), 'glTF', 'enemy.glb must start with glTF magic header');
  assert.ok(buf.length > 500000, 'enemy.glb unexpectedly small');

  const manifest = JSON.parse(readFileSync(path.join(ROOT, 'site', 'assets', 'models', 'manifest.json'), 'utf8'));
  assert.equal(manifest.enemy, './assets/models/enemy.glb');

  const mkAction = () => ({
    setLoop() {},
    setEffectiveTimeScale() {},
    setEffectiveWeight() {},
    reset() {},
    play() {},
    stop() {},
    crossFadeTo() {},
    clampWhenFinished: false,
    enabled: false,
  });
  const clipNames = {
    Idle: { duration: 2.4 },
    Chase: { duration: 1.2 },
    Windup: { duration: 0.75 },
    Attack: { duration: 0.65 },
    Hurt: { duration: 1.0 },
    HurtQ: { duration: 2.0 },
    Die: { duration: 1.25 },
    DieF: { duration: 1.65 },
  };
  const rootBone = {
    position: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } },
    quaternion: { identity() {} },
  };
  const actions = new Map();
  const mkGlbEnemyVisual = (modelScale = 1.45) => ({
    root: { position: { set() {} }, rotation: { y: 0 }, visible: true },
    model: {},
    modelScale,
    mixer: {
      clipAction(clip) {
        if (!actions.has(clip)) actions.set(clip, mkAction());
        return actions.get(clip);
      },
      update() {},
      stopAllAction() {},
      uncacheRoot() {},
    },
    clips: clipNames,
    rootBone,
    flashMats: [],
    shadowMat: { opacity: 0.36 },
    height: Number((1.75 * modelScale).toFixed(2)),
    radius: Number((0.54 * modelScale).toFixed(2)),
    isGLB: true,
  });

  const e = new Enemy({ id: 'g1', x: 0, z: 0, hp: 100, isBoss: false }, mkGlbEnemyVisual(1.45));
  assert.equal(e.isGLB, true);
  assert.equal(e.activeAnim, 'Idle');
  assert.ok(e.height >= 1.65 * 1.5, `GLB enemy height ${e.height} must be >= 1.5x player height (2.475m)`);

  // Normal hit triggers Hurt without duplicate velocity knockback
  e.takeDamage(20, 0, -1, 'normal');
  assert.equal(e.state, 'hurt');
  assert.equal(e.activeAnim, 'Hurt');
  assert.equal(e.vx, 0);
  assert.equal(e.vz, 0);

  // Simulate Root Motion backward step committed on Q-skill re-stagger (scaled by modelScale 1.45)
  e.rotY = 0; // facing +Z, Root.z = -0.38 * 1.45 -> world z -= 0.551
  rootBone.position.z = -0.38;
  e.takeDamage(25, 0, -1, 'skill');
  assert.equal(e.state, 'hurt_q');
  assert.equal(e.activeAnim, 'HurtQ');
  assert.ok(Math.abs(e.z - (-0.38 * 1.45)) < 1e-4, `expected scaled Root motion commit z=${-0.38 * 1.45}, got ${e.z}`);
  assert.equal(rootBone.position.z, 0, 'rootBone must reset after commit');

  // Lethal Ultimate triggers DieF, stays visible until deathHoldDuration passes
  const killed = e.takeDamage(200, 0, -1, 'ult');
  assert.equal(killed, true);
  assert.equal(e.alive, false);
  assert.equal(e.state, 'dying');
  assert.equal(e.activeAnim, 'DieF');
  assert.equal(e.mesh.visible, true);
  e.updateDeath(0.5);
  assert.equal(e.mesh.visible, true);
  e.updateDeath(3.0);
  assert.equal(e.mesh.visible, false);
  assert.equal(e.state, 'dead');
});

// 13. Guided 5-phase TutorialGuide & relative compass checks
test('TutorialGuide: 5-phase progression, action checklist, solo outpost/boss handoff, compass & no red-ring copy', () => {
  const html = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('id="tutorialCard"'), 'index.html missing #tutorialCard');
  assert.ok(html.includes('id="coachTip"'), 'index.html missing #coachTip');
  assert.ok(html.includes('id="btnTutToggle"'), 'index.html missing #btnTutToggle');

  // Ensure no stale red-ring telegraphs in tutorial i18n strings
  for (const lang of ['en', 'zh']) {
    for (const [k, v] of Object.entries(UI_STRINGS[lang])) {
      assert.ok(!v.includes('紅圈') && !/red\s+ring/i.test(v), `stale red-ring wording in ${lang}.${k}`);
    }
  }

  // Compass relative direction checks (yaw=0 faces -Z, right is +X)
  const ahead = computeRelativeCompass({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -10 }, 0);
  assert.equal(ahead.dirKey, 'dirAhead');
  assert.equal(ahead.arrow, '↑');
  assert.equal(ahead.dist, 10);
  const rightUp = computeRelativeCompass({ x: 0, y: 0, z: 0 }, { x: 10, y: 6, z: 0 }, 0);
  assert.equal(rightUp.dirKey, 'dirRight');
  assert.equal(rightUp.arrow, '→');
  assert.equal(rightUp.elev, 'up');

  const guide = new TutorialGuide();
  guide.notifyStart();
  assert.equal(guide.phaseIndex, 0);
  assert.equal(guide.activeTip?.id, 'welcome');

  // Complete basic actions
  guide.notifyMove({ x: 0, z: 0 });
  guide.notifyMove({ x: 3, z: 0 });
  guide.notifyLook(80, 0);
  guide.notifyJump();
  guide.notifyDash();

  const mockEnemies = [
    { stageIndex: 0, alive: true, x: -6, y: -5, z: 16, isBoss: false },
    { stageIndex: 1, alive: true, x: 19, y: 5.5, z: -50, isBoss: false },
    { stageIndex: -2, enemyGroup: 'outpost', alive: true, x: -44, y: 13, z: 64, isBoss: false },
    { stageIndex: 2, alive: true, x: 13, y: 21, z: -6, isBoss: false },
    { stageIndex: 2, alive: true, x: 14, y: 21, z: -14, isBoss: true },
  ];
  const mockInteractables = [
    { id: 'gate-1', x: 1.5, y: -5, z: 20, cleared: false },
    { id: 'gate-2', x: 18, y: 5.5, z: -62, cleared: false },
    { id: 'gate-3', x: 5.5, y: 21, z: -19.5, cleared: false },
    { id: 'chest-3', x: 11.5, y: 21, z: -24.5, cleared: false },
  ];

  guide.tick(0.1, { stageIndex: 0, worldLoaded: true, checkpointId: 'start', s1Done: false, s2Done: false });
  const snap0 = guide.getSnapshot({
    player: { x: -66, y: 2, z: 10 },
    cameraYaw: 0,
    enemies: mockEnemies,
    interactables: mockInteractables,
    checkpoints: WORLD_MAP_LAYOUT.checkpoints,
    worldLoaded: true,
  });
  assert.equal(snap0.isSolo, false);
  assert.ok(snap0.steps.every((s) => s.done), 'all 4 phase-0 basic steps should be marked done');
  assert.ok(snap0.compass && snap0.compass.dist > 0);

  // Advance to CP1 -> CP2 -> CP3 (solo outpost) -> CP4 (solo boss)
  guide.notifyCheckpoint('stage1');
  assert.equal(guide.phaseIndex, 1);
  guide.notifyNormalHit();
  guide.notifyCheckpoint('stage2');
  assert.equal(guide.phaseIndex, 2);
  guide.notifySkillCast();
  guide.notifyUltCast();
  guide.notifyCheckpoint('stage3');
  assert.equal(guide.phaseIndex, 3);
  const snap3 = guide.getSnapshot({
    player: { x: -48, y: 13, z: 52 },
    cameraYaw: 0,
    enemies: mockEnemies,
    interactables: mockInteractables,
    checkpoints: WORLD_MAP_LAYOUT.checkpoints,
    worldLoaded: true,
  });
  assert.equal(snap3.isSolo, true, 'CP3 outpost trial must switch to solo mode');
  assert.equal(snap3.badgeKey, 'tutBadgeSolo');

  guide.notifyCheckpoint('stage4');
  assert.equal(guide.phaseIndex, 4);
  const snap4 = guide.getSnapshot({
    player: { x: 27, y: 21, z: -2 },
    cameraYaw: 0,
    enemies: mockEnemies,
    interactables: mockInteractables,
    checkpoints: WORLD_MAP_LAYOUT.checkpoints,
    worldLoaded: true,
  });
  assert.equal(snap4.isSolo, true, 'CP4 boss sanctum must stay in solo mode');
  assert.equal(snap4.badgeKey, 'tutBadgeBoss');
  assert.equal(snap4.targetLabelKey, 'tutTargetGuard', 'boss room should guide to guards before boss');

  // After clearing Boss room, Gate 3, and Reward Chest, guide compass should point to Summit Gate
  const clearedEnemies = mockEnemies.map((e) => ({ ...e, alive: false }));
  const clearedInteractables = mockInteractables.map((x) => ({ ...x, cleared: true }));
  const snapSummit = guide.getSnapshot({
    player: { x: 11.5, y: 21, z: -24.5 },
    cameraYaw: 0,
    enemies: clearedEnemies,
    interactables: clearedInteractables,
    checkpoints: WORLD_MAP_LAYOUT.checkpoints,
    worldLoaded: true,
    summitGoal: WORLD_MAP_LAYOUT.summitGoal,
  });
  assert.equal(snapSummit.targetLabelKey, 'tutTargetSummitGate', 'after chest-3, compass must point to Summit Gate');
  assert.ok(snapSummit.compass && snapSummit.compass.dist > 10, 'summit gate compass should show distance');
  assert.ok(snapSummit.steps.some((s) => s.id === 'summit_gate' && !s.done), 'summit_gate step must remain pending until reached');

  // Forced freeze-frame spotlight gate checks (PC key whitelist + mobile touch target DOM + solo never freezes)
  assert.ok(html.includes('id="tutorialSpotlight"'), 'index.html missing #tutorialSpotlight');
  assert.ok(html.includes('id="tutGateCard"'), 'index.html missing #tutGateCard');
  for (const gate of Object.values(TUTORIAL_GATES)) {
    assert.ok(gate.allowedCodes.length >= 1 && gate.allowedCodes.length <= 2, `${gate.id} should restrict to 1-2 keys`);
    assert.ok(html.includes(`id="${gate.touchTargetId}"`), `touch target #${gate.touchTargetId} missing in index.html`);
  }

  const g2 = new TutorialGuide();
  g2.notifyStart();
  assert.equal(g2.isFrozen(), true, 'start should freeze on move gate');
  assert.equal(g2.activeGate.id, 'move');
  assert.equal(g2.matchesGateKey('KeyW'), true);
  assert.equal(g2.matchesGateKey('ArrowUp'), true);
  assert.equal(g2.matchesGateKey('KeyS'), false, 'non-target keys must be rejected');
  assert.equal(g2.matchesGateKey('Space'), false, 'Space must be rejected during move gate');
  g2.completeActiveGate();
  assert.equal(g2.isFrozen(), false);

  // Solo phases (CP3 & CP4) must never trigger freeze-frame gates
  g2.notifyCheckpoint('stage3');
  assert.equal(g2.triggerGate('attack', { ignoreCooldown: true }), false, 'CP3 solo trial must never freeze');
  g2.notifyCheckpoint('stage4');
  assert.equal(g2.triggerGate('ult', { ignoreCooldown: true }), false, 'CP4 boss sanctum must never freeze');
});

// 14. Imported player.glb & 10-clip animation state machine checks
test('player model asset: player.glb (glTF header), manifest.json, and GLB Player 10-clip animation lifecycle', () => {
  const playerPath = path.join(ROOT, 'site', 'assets', 'models', 'player.glb');
  assert.ok(existsSync(playerPath), 'site/assets/models/player.glb missing');
  const buf = readFileSync(playerPath);
  assert.equal(buf.subarray(0, 4).toString('ascii'), 'glTF', 'player.glb must start with glTF magic header');
  assert.ok(buf.length > 1000000, 'player.glb unexpectedly small');

  const manifest = JSON.parse(readFileSync(path.join(ROOT, 'site', 'assets', 'models', 'manifest.json'), 'utf8'));
  assert.equal(manifest.player, './assets/models/player.glb');

  const mkAction = () => ({
    setLoop() {},
    setEffectiveTimeScale() {},
    setEffectiveWeight() {},
    reset() {},
    play() {},
    stop() {},
    crossFadeTo() {},
    clampWhenFinished: false,
    enabled: false,
  });
  const clipNames = {
    Idle: { duration: 2.6 },
    Run: { duration: 0.68 },
    Jump: { duration: 0.82 },
    Dash: { duration: 0.46 },
    Hurt: { duration: 0.46 },
    Attack1: { duration: 0.64 },
    Attack2: { duration: 0.64 },
    Attack3: { duration: 1.1 },
    SkillQ: { duration: 0.92 },
    SkillF: { duration: 1.36 },
  };
  const actions = new Map();
  let lastBodyScale = [1, 1, 1];
  const mkGlbPlayerVisual = (modelScale = 1.5) => ({
    root: { position: { set() {} }, rotation: { y: 0 }, visible: true },
    bodyGroup: { scale: { set(x, y, z) { lastBodyScale = [x, y, z]; } } },
    model: {},
    modelScale,
    mixer: {
      clipAction(clip) {
        if (!actions.has(clip)) actions.set(clip, mkAction());
        return actions.get(clip);
      },
      update() {},
      stopAllAction() {},
      uncacheRoot() {},
    },
    clips: clipNames,
    flashMats: [],
    slashMat: { opacity: 0 },
    slashMesh: { rotation: { z: 0 } },
    isGLB: true,
  });

  const p = new Player(mkGlbPlayerVisual());
  assert.equal(p.isGLB, true);
  assert.equal(p.activeAnim, 'Idle');
  assert.deepEqual(lastBodyScale, [1, 1, 1], 'GLB player must not apply whitebox squash-stretch scale');

  const pressed = new Set();
  let attackPressed = false;
  let moveVec = { x: 0, z: 0, len: 0 };
  const mockInput = {
    isDown: () => false,
    getMoveVector: () => moveVec,
    consumePress: (code) => pressed.delete(code),
    consumeAttack: () => {
      const v = attackPressed;
      attackPressed = false;
      return v;
    },
  };

  // Run
  moveVec = { x: 0, z: -1, len: 1 };
  p.update(0.1, mockInput, 0, [], null);
  assert.equal(p.activeAnim, 'Run');
  moveVec = { x: 0, z: 0, len: 0 };

  // Jump
  pressed.add('Space');
  p.update(0.05, mockInput, 0, [], null);
  assert.equal(p.activeAnim, 'Jump');
  assert.deepEqual(lastBodyScale, [1, 1, 1], 'GLB player jump must keep rigid armor scale 1,1,1');

  // Land back to Idle
  p.y = 0;
  p.vy = 0;
  p.vx = 0;
  p.vz = 0;
  p.grounded = true;
  p.update(0.05, mockInput, 0, [], null);
  assert.equal(p.activeAnim, 'Idle');

  // 3-hit Attack1 -> Attack2 -> Attack3
  attackPressed = true;
  p.update(0.02, mockInput, 0, [], null);
  assert.equal(p.activeAnim, 'Attack1');
  p.update(0.4, mockInput, 0, [], null);
  attackPressed = true;
  p.update(0.02, mockInput, 0, [], null);
  assert.equal(p.activeAnim, 'Attack2');
  p.update(0.4, mockInput, 0, [], null);
  attackPressed = true;
  p.update(0.02, mockInput, 0, [], null);
  assert.equal(p.activeAnim, 'Attack3');
  p.update(0.6, mockInput, 0, [], null);

  // Dash
  pressed.add('ShiftLeft');
  p.update(0.02, mockInput, 0, [], null);
  assert.equal(p.activeAnim, 'Dash');
  p.update(0.25, mockInput, 0, [], null);

  // SkillQ
  pressed.add('KeyQ');
  p.update(0.02, mockInput, 0, [], null);
  assert.equal(p.activeAnim, 'SkillQ');

  // SkillF
  p.ultEnergy = COMBAT.ultMaxEnergy;
  pressed.add('KeyF');
  p.update(0.02, mockInput, 0, [], null);
  assert.equal(p.activeAnim, 'SkillF');
  p.update(1.1, mockInput, 0, [], null);

  // Hurt
  p.ultIframes = 0;
  p.dashIframes = 0;
  p.hurtIframes = 0;
  assert.equal(p.takeDamage(10, 0, 1), true);
  assert.equal(p.activeAnim, 'Hurt');
});

// 15. Version sync check
test('version sync: package.json, constants.js, site/version.json, README.md, AGENTS.md match', () => {
  const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const verJson = JSON.parse(readFileSync(path.join(ROOT, 'site', 'version.json'), 'utf8'));
  const readme = readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const agents = readFileSync(path.join(ROOT, 'AGENTS.md'), 'utf8');

  assert.equal(pkg.version, APP_VERSION);
  assert.equal(verJson.appVersion, pkg.version);
  assert.ok(readme.includes(`v${pkg.version}`), 'README.md missing version');
  assert.ok(agents.includes(`v${pkg.version}`), 'AGENTS.md missing version');
});

console.log(`\nVerify summary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
