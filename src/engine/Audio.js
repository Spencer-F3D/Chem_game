export class SoundFX {
  constructor(initialMuted = false) {
    this.ctx = null;
    this.muted = initialMuted;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = !!m;
  }

  tone(freq, dur, type = 'sine', gain = 0.08, endFreq = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
    }
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  jump() { this.tone(240, 0.13, 'triangle', 0.08, 460); }
  land() { this.tone(110, 0.07, 'sine', 0.06, 65); }
  dash() { this.tone(520, 0.14, 'sawtooth', 0.045, 190); }
  slash(step = 0) {
    const base = [340, 410, 520][step % 3];
    this.tone(base, 0.09, 'triangle', 0.07, base * 0.48);
  }
  skill() {
    this.tone(260, 0.14, 'triangle', 0.08, 620);
    setTimeout(() => this.tone(440, 0.18, 'sine', 0.07, 220), 40);
  }
  ultimate() {
    this.tone(130, 0.28, 'sawtooth', 0.09, 65);
    setTimeout(() => this.tone(523.25, 0.24, 'triangle', 0.08, 783.99), 50);
    setTimeout(() => this.tone(659.25, 0.30, 'sine', 0.08, 1046.5), 110);
  }
  hit(heavy = false) {
    this.tone(heavy ? 140 : 185, heavy ? 0.14 : 0.09, 'square', heavy ? 0.09 : 0.06, 65);
  }
  enemyDown() {
    this.tone(330, 0.10, 'triangle', 0.08, 520);
    setTimeout(() => this.tone(660, 0.16, 'sine', 0.07, 880), 60);
  }
  hurt() { this.tone(170, 0.18, 'sawtooth', 0.08, 75); }
  click() { this.tone(540, 0.05, 'sine', 0.04); }
  correct() {
    this.tone(523.25, 0.10, 'sine', 0.08);
    setTimeout(() => this.tone(659.25, 0.14, 'sine', 0.08), 80);
  }
  wrong() {
    this.tone(220, 0.14, 'sawtooth', 0.06, 150);
  }
  stageClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => setTimeout(() => this.tone(f, 0.18, 'triangle', 0.08), i * 85));
  }
}
