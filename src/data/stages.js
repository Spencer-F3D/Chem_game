// Whitebox 3-Stage Tutorial + Open-World Sandbox Layout

export const ARENA_BLOCKS = [
  // Outer perimeter low walls
  { minX: -29, maxX: -27, minY: 0, maxY: 3.5, minZ: -119, maxZ: 15, color: 0x1e293b },
  { minX: 27, maxX: 29, minY: 0, maxY: 3.5, minZ: -119, maxZ: 15, color: 0x1e293b },
  { minX: -29, maxX: 29, minY: 0, maxY: 3.5, minZ: 13, maxZ: 15, color: 0x1e293b },
  { minX: -29, maxX: 29, minY: 0, maxY: 3.5, minZ: -119, maxZ: -117, color: 0x1e293b },

  // Stage 1: Ionic Plains (z: 10 to -24) — simple jumpable blocks & cover
  { minX: -10, maxX: -6, minY: 0, maxY: 1.0, minZ: -4, maxZ: 0, color: 0x1e3a5f },
  { minX: 6, maxX: 10, minY: 0, maxY: 1.8, minZ: -10, maxZ: -6, color: 0x1e3a5f },

  // Stage 2: Covalent Terrace (z: -24 to -58) — stepping platforms
  { minX: -11, maxX: -5, minY: 0, maxY: 1.1, minZ: -37, maxZ: -32, color: 0x164e63 },
  { minX: -11, maxX: -5, minY: 0, maxY: 2.2, minZ: -45, maxZ: -40, color: 0x155e75 },
  { minX: 6, maxX: 12, minY: 0, maxY: 1.4, minZ: -44, maxZ: -38, color: 0x164e63 },

  // Stage 3: Metallic Arena (z: -58 to -96) — cover pillars
  { minX: -12, maxX: -9, minY: 0, maxY: 3.2, minZ: -78, maxZ: -75, color: 0x451a03 },
  { minX: 9, maxX: 12, minY: 0, maxY: 3.2, minZ: -78, maxZ: -75, color: 0x451a03 },
  { minX: -4, maxX: 4, minY: 0, maxY: 1.2, minZ: -70, maxZ: -66, color: 0x78350f },

  // Sandbox Lab Zone (z: -96 to -117)
  { minX: -14, maxX: -9, minY: 0, maxY: 0.5, minZ: -109, maxZ: -104, color: 0x1e293b },
  { minX: 9, maxX: 14, minY: 0, maxY: 0.5, minZ: -109, maxZ: -104, color: 0x1e293b },
];

export const STAGE_BARRIERS = [
  { id: 'barrier-1', minX: -27, maxX: 27, minY: 0, maxY: 4.5, minZ: -24.5, maxZ: -23.5, active: true },
  { id: 'barrier-2', minX: -27, maxX: 27, minY: 0, maxY: 4.5, minZ: -58.5, maxZ: -57.5, active: true },
  { id: 'barrier-3', minX: -27, maxX: 27, minY: 0, maxY: 4.5, minZ: -96.5, maxZ: -95.5, active: true },
];

export const STAGES = [
  {
    id: 'stage-1',
    nameKey: 'stage1Name',
    barrierId: 'barrier-1',
    enemies: [
      { id: 's1-e1', x: -5, z: -9, hp: 70, isBoss: false },
      { id: 's1-e2', x: 5, z: -13, hp: 70, isBoss: false },
    ],
    gate: {
      id: 'gate-1',
      kind: 'gate',
      x: 0,
      z: -20,
      mode: 'quiz',
      compoundId: 'nacl',
      labelEn: 'Gate 1 · NaCl (Ionic)',
      labelZh: '第 1 關門 · NaCl（離子鍵）',
    },
  },
  {
    id: 'stage-2',
    nameKey: 'stage2Name',
    barrierId: 'barrier-2',
    enemies: [
      { id: 's2-e1', x: -6, z: -34, hp: 80, isBoss: false },
      { id: 's2-e2', x: 6, z: -40, hp: 80, isBoss: false },
      { id: 's2-e3', x: 0, z: -47, hp: 80, isBoss: false },
    ],
    gate: {
      id: 'gate-2',
      kind: 'gate',
      x: 0,
      z: -54,
      mode: 'dotcross',
      dcId: 'dc-h2o',
      labelEn: 'Gate 2 · H₂O Dot-and-Cross',
      labelZh: '第 2 關門 · H₂O 點叉圖',
    },
  },
  {
    id: 'stage-3',
    nameKey: 'stage3Name',
    barrierId: 'barrier-3',
    enemies: [
      { id: 's3-e1', x: -7, z: -72, hp: 80, isBoss: false },
      { id: 's3-e2', x: 7, z: -72, hp: 80, isBoss: false },
      { id: 's3-boss', x: 0, z: -83, hp: 180, isBoss: true },
    ],
    gate: {
      id: 'gate-3',
      kind: 'gate',
      x: -4.5,
      z: -91,
      mode: 'quiz',
      compoundId: 'fe',
      labelEn: 'Gate 3 · Fe (Metallic)',
      labelZh: '第 3 關門 · Fe（金屬鍵）',
    },
    chest: {
      id: 'chest-3',
      kind: 'chest',
      x: 4.5,
      z: -91,
      mode: 'dotcross',
      dcId: 'dc-nacl',
      labelEn: 'Reward Chest · NaCl Dot-and-Cross',
      labelZh: '獎勵寶箱 · NaCl 點叉圖',
    },
  },
];

export const SANDBOX_STATIONS = [
  {
    id: 'sb-quiz',
    kind: 'console',
    color: 0x38bdf8,
    x: -11.5,
    y: 0.5,
    z: -106.5,
    mode: 'quiz',
    compoundId: 'nacl',
    allowSwitch: true,
    labelEn: 'Classification Lab (67 Compounds)',
    labelZh: '化合物分類實驗台（全部 67 題）',
  },
  {
    id: 'sb-dc',
    kind: 'console',
    color: 0x34d399,
    x: 11.5,
    y: 0.5,
    z: -106.5,
    mode: 'dotcross',
    dcId: 'dc-h2o',
    allowSwitch: true,
    labelEn: 'Dot-and-Cross Lab (15 Diagrams)',
    labelZh: '點叉圖實驗台（全部 15 題）',
  },
  {
    id: 'sb-spawner',
    kind: 'console',
    color: 0xf43f5e,
    x: 0,
    y: 0,
    z: -105,
    mode: 'spawn_wave',
    labelEn: 'Spawn Training Cylinders',
    labelZh: '生成訓練紅色圓柱敵人',
  },
];
