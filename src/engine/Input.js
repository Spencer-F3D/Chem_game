export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.justPressed = new Set();
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    this.wheelDelta = 0;
    this.attackQueued = false;
    this.rightDragging = false;
    this.pointerLocked = false;
    this.pointerLockSkipFrames = 0;
    this.gameplayActive = false;

    this._bind();
  }

  _bind() {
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
      this.keys.clear();
      this.justPressed.clear();
      this.rightDragging = false;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.keys.clear();
        this.justPressed.clear();
        this.rightDragging = false;
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
      if (this.pointerLocked) {
        this.pointerLockSkipFrames = 2;
      }
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.gameplayActive) return;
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

  setGameplayActive(active) {
    this.gameplayActive = active;
    if (!active) {
      this.keys.clear();
      this.justPressed.clear();
      this.attackQueued = false;
      this.rightDragging = false;
      this.unlockPointer();
    }
  }

  lockPointer() {
    if (document.pointerLockElement !== this.canvas && this.canvas.requestPointerLock) {
      try {
        const p = this.canvas.requestPointerLock();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch { /* ignore */ }
    }
  }

  unlockPointer() {
    if (document.pointerLockElement === this.canvas && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch { /* ignore */ }
    }
  }

  isDown(code) {
    return this.keys.has(code);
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
    const dx = this.mouseDeltaX;
    const dy = this.mouseDeltaY;
    const wheel = this.wheelDelta;
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    this.wheelDelta = 0;
    return { dx, dy, wheel, isDrag: this.rightDragging && !this.pointerLocked };
  }

  endFrame() {
    this.justPressed.clear();
    if (this.pointerLockSkipFrames > 0) this.pointerLockSkipFrames--;
  }
}
