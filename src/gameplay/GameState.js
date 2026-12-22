const SAVE_KEY = 'bq_v2_save';

export class GameState {
  constructor() {
    const saved = this._load();
    this.lang = saved.lang || 'en';
    this.muted = !!saved.muted;
    this.bestScore = Number(saved.bestScore) || 0;
    this.sandboxUnlocked = !!saved.sandboxUnlocked;

    this.resetRun('title');
  }

  _load() {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(SAVE_KEY) : null;
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  save() {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          lang: this.lang,
          muted: this.muted,
          bestScore: this.bestScore,
          sandboxUnlocked: this.sandboxUnlocked,
        }),
      );
    } catch {
      // Ignore storage failures
    }
  }

  resetRun(startMode = 'playing') {
    this.mode = startMode; // title | playing | quiz | dotcross | paused | gameover | victory
    this.isSandbox = false;
    this.stageIndex = 0; // 0..2
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.elapsedSec = 0;
    this.gateCleared = [false, false, false];
    this.chestCleared = false;
    this.quizStats = {
      correctSteps: 0,
      wrongSteps: 0,
      misconceptionsCaught: 0,
    };
  }

  addScore(delta) {
    this.score = Math.max(0, this.score + delta);
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.save();
    }
  }

  bumpCombo() {
    this.combo++;
    this.comboTimer = 2.6;
  }

  tick(dt) {
    if (this.mode === 'playing') {
      this.elapsedSec += dt;
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) this.combo = 0;
      }
    }
  }

  getAccuracyPct() {
    const total = this.quizStats.correctSteps + this.quizStats.wrongSteps;
    if (total === 0) return 100;
    return Math.round((this.quizStats.correctSteps / total) * 100);
  }
}
