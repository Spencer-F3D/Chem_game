import { t } from '../config/i18n.js';

export class OverlayUI {
  constructor() {
    this.root = document.getElementById('overlayRoot');
    this.cards = {
      title: document.getElementById('titleCard'),
      pause: document.getElementById('pauseCard'),
      gameover: document.getElementById('gameOverCard'),
      victory: document.getElementById('victoryCard'),
    };
    this._touchMode = false;
  }

  setTouchMode(isTouch) {
    this._touchMode = !!isTouch;
  }

  applyLang(lang, muted) {
    document.getElementById('titleHeading').textContent = t(lang, 'gameTitle');
    document.getElementById('titleSub').textContent = t(lang, 'gameSubtitle');
    const vPill = document.getElementById('versionPill');
    if (vPill) vPill.textContent = t(lang, 'versionBadge');
    document.getElementById('btnStartTutorial').textContent = t(lang, 'startTutorial');
    const sbBtn = document.getElementById('btnStartSandbox');
    if (sbBtn) sbBtn.textContent = t(lang, 'openSandbox');
    document.getElementById('btnLangTitle').textContent = lang === 'en' ? 'EN → 繁中' : '繁中 → EN';
    document.getElementById('lblControlsTitle').textContent = t(lang, 'controlsTitle');

    const portraitTip = document.getElementById('portraitTip');
    if (portraitTip) {
      portraitTip.textContent = t(lang, 'portraitTip');
    }

    const ctrls = this._touchMode
      ? [
          [t(lang, 'touchKeyMove'), t(lang, 'touchCtrlMove')],
          [t(lang, 'touchKeyLook'), t(lang, 'touchCtrlLook')],
          [t(lang, 'touchKeyZoom'), t(lang, 'touchCtrlZoom')],
          [t(lang, 'touchLblAtk'), t(lang, 'touchCtrlAtk')],
          [t(lang, 'touchLblJump'), t(lang, 'touchCtrlJump')],
          [t(lang, 'touchLblDash'), t(lang, 'touchCtrlDash')],
          [t(lang, 'touchLblSkill'), t(lang, 'touchCtrlSkill')],
          [t(lang, 'touchLblUlt'), t(lang, 'touchCtrlUlt')],
          [t(lang, 'touchKeyInteract'), t(lang, 'touchCtrlInteract')],
        ]
      : [
          ['WASD / Arrows', t(lang, 'ctrlMove')],
          ['Space', t(lang, 'ctrlJump')],
          ['Shift', t(lang, 'ctrlDash')],
          ['LMB / J', t(lang, 'ctrlAttack')],
          ['Q / K', t(lang, 'ctrlSkill')],
          ['F', t(lang, 'ctrlUlt')],
          ['E', t(lang, 'ctrlInteract')],
          ['Mouse / RMB', t(lang, 'ctrlCamera')],
          ['R', t(lang, 'ctrlRestart')],
          ['M', t(lang, 'ctrlMute')],
        ];
    document.getElementById('controlsGrid').innerHTML = ctrls
      .map(([k, lbl]) => `<div class="ctrl-item"><span>${lbl}</span><span class="ctrl-key">${k}</span></div>`)
      .join('');

    document.getElementById('pauseTitle').textContent = t(lang, 'pauseTitle');
    document.getElementById('pauseHint').textContent = t(lang, 'pauseHint');
    document.getElementById('btnResume').textContent = t(lang, 'btnResume');
    document.getElementById('btnPauseRestart').textContent = t(lang, 'btnRestart');
    document.getElementById('btnPauseMute').textContent = `${t(lang, 'btnMute')}: ${muted ? 'OFF' : 'ON'}`;
    const touchBtn = document.getElementById('btnTouchTogglePause');
    if (touchBtn) {
      touchBtn.textContent = t(lang, this._touchMode ? 'touchToggleOn' : 'touchToggleOff');
    }
    document.getElementById('btnPauseTitle').textContent = t(lang, 'btnTitle');

    document.getElementById('gameOverTitle').textContent = t(lang, 'gameOverTitle');
    document.getElementById('gameOverDesc').textContent = t(lang, 'gameOverDesc');
    document.getElementById('btnGameOverRestart').textContent = this._touchMode ? t(lang, 'btnRestart') : `${t(lang, 'btnRestart')} [R]`;
    document.getElementById('btnGameOverTitle').textContent = t(lang, 'btnTitle');

    document.getElementById('victoryTitle').textContent = t(lang, 'victoryTitle');
    document.getElementById('victoryDesc').textContent = t(lang, 'victoryDesc');
    document.getElementById('btnEnterSandbox').textContent = t(lang, 'enterSandbox');
    document.getElementById('btnPlayAgain').textContent = t(lang, 'playAgain');
  }

  show(which, state = null) {
    Object.values(this.cards).forEach((c) => c.classList.add('hidden'));
    if (!which) {
      this.root.classList.add('hidden');
      return;
    }
    this.root.classList.remove('hidden');
    if (this.cards[which]) this.cards[which].classList.remove('hidden');

    if (which === 'victory' && state) {
      const lang = state.lang;
      const mins = String(Math.floor(state.elapsedSec / 60)).padStart(2, '0');
      const secs = String(Math.floor(state.elapsedSec % 60)).padStart(2, '0');
      const stats = [
        [t(lang, 'statScore'), state.score],
        [t(lang, 'statBest'), state.bestScore],
        [t(lang, 'statTime'), `${mins}:${secs}`],
        [t(lang, 'statAccuracy'), `${state.getAccuracyPct()}%`],
      ];
      document.getElementById('summaryStats').innerHTML = stats
        .map(([lbl, val]) => `<div class="stat-box"><span class="lbl">${lbl}</span><span class="val mono">${val}</span></div>`)
        .join('');
    }
  }
}
