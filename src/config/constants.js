export const APP_VERSION = '2.0.0';

export const PHYSICS = {
  gravity: -32,
  fallGravityMul: 1.45,
  jumpSpeed: 12.6,
  coyoteTime: 0.12,
  jumpBuffer: 0.12,
  moveSpeed: 9.5,
  groundAccel: 58,
  groundDecel: 48,
  airAccel: 24,
  dashSpeed: 22,
  dashDuration: 0.18,
  dashCooldown: 1.1,
  dashIframes: 0.25,
  stepHeight: 0.28,
  playerRadius: 0.55,
  playerHeight: 1.65,
  arenaBounds: {
    minX: -28,
    maxX: 28,
    minZ: -118,
    maxZ: 14,
  },
};

export const COMBAT = {
  comboDamages: [22, 26, 38],
  comboWindow: 0.72,
  attackWindup: 0.06,
  attackActive: 0.12,
  attackRecovery: 0.18,
  attackRange: 2.85,
  attackConeDot: 0.25,
  hitstopSec: 0.045,
  knockbackSpeed: 9.5,
  playerMaxHp: 100,
  playerHurtIframes: 0.65,
};

export const CAMERA = {
  minDist: 5.0,
  maxDist: 15.0,
  defaultDist: 9.2,
  minPitch: -0.25,
  maxPitch: 1.08,
  defaultPitch: 0.34,
  spring: 14,
  pivotHeight: 1.35,
  sensitivity: 0.0024,
  dragSensitivity: 0.0045,
};

export const SCORING = {
  hit: 10,
  kill: 100,
  bossKill: 250,
  quizFirstTry: 150,
  quizRetry: 75,
  wrongPenalty: -25,
  dotCrossFirstTry: 250,
  dotCrossRetry: 150,
  stageClear: 300,
};
