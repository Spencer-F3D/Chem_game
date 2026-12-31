export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.justPressed = new Set();
    this.touchHeld = new Set();
    this.touchMoveX = 0;
    this.touchMoveZ = 0;
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    this.touchDeltaX = 0;
    this.touchDeltaY = 0;
    this.wheelDelta = 0;
    this.touchPinchDelta = 0;
    this.attackQueued = false;
    this.rightDragging = false;
    this.pointerLocked = false;
    this.pointerLockSkipFrames = 0;
    this.gameplayActive = false;

    this.detectedTouch = this._detectTouchCapability();
    this.touchModeOverride = 'auto'; // 'auto' | 'on' | 'off'
    this.onTouchDetected = null;

    if (typeof window !== 'undefined' && typeof document !== 'undefined' && this.canvas) {
      this._bind();
    }
  }

  _detectTouchCapability() {
    if (typeof window === 'undefined') return false;
    try {
      const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const anyCoarse = window.matchMedia && window.matchMedia('(any-pointer: coarse)').matches;
      const touchPoints = typeof navigator !== 'undefined' ? (navigator.maxTouchPoints || 0) : 0;
      const hasTouchEvent = 'ontouchstart' in window;
      return Boolean(coarse || (anyCoarse && window.innerWidth <= 1024) || (touchPoints > 0 && hasTouchEvent && window.innerWidth <= 1024));
    } catch {
      return false;
    }
  }

  isTouchMode() {
    if (this.touchModeOverride === 'on') return true;
    if (this.touchModeOverride === 'off') return false;
    return this.detectedTouch;
  }

  setTouchModeOverride(mode) {
    if (mode === 'on' || mode === 'off' || mode === 'auto') {
      this.touchModeOverride = mode;
    }
  }

  markTouchDetected() {
    if (!this.detectedTouch) {
      this.detectedTouch = true;
      this.onTouchDetected?.();
    }
  }

  _bind() {
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        this.markTouchDetected();
      }
    }, { passive: true });

    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!this.keys.has(e.code)) {
        this.justPressed.add(e.code);
      }
      this.keys.add(e.code);
      if (e.code === 'Space' && this.gameplayActive) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.clearAll();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.clearAll();
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
      if (this.pointerLocked) {
        this.pointerLockSkipFrames = 2;
      }
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.gameplayActive || this.isTouchMode()) return;
      if (e.button === 0) {
        if (!this.pointerLocked && this.canvas.requestPointerLock) {
          try { this.canvas.requestPointerLock(); } catch { /* ignore */ }
        }
        this.attackQueued = true;
      } else if (e.button === 2) {
        this.rightDragging = true;
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 2) this.rightDragging = false;
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('mousemove', (e) => {
      if (!this.gameplayActive) return;
      if (this.pointerLocked || this.rightDragging) {
        const dx = e.movementX || 0;
        const dy = e.movementY || 0;
        // Guard against high-DPI Chromium/Windows pointer lock spikes
        if (this.pointerLocked && this.pointerLockSkipFrames > 0) return;
        if (Math.abs(dx) > 240 || Math.abs(dy) > 240) return;
        this.mouseDeltaX += Math.max(-120, Math.min(120, dx));
        this.mouseDeltaY += Math.max(-120, Math.min(120, dy));
      }
    });

    this.canvas.addEventListener('wheel', (e) => {
      if (!this.gameplayActive) return;
      this.wheelDelta += Math.sign(e.deltaY);
    }, { passive: true });
  }

  clearAll() {
    this.keys.clear();
    this.justPressed.clear();
    this.touchHeld.clear();
    this.touchMoveX = 0;
    this.touchMoveZ = 0;
    this.touchDeltaX = 0;
    this.touchDeltaY = 0;
    this.touchPinchDelta = 0;
    this.attackQueued = false;
    this.rightDragging = false;
  }

  setGameplayActive(active) {
    this.gameplayActive = active;
    if (!active) {
      this.clearAll();
      this.unlockPointer();
    }
  }

  lockPointer() {
    if (this.isTouchMode()) return;
    if (typeof document === 'undefined' || !this.canvas) return;
    if (document.pointerLockElement !== this.canvas && this.canvas.requestPointerLock) {
      try {
        const p = this.canvas.requestPointerLock();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch { /* ignore */ }
    }
  }

  unlockPointer() {
    if (typeof document === 'undefined' || !this.canvas) return;
    if (document.pointerLockElement === this.canvas && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch { /* ignore */ }
    }
  }

  setTouchMove(x, z) {
    const mag = Math.hypot(x, z);
    if (mag > 1) {
      this.touchMoveX = x / mag;
      this.touchMoveZ = z / mag;
    } else {
      this.touchMoveX = x;
      this.touchMoveZ = z;
    }
  }

  setTouchHeld(code, held) {
    if (held) {
      if (!this.touchHeld.has(code)) {
        this.justPressed.add(code);
      }
      this.touchHeld.add(code);
    } else {
      this.touchHeld.delete(code);
    }
  }

  triggerTouchPress(code) {
    this.justPressed.add(code);
  }

  triggerTouchAttack() {
    this.attackQueued = true;
  }

  addTouchLook(dx, dy) {
    if (!this.gameplayActive) return;
    this.touchDeltaX += Math.max(-120, Math.min(120, dx));
    this.touchDeltaY += Math.max(-120, Math.min(120, dy));
  }

  addTouchPinch(delta) {
    if (!this.gameplayActive) return;
    this.touchPinchDelta += Math.max(-6, Math.min(6, delta));
  }

  isDown(code) {
    return this.keys.has(code) || this.touchHeld.has(code);
  }

  getMoveVector() {
    let x = this.touchMoveX;
    let z = this.touchMoveZ;
    if (this.isDown('KeyW') || this.isDown('ArrowUp')) z -= 1;
    if (this.isDown('KeyS') || this.isDown('ArrowDown')) z += 1;
    if (this.isDown('KeyA') || this.isDown('ArrowLeft')) x -= 1;
    if (this.isDown('KeyD') || this.isDown('ArrowRight')) x += 1;
    const len = Math.hypot(x, z);
    if (len > 1) {
      x /= len;
      z /= len;
    }
    return { x, z, len: Math.min(1, len) };
  }

  consumePress(code) {
    if (this.justPressed.has(code)) {
      this.justPressed.delete(code);
      return true;
    }
    return false;
  }

  consumeAttack() {
    const q = this.attackQueued || this.consumePress('KeyJ');
    this.attackQueued = false;
    return q;
  }

  consumeLook() {
    const useTouch = Math.abs(this.touchDeltaX) > 0 || Math.abs(this.touchDeltaY) > 0;
    const dx = useTouch ? this.touchDeltaX : this.mouseDeltaX;
    const dy = useTouch ? this.touchDeltaY : this.mouseDeltaY;
    const wheel = this.wheelDelta + this.touchPinchDelta;
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    this.touchDeltaX = 0;
    this.touchDeltaY = 0;
    this.wheelDelta = 0;
    this.touchPinchDelta = 0;
    return {
      dx,
      dy,
      wheel,
      isDrag: this.rightDragging && !this.pointerLocked,
      isTouch: useTouch,
    };
  }

  endFrame() {
    this.justPressed.clear();
    if (this.pointerLockSkipFrames > 0) this.pointerLockSkipFrames--;
  }
}
