import { COMBAT, PHYSICS } from '../config/constants.js';
import { t } from '../config/i18n.js';

const JOYSTICK_DEADZONE = 0.12;

export class TouchControlsUI {
  constructor(input, audio) {
    this.input = input;
    this.audio = audio;

    this.root = document.getElementById('touchControls');
    this.lookZone = document.getElementById('touchLookZone');
    this.joystick = document.getElementById('touchJoystick');
    this.joystickBase = document.getElementById('touchJoystickBase');
    this.joystickKnob = document.getElementById('touchJoystickKnob');

    this.btnAtk = document.getElementById('btnTouchAttack');
    this.btnJump = document.getElementById('btnTouchJump');
    this.btnDash = document.getElementById('btnTouchDash');
    this.btnSkill = document.getElementById('btnTouchSkill');
    this.btnUlt = document.getElementById('btnTouchUlt');

    this.lblAtk = document.getElementById('lblTouchAtk');
    this.lblJump = document.getElementById('lblTouchJump');
    this.lblDash = document.getElementById('lblTouchDash');
    this.lblSkill = document.getElementById('lblTouchSkill');
    this.lblUlt = document.getElementById('lblTouchUlt');

    this.dashCd = document.getElementById('touchDashCd');
    this.dashSub = document.getElementById('touchDashSub');
    this.skillCd = document.getElementById('touchSkillCd');
    this.skillSub = document.getElementById('touchSkillSub');
    this.ultRing = document.getElementById('touchUltRing');
    this.ultSub = document.getElementById('touchUltSub');
    this.pips = [
      document.getElementById('touchPip0'),
      document.getElementById('touchPip1'),
      document.getElementById('touchPip2'),
    ];

    this.stickPointerId = null;
    this.stickCenterX = 0;
    this.stickCenterY = 0;
    this.stickMaxRadius = 46;

    this.jumpPointerId = null;
    this.lookPointers = new Map();
    this.lastPinchDist = null;
    this.visible = false;

    this._bind();
  }

  _haptic(ms = 8) {
    if (this.audio?.muted) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(ms); } catch { /* ignore */ }
    }
  }

  _capture(el, pointerId) {
    try { el.setPointerCapture?.(pointerId); } catch { /* ignore */ }
  }

  _bind() {
    // 1. Virtual analog joystick (multi-touch isolated)
    this.joystick.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.audio?.ensureCtx();
      if (this.stickPointerId !== null) return;
      this.stickPointerId = e.pointerId;
      this._capture(this.joystick, e.pointerId);

      const rect = this.joystickBase.getBoundingClientRect();
      this.stickCenterX = rect.left + rect.width / 2;
      this.stickCenterY = rect.top + rect.height / 2;
      this.stickMaxRadius = Math.max(30, rect.width * 0.42);
      this.joystick.classList.add('active');
      this._updateStick(e.clientX, e.clientY);
    });

    this.joystick.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.stickPointerId) return;
      e.preventDefault();
      this._updateStick(e.clientX, e.clientY);
    });

    const releaseStick = (e) => {
      if (e.pointerId !== this.stickPointerId) return;
      this.stickPointerId = null;
      this.joystick.classList.remove('active');
      this.joystickKnob.style.transform = 'translate3d(0px, 0px, 0px)';
      this.input.setTouchMove(0, 0);
    };
    this.joystick.addEventListener('pointerup', releaseStick);
    this.joystick.addEventListener('pointercancel', releaseStick);
    this.joystick.addEventListener('lostpointercapture', releaseStick);

    // 2. Camera look & pinch-zoom zone
    this.lookZone.addEventListener('pointerdown', (e) => {
      if (!this.visible) return;
      e.preventDefault();
      this.audio?.ensureCtx();
      this._capture(this.lookZone, e.pointerId);
      this.lookPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.lookPointers.size === 2) {
        this.lastPinchDist = this._getPinchDist();
      }
    });

    this.lookZone.addEventListener('pointermove', (e) => {
      if (!this.lookPointers.has(e.pointerId)) return;
      e.preventDefault();
      const prev = this.lookPointers.get(e.pointerId);
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      this.lookPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.lookPointers.size === 1) {
        this.input.addTouchLook(dx, dy);
      } else if (this.lookPointers.size === 2) {
        const dist = this._getPinchDist();
        if (this.lastPinchDist !== null && Math.abs(dist - this.lastPinchDist) > 1.5) {
          // Pinch out zooms in (negative wheel delta), pinch in zooms out
          this.input.addTouchPinch((this.lastPinchDist - dist) * 0.03);
        }
        this.lastPinchDist = dist;
      }
    });

    const releaseLook = (e) => {
      this.lookPointers.delete(e.pointerId);
      if (this.lookPointers.size < 2) {
        this.lastPinchDist = null;
      }
    };
    this.lookZone.addEventListener('pointerup', releaseLook);
    this.lookZone.addEventListener('pointercancel', releaseLook);
    this.lookZone.addEventListener('lostpointercapture', releaseLook);

    // 3. Action buttons (isolated, immediate press feedback)
    this.btnAtk.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.audio?.ensureCtx();
      this.btnAtk.classList.add('pressed');
      this.input.triggerTouchAttack();
      this._haptic(8);
    });
    const relAtk = () => this.btnAtk.classList.remove('pressed');
    this.btnAtk.addEventListener('pointerup', relAtk);
    this.btnAtk.addEventListener('pointercancel', relAtk);
    this.btnAtk.addEventListener('pointerleave', relAtk);

    this.btnJump.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.audio?.ensureCtx();
      this.jumpPointerId = e.pointerId;
      this._capture(this.btnJump, e.pointerId);
      this.btnJump.classList.add('pressed');
      this.input.setTouchHeld('Space', true);
      this._haptic(7);
    });
    const relJump = (e) => {
      if (this.jumpPointerId !== null && e.pointerId !== this.jumpPointerId) return;
      this.jumpPointerId = null;
      this.btnJump.classList.remove('pressed');
      this.input.setTouchHeld('Space', false);
    };
    this.btnJump.addEventListener('pointerup', relJump);
    this.btnJump.addEventListener('pointercancel', relJump);
    this.btnJump.addEventListener('lostpointercapture', relJump);

    this.btnDash.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.audio?.ensureCtx();
      this.btnDash.classList.add('pressed');
      this.input.triggerTouchPress('ShiftLeft');
      this._haptic(10);
    });
    const relDash = () => this.btnDash.classList.remove('pressed');
    this.btnDash.addEventListener('pointerup', relDash);
    this.btnDash.addEventListener('pointercancel', relDash);
    this.btnDash.addEventListener('pointerleave', relDash);

    this.btnSkill.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.audio?.ensureCtx();
      this.btnSkill.classList.add('pressed');
      this.input.triggerTouchPress('KeyQ');
      this._haptic(12);
    });
    const relSkill = () => this.btnSkill.classList.remove('pressed');
    this.btnSkill.addEventListener('pointerup', relSkill);
    this.btnSkill.addEventListener('pointercancel', relSkill);
    this.btnSkill.addEventListener('pointerleave', relSkill);

    this.btnUlt.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.audio?.ensureCtx();
      this.btnUlt.classList.add('pressed');
      this.input.triggerTouchPress('KeyF');
      this._haptic(16);
    });
    const relUlt = () => this.btnUlt.classList.remove('pressed');
    this.btnUlt.addEventListener('pointerup', relUlt);
    this.btnUlt.addEventListener('pointercancel', relUlt);
    this.btnUlt.addEventListener('pointerleave', relUlt);

    window.addEventListener('blur', () => this.reset());
  }

  _getPinchDist() {
    const pts = Array.from(this.lookPointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  }

  _updateStick(clientX, clientY) {
    const dx = clientX - this.stickCenterX;
    const dy = clientY - this.stickCenterY;
    const dist = Math.hypot(dx, dy);
    const maxR = this.stickMaxRadius;
    const clamped = Math.min(dist, maxR);
    const ux = dist > 0.001 ? dx / dist : 0;
    const uy = dist > 0.001 ? dy / dist : 0;

    this.joystickKnob.style.transform = `translate3d(${(ux * clamped).toFixed(1)}px, ${(uy * clamped).toFixed(1)}px, 0px)`;

    const norm = clamped / maxR;
    if (norm < JOYSTICK_DEADZONE) {
      this.input.setTouchMove(0, 0);
      return;
    }
    const scaled = (norm - JOYSTICK_DEADZONE) / (1 - JOYSTICK_DEADZONE);
    this.input.setTouchMove(ux * scaled, uy * scaled);
  }

  applyLang(lang) {
    this.lblAtk.textContent = t(lang, 'touchLblAtk');
    this.lblJump.textContent = t(lang, 'touchLblJump');
    this.lblDash.textContent = t(lang, 'touchLblDash');
    this.lblSkill.textContent = t(lang, 'touchLblSkill');
    this.lblUlt.textContent = t(lang, 'touchLblUlt');
  }

  setVisible(visible) {
    this.visible = !!visible;
    this.root.classList.toggle('hidden', !visible);
    this.lookZone.classList.toggle('hidden', !visible);
    if (!visible) this.reset();
  }

  reset() {
    this.stickPointerId = null;
    this.jumpPointerId = null;
    this.lookPointers.clear();
    this.lastPinchDist = null;
    this.joystick.classList.remove('active');
    this.joystickKnob.style.transform = 'translate3d(0px, 0px, 0px)';
    this.btnAtk.classList.remove('pressed');
    this.btnJump.classList.remove('pressed');
    this.btnDash.classList.remove('pressed');
    this.btnSkill.classList.remove('pressed');
    this.btnUlt.classList.remove('pressed');
    this.input.setTouchMove(0, 0);
    this.input.setTouchHeld('Space', false);
  }

  update(player) {
    if (!this.visible) return;

    this.pips.forEach((pip, i) => {
      const lit = player.attackTimer > 0 ? i <= player.comboIndex : i < player.comboIndex;
      pip.classList.toggle('active', lit);
    });

    const dashReady = player.dashCooldown <= 0;
    const dashFrac = dashReady ? 0 : Math.min(1, player.dashCooldown / PHYSICS.dashCooldown);
    this.dashCd.style.transform = `scaleY(${dashFrac.toFixed(3)})`;
    this.dashSub.textContent = dashReady ? '' : `${player.dashCooldown.toFixed(1)}`;
    this.btnDash.classList.toggle('on-cd', !dashReady);

    const skReady = player.skillCooldown <= 0;
    const skFrac = skReady ? 0 : Math.min(1, player.skillCooldown / COMBAT.skillCooldown);
    this.skillCd.style.transform = `scaleY(${skFrac.toFixed(3)})`;
    this.skillSub.textContent = skReady ? '' : `${player.skillCooldown.toFixed(1)}`;
    this.btnSkill.classList.toggle('on-cd', !skReady);

    const ultPct = Math.max(0, Math.min(100, (player.ultEnergy / COMBAT.ultMaxEnergy) * 100));
    const ultReady = player.ultEnergy >= COMBAT.ultMaxEnergy;
    this.ultRing.style.background = `conic-gradient(#fbbf24 ${ultPct.toFixed(1)}%, rgba(148, 163, 184, 0.16) 0%)`;
    this.ultSub.textContent = ultReady ? 'MAX' : `${Math.floor(ultPct)}%`;
    this.btnUlt.classList.toggle('ready', ultReady);
  }
}
