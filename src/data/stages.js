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

// Imported 3D World Map Layout (public/assets/models/world.glb, from stage-map v016)
export const WORLD_MAP_LAYOUT = {
  spawn: { x: -66, y: 2.0, z: 10, yaw: -1.35 },
  checkpoints: [
    { id: 'start', labelEn: 'Start Cliff (CP0)', labelZh: '起點西崖 (CP0)', x: -66, y: 2, z: 10, yaw: -1.35, radius: 13, minY: 1, maxY: 5.5 },
    { id: 'stage1', labelEn: 'Stage 1 Basin (CP1)', labelZh: '第 1 關盆地 (CP1)', x: -18, y: -5, z: 13, yaw: -1.4, radius: 18, center: [-10, 18], minY: -6, maxY: -1 },
    { id: 'stage2', labelEn: 'Stage 2 Terrace (CP2)', labelZh: '第 2 關高台 (CP2)', x: 28, y: 5.5, z: -42, yaw: 0.8, radius: 18, center: [22, -52], minY: 4.5, maxY: 9.5 },
    { id: 'stage3', labelEn: 'Stage 3 Outpost (CP3)', labelZh: '第 3 關前哨 (CP3)', x: -48, y: 13, z: 52, yaw: -2.2, radius: 18, center: [-44, 64], minY: 12, maxY: 17 },
    { id: 'stage4', labelEn: 'Boss Sanctum (CP4)', labelZh: 'Boss 聖殿 (CP4)', x: 27, y: 21, z: -2, yaw: 0.82, radius: 20.5, center: [16, -12], minY: 20, maxY: 26 },
  ],
  enemies: [
    // Stage 1 (CP1 Basin — required for Gate 1)
    { id: 's1-e1', stageIndex: 0, x: -6, y: -5, z: 16, hp: 70, isBoss: false, arenaCenter: [-10, 18], arenaRadius: 15 },
    { id: 's1-e2', stageIndex: 0, x: -4, y: -5, z: 24, hp: 70, isBoss: false, arenaCenter: [-10, 18], arenaRadius: 15 },
    { id: 's1-e3', stageIndex: 0, x: -14, y: -5, z: 27, hp: 70, isBoss: false, arenaCenter: [-10, 18], arenaRadius: 15 },
    // Roaming guards (lookout, center, underpass)
    { id: 'lk-e1', stageIndex: -2, x: 27, y: -1.8, z: 35, hp: 70, isBoss: false, arenaCenter: [25, 36], arenaRadius: 7 },
    { id: 'ct-e1', stageIndex: -2, x: 34, y: 1, z: 5, hp: 75, isBoss: false, arenaCenter: [36, 10], arenaRadius: 10 },
    { id: 'ct-e2', stageIndex: -2, x: 42, y: 1, z: 13, hp: 75, isBoss: false, arenaCenter: [36, 10], arenaRadius: 10 },
    { id: 'up-e1', stageIndex: -2, x: 23.2, y: 2.8, z: -22.8, hp: 95, isBoss: false, arenaCenter: [22, -21], arenaRadius: 5 },
    // Stage 2 (CP2 Terrace — required for Gate 2)
    { id: 's2-e1', stageIndex: 1, x: 19, y: 5.5, z: -50, hp: 80, isBoss: false, arenaCenter: [22, -52], arenaRadius: 15 },
    { id: 's2-e2', stageIndex: 1, x: 26, y: 5.5, z: -59, hp: 80, isBoss: false, arenaCenter: [22, -52], arenaRadius: 15 },
    { id: 's2-e3', stageIndex: 1, x: 13, y: 5.5, z: -53, hp: 80, isBoss: false, arenaCenter: [22, -52], arenaRadius: 15 },
    { id: 's2-e4', stageIndex: 1, x: 22, y: 5.5, z: -43, hp: 80, isBoss: false, arenaCenter: [22, -52], arenaRadius: 15 },
    // Roaming guards (Stage 3 outpost, sky refuge, east bastion)
    { id: 's3-e1', stageIndex: -2, x: -44, y: 13, z: 64, hp: 90, isBoss: false, arenaCenter: [-44, 64], arenaRadius: 15 },
    { id: 's3-e2', stageIndex: -2, x: -36, y: 13, z: 61, hp: 90, isBoss: false, arenaCenter: [-44, 64], arenaRadius: 15 },
    { id: 's3-e3', stageIndex: -2, x: -51, y: 13, z: 71, hp: 90, isBoss: false, arenaCenter: [-44, 64], arenaRadius: 15 },
    { id: 's3-e4', stageIndex: -2, x: -38, y: 13, z: 72, hp: 90, isBoss: false, arenaCenter: [-44, 64], arenaRadius: 15 },
    { id: 'sr-e1', stageIndex: -2, x: -10.2, y: 16.8, z: 24.4, hp: 90, isBoss: false, arenaCenter: [-12, 26], arenaRadius: 5 },
    { id: 'bs-e1', stageIndex: -2, x: 62, y: 17.5, z: 27, hp: 90, isBoss: false, arenaCenter: [64, 32], arenaRadius: 10 },
    { id: 'bs-e2', stageIndex: -2, x: 70, y: 17.5, z: 35, hp: 90, isBoss: false, arenaCenter: [64, 32], arenaRadius: 10 },
    // Stage 3 / Final Boss Sanctum (CP4 — required for Gate 3 & Reward Chest)
    { id: 's4-e1', stageIndex: 2, x: 13, y: 21, z: -6, hp: 85, isBoss: false, arenaCenter: [16, -12], arenaRadius: 17 },
    { id: 's4-e2', stageIndex: 2, x: 22, y: 21, z: -15, hp: 85, isBoss: false, arenaCenter: [16, -12], arenaRadius: 17 },
    { id: 's4-boss', stageIndex: 2, x: 14, y: 21, z: -14, hp: 240, isBoss: true, arenaCenter: [16, -12], arenaRadius: 17 },
  ],
  stageInteractables: [
    {
      id: 'gate-1',
      kind: 'gate',
      stageIndex: 0,
      x: 1.5,
      y: -5,
      z: 20,
      rotY: Math.PI / 2,
      mode: 'quiz',
      compoundId: 'nacl',
      labelEn: 'Gate 1 · NaCl (Ionic)',
      labelZh: '第 1 關門 · NaCl（離子鍵）',
    },
    {
      id: 'gate-2',
      kind: 'gate',
      stageIndex: 1,
      x: 18,
      y: 5.5,
      z: -62,
      rotY: 0,
      mode: 'dotcross',
      dcId: 'dc-h2o',
      labelEn: 'Gate 2 · H₂O Dot-and-Cross',
      labelZh: '第 2 關門 · H₂O 點叉圖',
    },
    {
      id: 'gate-3',
      kind: 'gate',
      stageIndex: 2,
      x: 5.5,
      y: 21,
      z: -19.5,
      rotY: 0.78,
      mode: 'quiz',
      compoundId: 'fe',
      labelEn: 'Gate 3 · Fe (Metallic)',
      labelZh: '第 3 關門 · Fe（金屬鍵）',
    },
    {
      id: 'chest-3',
      kind: 'chest',
      stageIndex: 2,
      x: 11.5,
      y: 21,
      z: -24.5,
      rotY: 0.78,
      mode: 'dotcross',
      dcId: 'dc-nacl',
      labelEn: 'Reward Chest · NaCl Dot-and-Cross',
      labelZh: '獎勵寶箱 · NaCl 點叉圖',
    },
  ],
  sandboxStations: [
    {
      id: 'sb-quiz',
      kind: 'console',
      color: 0x38bdf8,
      x: -69.5,
      y: 2,
      z: 4.5,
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
      x: -69.5,
      y: 2,
      z: 15.5,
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
      x: -62.5,
      y: 2,
      z: 4.5,
      mode: 'spawn_wave',
      labelEn: 'Spawn Training Cylinders',
      labelZh: '生成訓練紅色圓柱敵人',
    },
  ],
};
