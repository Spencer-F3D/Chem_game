# Bond Quest V2 — 開發路線圖與進度紀錄

> 目標：於 `C:\Users\user\Desktop\bond-quest_V2` 打造高品質 3D 化學鍵學習動作冒險遊戲，持續沿用 `Spencer-F3D/Chem_game` 的 Git 與 GitHub Pages 自動發佈管線。
> 最新版本號一律以 [`package.json`](package.json) 為準（目前 **v2.15.0**）；舊版 v1（`v0.2.1`）已封存於 `legacy-v1` 分支與 `v0.2.1-legacy` tag。

---

## 已完成里程碑

- **Phase 1（`v2.0.0`）— 3D 白盒骨架與純英文化學引擎**
  - Vite + Three.js (`GLTFLoader`) 模組化架構與 GitHub Actions Pages CI（輸出至 `site/`）。
  - 完整遷移 67 化合物（23 離子 / 27 共價 / 17 金屬）、15 點叉圖、14 術語與 17 則迷思陷阱至 `src/data/chemistry.js`。
  - 白盒 3D 場景（方塊主角、網格地面、跳躍平台、紅色圓柱敵人與 Boss、能量屏障、碰撞分離與鏡頭避障）。
  - 3 關新手教程（離子分類 `NaCl` → 共價點叉圖 `H₂O` → 金屬分類 `Fe` ＋ 獎勵寶箱 `NaCl` 點叉圖）＋ 開放大世界沙盒。
  - 雙語外殼（EN / 繁中切換）＋ 嚴格純英文化學內容守門（`scripts/verify.mjs`）。
- **Phase 1.5（`v2.1.0`）— 戰鬥完整性修復與技能系統**
  - 修復 `Player.isInvulnerable()` 常駐無敵 Bug，補上受傷紅色邊緣閃爍、擊退、敵人蓄力預警環與頭頂血條。
  - 新增完整三層戰鬥組：普攻三段連擊（`LMB`/`J`）、技能「鍵能衝擊」（`Q`/`K`）、大招「晶格爆發」（`F`）與右下角 3 格技能欄。
- **工作區邊界整理**
  - 上層 `.gitignore` 忽略 `3D模型/`，完成與 [`3D模型/AGENTS.md`](3D模型/AGENTS.md) 隔離協作規則對齊。
- **Phase 2A（`v2.2.0`）— 正式 3D 關卡地圖掛載（`world.glb`）**
  - 匯入 `public/assets/models/world.glb`（源自 `3D模型/地圖/20261229-stage-map-b329` `v016`，`932,820 bytes`、`94` 組 `COL_*` 碰撞網格、包圍盒 `174.83 × 40.9 × 160.17 m`）並更新 `manifest.json`。
  - 新增純數學 `src/engine/CollisionGrid.js`（空間雜湊三角網格物理 + 5 射線防穿模鏡頭），`AssetManager.extractCollisionGridFromGLTF()`、`WorldScene.setWorldGLTF()` 與 `Player`/`Enemy`/`CameraRig`/`Input` 全面整合斜坡、多邊形、樓梯與 Pointer Lock 異常爆衝過濾。
  - 依 `map-spec.json` 佈署 CP0–CP4 檢查點、21 名敵人（3 關主線 + 沿途守衛 + Boss 聖殿）、門框/寶箱互動點、下落 `0.60s` 自然重生與沙盒模式專屬實驗台。
- **Phase 2A.1（`v2.3.0`）— 關卡節奏封印牆、金色門答題解鎖與全螢幕鎖鼠**
  - 主畫面改為單一「開始遊戲」按鈕（移除模式選擇，沙盒由通關結算進入），點擊立即要求全螢幕與鎖定滑鼠。
  - 左上角版本徽章隨語言切換（`v2.3.0 · 3D MAP` / `v2.3.0 · 3D 立體地圖`），並對齊新地圖關卡名稱（下沉盆地／東北高台／Boss 聖殿）。
  - 新增純數學定向能量封印牆（`resolveActorVsSealWalls`）：3 道主路關卡出口須先清光本關敵人並完成關卡題目／寶箱才解封；全部 6 座琥珀金捷徑門須答對專屬純英文分類題才能通行（其中 Stage 1/2 捷徑門須先清怪）。
- **Phase 2A.2（`v2.4.0`）— 手機直橫屏完整適配、多點觸控與行動效能優化**
  - 新增 `src/ui/TouchControlsUI.js` 與 `#touchLookZone`：左下角類比虛擬搖桿（360° 移動＋死區）、空白區單指拖曳轉視角＋雙指捏合縮放鏡頭、右下角 5 鍵弧形動作群（普攻連擊圓點／長按跳躍／衝刺與技能冷卻遮罩／大招充能環），以及可點擊互動按鈕（`#interactPrompt` 改為 `<button>`），並支援暫停選單手動切換觸控模式。
  - 全面升級手機直屏（`<= 640px`）與橫屏（`height <= 520px`）RWD、`100dvh`、`viewport-fit=cover`、`env(safe-area-inset-*)`、可捲動 Modal、`DotCrossModal` 單雙欄切換與 `34px+` 觸控步進鈕；直屏自動放寬垂直 FOV 至 `68°` 並微幅拉遠鏡頭距離。
  - 行動端 WebGL 效能最佳化：觸控／小螢幕降載 `pixelRatio` 上限 `1.5` 與 `1024×1024` 陰影貼圖、共用火花與衝擊波幾何體、敵人頭頂血條改用 DOM 元素池複用（`translate3d`）取代每幀 `innerHTML` 重建。
- **Phase 2A.3（`v2.4.1`）— 跨平台遊玩強制全螢幕防護與 PWA manifest**
  - 新增 `src/engine/Fullscreen.js` 與 `public/manifest.webmanifest`（`display: "fullscreen"`）：所有開始／重開／繼續／沙盒／題目返回入口統一要求全螢幕（含 `navigationUI: 'hide'` 與 WebKit 前綴）。
  - 遊玩中（`playing` / `quiz` / `dotcross`）若離開全螢幕且裝置支援 Fullscreen API，立即暫停並顯示 `#fullscreenGuard` 強制遮罩要求點擊重入全螢幕（保留答題進度）；針對系統不開放網頁 Fullscreen API 的 iPhone Safari，於標題頁顯示加入主畫面提示。
- **Phase 2A.4（`v2.5.0`）— 強制橫屏鎖定、防繞過封印牆與護邊轉角無縫接合**
  - `manifest.webmanifest` 設為 `"orientation": "landscape"`；`Fullscreen.js` 新增 `lockLandscapeSafe()`、`isPortraitViewport()`、`onOrientationChange()`；觸控裝置處於直屏時自動以 `#fullscreenGuard`（附動態旋轉提示圖示）暫停並要求轉為橫屏與全螢幕。
  - 全部主路出口封印牆重新對齊 `world.glb` 出口通道邊緣，增設 `seal-boss-approach`（共 4 道紅牆）、加寬至 `13.2–14.0m`／加高至 `9.2–10.2m`／厚度 `1.2m` 並加裝左右能量側翼牆；6 座金色捷徑門擴寬至 `6.8×6.8m` 覆蓋石柱與門楣；`resolveActorVsSealWalls` 升級掃掠防衝刺穿牆（`prevX/prevZ`），並加入未解鎖終點區彈回保險。
  - `WorldScene._stitchTrimCorners()` 在載入 `world.glb` 後以單一 `InstancedMesh`（共用原生 `Solid_Trim` 材質）自動縫合所有平台邊緣護邊與轉角缺口。
- **Phase 2A.5（`v2.6.0`）— 清晨雲海與黃昏暖金斜光秘境試煉場升級（`EnvironmentArt.js`）**
  - 移除純深藍黑虛空背景與塑膠測試格，改用自訂 GLSL 漸層天空穹頂（清晨青藍天頂、地平線暖金斜光微暈、薄紗雲紋）與雙層流動青白雲海＋外圍柔雲環帶。
  - 建立「冷底暖光」光照（清爽青白半球光＋斜射暖金主光＋清晨青藍輪廓光）與自訂 GLSL 高度色溫分區霧氣（`uArenas` 內零霧清澈、通道與懸崖外側淡青白薄霧、高處聖殿暖金霞霧比例拉高）。
  - 升級 `Visual_Grid_Floor` 為淡青灰／米白石板貼圖與戰場同心圓廣場幾何紋理（偶綴微細淡青微光）；加深 `Visual_Solid_Trim` / `StairTrim` 石材色差標示落崖邊界；強化紅牆與琥珀金捷徑門的符文光帶辨識度；將 5 處綠色六角檢查點美化為帶暖金／青白光暈的遺跡台座。
  - 為 14 個低矮障礙方塊與 4 根聖殿柱加上石質頂帽、基座、暖金刻線與微晶（不改動 `COL_*` 碰撞）；於通道邊緣新增低矮暖金導引石與細光帶、於外圍護欄外側點綴半截遺跡殘柱、小晶簇與飄浮微光粒子。
- **Phase 2A.6（`v2.7.0`）— 真實無縫石材 PBR、精準護邊轉角接合與沉浸式走廊濃霧**
  - 將 `WorldScene._stitchTrimCorners()` 從外凸矩形長方體改為 OBB 精準量測真實斷面寬高之等寬八角石質轉角柱，並於高低護邊交界處嚴格切齊低護邊頂面，徹底消除平台轉角凸出黑方塊。
  - 升級 `createStoneTextures()` 為 Tileable fBm 自然岩石紋理（淡灰石灰岩錯縫石板、深青灰玄武岩護邊、分層岩壁、暖砂岩跳石＋ roughnessMap＋世界座標連續無縫採樣與微浮雕 bump 計算），徹底消除塑膠方格感與跨面 UV 接縫。
  - 新增動態玩家位置驅動沉浸式走廊濃霧（`uPlayerPos`、`uInCorridor`、`Corridor_Mist_Veil`）：在戰鬥平台內保持清澈視野與雲海全景；進入過渡通道／樓梯／高架橋時，平滑遮蔽所有其他平台、橋墩與高低層結構（`fogAmt = 1.0`），僅顯示腳下通道石板地面與暖金導引微光。
- **Phase 2A.7（`v2.8.0`）— 9 項進階渲染技術、無縫護邊缺口銜接與每平台嚴格隔離霧氣**
  - 完整實作：Procedural Noise、Normal Mapping（Sobel RGB `normalMap`）、Roughness Map、Ambient Occlusion（Crevice + Contact AO）、Soft Directional Shadows（`PCFSoftShadowMap` `radius = 3.2`）、Subsurface Scattering、真實 `Reflector` 平面反射微潤石鏡、雙色 Fresnel Rim Light、Volumetric Fog（Mie 前向散射＋流動霧紋＋斜射光束）。
  - `WorldScene._stitchTrimCorners()` 端點配對上限擴大至 `1.95m`（含 `0.62–1.76m` 實測斷口），改用等寬等高銜接石樑＋八角轉角柱一次無縫接齊。
  - 重構隔離霧氣（`uIsolateEnabled`、`uActiveArenaIdx`、`uActiveArenaCenter`、`Isolation_Volumetric_Mist`）並同步套用至 `dynamicGroup` 敵人／門框／寶箱／封印牆：遊玩中從**任何平台皆看不到其他平台**，僅能看到當前平台與下一個可行路線的 `6.8–14.5m`。
- **Phase 2A.8（`v2.8.1`）— 平滑 `6.8–14.5m` 角色可視範圍（移除未踏上平台之硬阻斷）**
  - 移除 `fog_fragment` 中強制將「未抵達平台」壓成 `isoFog = 1.0` 的硬阻斷迴圈，改為純平滑 `6.8–14.5m` 距離與柔和高度漸層（`+3.2~+6.2m`／`-2.4~-5.2m`）；接近下一座平台或封印牆（`<= 16.5m`）時會自然破霧浮現，避免突兀閃現。
- **Phase 2A.9（`v2.9.0`）— 純 GLSL Perlin+Voronoi 即時 PBR 石板、不規則雕鑿巨石障礙物與 3 秒進平台散霧**
  - 於 `EnvironmentArt.js` 新增純 GLSL Perlin/Gradient fBm + Voronoi Cellular Noise + 即時有限差分法線凹凸擾動 + Cook-Torrance GGX 微表面高光反射 BRDF（含動態 `roughness` 與掠射角天空反光），直接驅動石頭地板與巨石表面隨鏡頭角度展現真實反光。
  - 新增 `sculptIrregularRockGeometry()` 與 `hidePlayableObstaclesInPillarMesh()`：在不改動 `COL_*` 碰撞與 12 根橋墩的前提下，將 14 個低矮障礙方塊與 4 根高柱替換為 3D Noise 位移雕鑿的不規則風化巨石與削角神殿石柱。
  - 新增 `uArenaClearProgress`（`3.0s` `easeOutCubic` 緩動）：踏入新平台時由 `6.8–14.5m` 柔霧圈平滑展開至整座平台清澈無霧。
- **Phase 2A.10（`v2.10.0`）— 柔和羽化門幕視覺分離與補齊 `CP3` 第 3 關前哨封印牆**
  - `AssetManager.createSealWallVisual()` 移除巨型玻璃板、硬線框與垂直條紋，改採無邊框羽化流動 GLSL 能量光幕 Shader ＋地面發光門檻線；物理碰撞仍維持寬厚防繞過與掃掠防穿牆（側翼設為 `hideVisual: true`）。
  - 6 座琥珀金捷徑門視覺尺寸精準貼合 `world.glb` 門框真實內洞（`3.49–4.09m × 4.0m`）。
  - 新增 `CP3` 第 3 關前哨主路出口 `seal-s3-outpost`（共 5 道主路封印牆），並以獨立 `enemyGroup: 'outpost'` 綁定 `s3-e1~s3-e4` 與 `gold-s3-skyline`，不影響既有 1–3 關主線通關條件。
- **Phase 2A.11（`v2.11.0`）— 邊緣倒角與三層程序化材質升級**
  - 導入 `RoundedBoxGeometry` 微倒角至 6 座 `Visual_Solid_Portal`（新增玄武岩柱礎、拉絲金屬護角環與倒角門楣頂帽）、關卡門框、獎勵寶箱、實驗台與護邊銜接樑，消除生硬 90° 直角。
  - GLSL 擴充為四大三層材質家族（`stone`／`basalt`／`metal`／`crystal`）：低頻 `roughness` 局部霧面／微反光變化、微凹凸（石板倒角拼縫與微小高低錯落、深谷岩壁水平鑿石層、玄武岩微裂紋、拉絲金屬＋微氧化色差、切面晶體邊緣磨砂）、縫隙與貼地接觸 AO、以及 `length(fwidth(vEnvWorldNormal))` 幾何邊緣磨白與刮痕。
- **Phase 2B.1（`v2.12.1`）— 正式小怪模型掛載與體型等比放大（`enemy.glb` 試煉石甲哨兵 Ruin Sentinel）**
  - 由 `3D模型/敵人/20270102-ruin-sentinel-r7k4/deliverables/ruin-sentinel.glb`（`v006`，`2,830,076 bytes`，9,276 tris，18 關節剛體骨架，9 張內嵌 PBR 貼圖）複製為 `public/assets/models/enemy.glb` 並更新 `manifest.json`（Boss 仍保留白盒紅柱金冠，玩家仍保留藍方塊）。
  - `AssetManager.createGLBEnemyVisual()` 預設 `modelScale = 1.45`（高 **`2.54 m`**，達主角 `1.65 m` 之 **`1.54×`**；碰撞半徑 `0.78 m`、`strikeDist = 2.35 m`）；採 `SkeletonUtils.clone` 複製骨架並依實例獨立複製非發光材質（保留 `Mat_CrimsonCore` 紅光並支援獨立受擊閃白），關閉蒙皮 `frustumCulled` 避免 `DieF` 擊飛消失。
  - `Enemy.js` 實作完整 8 動作狀態機（`Idle`、`Chase`、`Windup`、`Attack` `t ≈ 0.15s` 命中、`Hurt` 退 1 步、`HurtQ` Q 技退 3 步、`Die` 一般死亡、`DieF` F 技擊飛死亡），`Root` 位移提交與接觸陰影皆依 `modelScale` 精準等比換算（避免重複物理擊退與瞬移回彈），以及 `updateDeath(dt)` 倒地播放完後自動隱藏。
- **Phase 2C（`v2.13.0`）— 5 階段互動新手教程、方向距離指引與獨立實戰／Boss 試煉（`TutorialGuide.js`）**
  - 新增獨立模組 `src/gameplay/TutorialGuide.js`（零 DOM 依賴），將 `world.glb` 5 處檢查點規劃為：教學 1（CP0 起點基礎操作）→ 教學 2（CP1 打小怪＋`NaCl` 分類題）→ 教學 3（CP2 `Q`/`F` 技能大招＋`H₂O` 點叉圖）→ 獨立實戰關（CP3 前哨 4 名守衛由玩家獨自清場）→ 最終 Boss 決戰（CP4 聖殿由玩家獨自迎戰護衛與 Boss 並完成第 3 關門與寶箱）。
  - 新增左側互動教學清單卡（`#tutorialCard`，可按 `H` 或按鈕收合，自動偵測移動／轉視角／跳躍／衝刺／普攻／技能／大招即時打勾）、相對鏡頭方位箭頭與高低層距離指引（`computeRelativeCompass`），以及 12 種以上情境動態提示條（`#coachTip`，支援 EN/繁中與 PC/觸控雙模式文案）。
- **Phase 2C.1（`v2.15.0`）— 強制聚光燈暫停教學（凍結時間、鎖定並調暗螢幕、限制特定 1–2 鍵、手機端高亮穿透）**
  - 於 `TutorialGuide.js` 新增 8 道關鍵強制教學閘門（移動 `W/↑`、跳躍 `Space`、衝刺 `Shift`、普攻 `LMB/J`、分類答題 `E`、技能 `Q/K`、大招 `F`、點叉圖 `E`），僅於教學 1–3 階段觸發，CP3 前哨與 CP4 Boss 戰絕不凍結。
  - 觸發時完全暫停遊戲世界時間與特效、覆蓋調暗全螢幕暗幕（`#tutorialSpotlight`），以 capture-phase 白名單攔截一切非指定按鍵；按下允許的 1–2 鍵（或於手機端操作唯一發光高亮的搖桿／動作鈕／互動鈕，其餘控制全鎖定變暗）立即解除暫停並同步執行該動作。

- **Phase 2B.2（`v2.14.0`）— 正式主角模型掛載、`1.5×` 縮放與 10 動作狀態機（`player.glb` 鐵罐頭騎士 Iron Knight）**
  - 由 `3D模型/角色/20270102-iron-knight-k7a4/deliverables/iron-knight.glb`（`v009`，`5,656,068 bytes`，16,272 tris，27 骨骼，7 種三層 PBR 材質與 19 張內嵌貼圖，原高 `1.65 m`）複製為 `public/assets/models/player.glb` 並更新 `manifest.json`。
  - `AssetManager.createGLBPlayerVisual()` 預設 `modelScale = 1.5`（視覺高度 **`2.48 m`**），同步等比放大接觸陰影、胸前揮劍光弧 VFX 與鏡頭 `CAMERA.pivotHeight = 1.85`／浮動數字高度；採 `SkeletonUtils.clone`、獨立材質複製（針對無 IBL 場景衰減高金屬度並支援衝刺／受擊／大招柔和光暈）、關閉蒙皮 `frustumCulled` 避免 `SkillF` 上挑裁剪。
  - `Player.js` 實作 `setVisual()` 非同步無縫替換、10 動作 `AnimationMixer` 狀態機（`Idle`/`Run`/`Jump`/`Dash`/`Hurt`/`Attack1`/`Attack2`/`Attack3`/`SkillQ`/`SkillF`），GLB 模式停用白盒果凍縮放，且標題畫面持續驅動 `Idle` 待機呼吸動作。
- **Phase 2C.1（`v2.14.1`）— 寶箱完成後正常退出答題，改由頂端大門引導進入大世界**
  - 修正完成第 3 關最後一項（`chest-3` 獎勵寶箱或 `gate-3`）時立即跳出 `victory` 結算並鎖死操作之問題：現在會正常關閉答題／點叉圖彈窗並回到 `'playing'` 模式，解除 `seal-boss-approach`／`seal-boss-summit`（及白盒版 `barrier-3`）封印。
  - 依 `world.glb` `COL_Goal_Arch_L/R/Top` 實測內洞（`(-23.85, 25.5, -41.15)`、淨寬 `6.984m`、淨高 `6.30m`）配置翡翠綠羽化光幕 `summitGoal`（`0x10b981`），並同步整合進 `TutorialGuide.js` 第 4 階段清單（`summit_gate`）與相對鏡頭方向指南針；玩家沿大階梯走上頂端大門（觸發半徑 `3.9m` 或距離 `6.2m` 內按 `[E]`／點擊提示）後才顯示通關結算並引導進入大世界沙盒。

---

## 後續規劃（待使用者指定順序）

1. **Phase 2B — 其餘 3D 角色與建築資產掛載（`.glb`）**
   - 主角 `player.glb` 與小怪 `enemy.glb` 已完成掛載；後續依 [`docs/Asset-Pipeline.md`](docs/Asset-Pipeline.md) 將使用者驗收後的 `boss.glb`、NPC、房子逐一複製至 `public/assets/models/`，並接上 `AnimationMixer` 動作切換。
2. **Phase 3 — 大世界自由探索玩法深化**
   - 開放世界區域分區（離子平原／共價森林／金屬山脈／晶體洞窟）、自由選擇挑戰 NPC 問答或討伐野外怪物。
   - 打敗 Boss 後解鎖專屬寶箱（需答對化學題／點叉圖才可開啟獲得獎勵）。
   - 進度圖鑑、錯題複習佇列、術語表與通關學習報告（對應 F4E 專題評分量表 R1–R5）。
3. **Phase 4 — 體驗打磨與發佈驗收**
   - 音效、光照、效能降級選項、多解析度實機瀏覽器 QA 與最終提交包整理。
