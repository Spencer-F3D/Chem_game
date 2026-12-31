import { COMBAT } from '../config/constants.js';
import { t } from '../config/i18n.js';

export class HudUI {
  constructor() {
    this.el = {
      hud: document.getElementById('hud'),
      stageBadge: document.getElementById('hudStageBadge'),
      stageName: document.getElementById('hudStageName'),
      hpText: document.getElementById('hudHpText'),
      hpFill: document.getElementById('hudHpFill'),
      dashText: document.getElementById('hudDashText'),
      dashFill: document.getElementById('hudDashFill'),
      objective: document.getElementById('hudObjective'),
      score: document.getElementById('hudScore'),
      best: document.getElementById('hudBest'),
      time: document.getElementById('hudTime'),
      comboPill: document.getElementById('hudComboPill'),
      comboVal: document.getElementById('hudComboVal'),
      reticle: document.getElementById('reticle'),
      floating: document.getElementById('floatingLayer'),
      banner: document.getElementById('banner'),
      interactPrompt: document.getElementById('interactPrompt'),
      lockHint: document.getElementById('lockHint'),
      keybar: document.getElementById('keybar'),
      btnLang: document.getElementById('btnLangHud'),
      btnMute: document.getElementById('btnMuteHud'),
      btnRestart: document.getElementById('btnRestartHud'),
      btnPause: document.getElementById('btnPauseHud'),
      lblHp: document.getElementById('lblHp'),
      lblDash: document.getElementById('lblDash'),
      lblObj: document.getElementById('lblObj'),
      lblScore: document.getElementById('lblScore'),
      lblBest: document.getElementById('lblBest'),
      lblTime: document.getElementById('lblTime'),
      lblCombo: document.getElementById('lblCombo'),
      damageFlash: document.getElementById('damageFlash'),
      enemyBars: document.getElementById('enemyBarsLayer'),
      lblSkillNormal: document.getElementById('lblSkillNormal'),
      lblSkillActive: document.getElementById('lblSkillActive'),
      lblSkillUlt: document.getElementById('lblSkillUlt'),
      comboPips: [
        document.getElementById('comboPip0'),
        document.getElementById('comboPip1'),
        document.getElementById('comboPip2'),
      ],
      skillCdFill: document.getElementById('skillCdFill'),
      skillStatus: document.getElementById('skillStatus'),
      ultEnergyFill: document.getElementById('ultEnergyFill'),
      ultStatus: document.getElementById('ultStatus'),
      slotUlt: document.getElementById('slotUlt'),
    };
    this.bannerTimer = 0;
    this._enemyBarPool = [];
    this._touchMode = false;
  }

  setTouchMode(isTouch) {
    this._touchMode = !!isTouch;
  }

  setVisible(visible) {
    this.el.hud.classList.toggle('hidden', !visible);
  }

  applyLang(lang, muted) {
    this.el.lblHp.textContent = t(lang, 'hudHp');
    this.el.lblDash.textContent = t(lang, 'hudDash');
    this.el.lblObj.textContent = t(lang, 'hudObjective');
    this.el.lblScore.textContent = t(lang, 'hudScore');
    this.el.lblBest.textContent = t(lang, 'hudBest');
    this.el.lblTime.textContent = t(lang, 'hudTime');
    this.el.lblCombo.textContent = t(lang, 'hudCombo');
    this.el.btnLang.textContent = this._touchMode
      ? (lang === 'en' ? '繁中' : 'EN')
      : (lang === 'en' ? 'EN → 繁中' : '繁中 → EN');
    this.el.btnMute.textContent = this._touchMode
      ? (lang === 'zh' ? (muted ? '靜音' : '音效') : (muted ? 'MUTE' : 'SFX'))
      : `${t(lang, 'btnMute')} ${muted ? 'OFF' : 'ON'} [M]`;
    this.el.btnRestart.textContent = this._touchMode
      ? `${t(lang, 'btnRestart')}`
      : `${t(lang, 'btnRestart')} [R]`;
    this.el.btnPause.textContent = this._touchMode
      ? `${t(lang, 'btnPause')}`
      : `${t(lang, 'btnPause')} [Esc]`;
    this.el.lockHint.textContent = t(lang, 'clickToLock');
    this.el.keybar.textContent = t(lang, 'keybar');
    this.el.lblSkillNormal.textContent = t(lang, 'skillNormalName');
    this.el.lblSkillActive.textContent = t(lang, 'skillActiveName');
    this.el.lblSkillUlt.textContent = t(lang, 'skillUltName');
  }

  flashDamage() {
    this.el.damageFlash.classList.add('active');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.el.damageFlash.classList.remove('active');
      });
    });
  }

  updateEnemyBars(items) {
    // Reuse DOM nodes via pool to avoid per-frame layout/GC churn on mobile
    while (this._enemyBarPool.length < items.length) {
      const wrap = document.createElement('div');
      wrap.className = 'enemy-hp-wrap';
      const fill = document.createElement('div');
      fill.className = 'enemy-hp-fill';
      wrap.appendChild(fill);
      this.el.enemyBars.appendChild(wrap);
      this._enemyBarPool.push({ wrap, fill });
    }
    for (let i = 0; i < this._enemyBarPool.length; i++) {
      const node = this._enemyBarPool[i];
      if (i >= items.length) {
        node.wrap.style.display = 'none';
        continue;
      }
      const it = items[i];
      const pct = Math.max(0, Math.min(100, (it.hp / it.maxHp) * 100));
      node.wrap.style.display = '';
      node.wrap.classList.toggle('boss', !!it.isBoss);
      node.wrap.style.transform = `translate3d(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      node.fill.style.width = `${pct.toFixed(1)}%`;
    }
  }

  showBanner(text, dur = 2.0) {
    this.el.banner.textContent = text;
    this.el.banner.classList.remove('hidden');
    this.bannerTimer = dur;
  }

  spawnFloatingText(screenX, screenY, text, color = '#f8fafc') {
    const div = document.createElement('div');
    div.className = 'float-dmg mono';
    div.textContent = text;
    div.style.left = `${screenX}px`;
    div.style.top = `${screenY}px`;
    div.style.color = color;
    this.el.floating.appendChild(div);
    setTimeout(() => div.remove(), 660);
  }

  update(dt, { state, player, objectiveText, interactText, interactLocked, pointerLocked }) {
    const lang = state.lang;

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.el.banner.classList.add('hidden');
    }

    if (state.isSandbox) {
      this.el.stageBadge.textContent = t(lang, 'hudSandbox');
      this.el.stageName.textContent = t(lang, 'sandboxName');
    } else {
      this.el.stageBadge.textContent = `${t(lang, 'hudStage')} ${state.stageIndex + 1}/3`;
      const nameKeys = ['stage1Name', 'stage2Name', 'stage3Name'];
      this.el.stageName.textContent = t(lang, nameKeys[state.stageIndex] || 'stage1Name');
    }

    const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    this.el.hpText.textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    this.el.hpFill.style.width = `${hpPct}%`;

    const dashReady = player.dashCooldown <= 0;
    const dashPct = dashReady ? 100 : Math.max(0, (1 - player.dashCooldown / 1.1) * 100);
    this.el.dashFill.style.width = `${dashPct}%`;
    this.el.dashText.textContent = dashReady ? 'READY' : `${player.dashCooldown.toFixed(1)}s`;

    this.el.objective.textContent = objectiveText;
    this.el.score.textContent = String(state.score);
    this.el.best.textContent = String(state.bestScore);

    const mins = String(Math.floor(state.elapsedSec / 60)).padStart(2, '0');
    const secs = String(Math.floor(state.elapsedSec % 60)).padStart(2, '0');
    this.el.time.textContent = `${mins}:${secs}`;

    if (state.combo >= 2) {
      this.el.comboPill.classList.remove('hidden');
      this.el.comboVal.textContent = `x${state.combo}`;
    } else {
      this.el.comboPill.classList.add('hidden');
    }

    this.el.reticle.classList.toggle('hidden', this._touchMode || !pointerLocked || state.mode !== 'playing');
    this.el.lockHint.classList.toggle('hidden', this._touchMode || pointerLocked || state.mode !== 'playing');

    // Combat skill bar sync
    this.el.comboPips.forEach((pip, i) => {
      const lit = player.attackTimer > 0 ? i <= player.comboIndex : i < player.comboIndex;
      pip.classList.toggle('active', lit);
    });

    const skReady = player.skillCooldown <= 0;
    const skPct = skReady ? 100 : Math.max(0, (1 - player.skillCooldown / COMBAT.skillCooldown) * 100);
    this.el.skillCdFill.style.width = `${skPct}%`;
    this.el.skillStatus.textContent = skReady ? t(lang, 'skillReady') : `${player.skillCooldown.toFixed(1)}s`;

    const ultPct = Math.max(0, Math.min(100, (player.ultEnergy / COMBAT.ultMaxEnergy) * 100));
    this.el.ultEnergyFill.style.width = `${ultPct}%`;
    const ultReady = player.ultEnergy >= COMBAT.ultMaxEnergy;
    this.el.slotUlt.classList.toggle('ready', ultReady);
    this.el.ultStatus.textContent = ultReady ? t(lang, 'skillReady') : `${Math.floor(ultPct)}%`;

    if (interactText) {
      this.el.interactPrompt.textContent = interactText;
      this.el.interactPrompt.classList.remove('hidden');
      this.el.interactPrompt.classList.toggle('locked', !!interactLocked);
    } else {
      this.el.interactPrompt.classList.add('hidden');
    }
  }
}
