# 鍵界 Bond Quest V2（`v2.15.0`）

> 3D 化學鍵學習動作冒險遊戲（Vite + Three.js）。已正式匯入 **`world.glb` 立體 8 字多層方格關卡地圖**（源自 `stage-map v016`，含 `94` 組 `COL_*` 碰撞網格、空間雜湊三角網格物理、5 射線防穿模鏡頭、5 處檢查點與下落 `0.60s` 自然重生）、**`player.glb` 鐵罐頭騎士 Iron Knight 主角**（源自 `iron-knight-k7a4 v009`，`1.5×` 放大至 `2.48 m` 高、27 骨骼、7 種三層 PBR 材質與 10 組完整戰鬥／移動動作：`Idle`/`Run`/`Jump`/`Dash`/`Hurt`/`Attack1`/`Attack2`/`Attack3`/`SkillQ`/`SkillF`）與 **`enemy.glb` 試煉石甲哨兵 Ruin Sentinel 小怪**（源自 `ruin-sentinel-r7k4 v006`，含 18 關節剛體骨架、9 張內嵌 PBR 貼圖與 8 種戰鬥／受擊／死亡動作：`Idle`/`Chase`/`Windup`/`Attack`/`Hurt`/`HurtQ`/`Die`/`DieF`）。主畫面採單一「開始遊戲」按鈕（按下後立即全螢幕與鎖定滑鼠）；每關須**先擊敗本關敵人才能答題，答完問題解除封印牆才能前行**；全部 **6 座琥珀金捷徑門**亦須答對純英文化學題才能通行。

- **正式線上網址**：https://Spencer-F3D.github.io/Chem_game/
- **GitHub Repository**：https://github.com/Spencer-F3D/Chem_game （分支 `main`；舊版 v1 已封存於 `legacy-v1` 分支與 `v0.2.1-legacy` tag）
- **目前版本**：**v2.15.0**（以 [`package.json`](package.json) 為準）
- **關鍵文件**：
  - AI 代理操作守則：[`AGENTS.md`](AGENTS.md)
  - 開發路線圖與現況：[`PLAN.md`](PLAN.md)
  - 開新對話萬用提示詞：[`docs/New-Chat-Prompt.md`](docs/New-Chat-Prompt.md)
  - 3D 模型匯入規格（`.glb`）：[`docs/Asset-Pipeline.md`](docs/Asset-Pipeline.md)
  - 專題功能與評分規格：[`docs/BondRealm_Game_Requirements.md`](docs/BondRealm_Game_Requirements.md)

---

## 1. 快速啟動與建置

```bash
npm install
npm run dev        # 本機開發伺服器
npm run build      # Vite 建置輸出至 site/ 並寫入 site/version.json
npm run verify     # 執行全部自動化檢查（資料、純英文化學、點叉圖、物理、戰鬥、i18n、版本同步）
```

---

## 2. 玩法與語言設計

- **PC 操作**：
  - `WASD` / 方向鍵：依鏡頭方向移動
  - `Space`：跳躍（含 120ms 土狼時間與輸入緩衝）
  - `Shift`：衝刺閃避（含無敵幀）
  - `滑鼠左鍵`（鎖定視角時）或 `J`：普攻三段連擊（命中累積大招能量）
  - `Q` / `K`：技能「鍵能衝擊」（範圍擊退＋累積 34% 大招能量，冷卻 5 秒）
  - `F`：大招「晶格爆發」（能量滿 100% 時施放，大範圍高傷＋回復 15 HP＋短暫無敵）
  - `滑鼠移動` / `右鍵拖曳` / `滾輪`：第三人稱鏡頭旋轉與縮放
  - `E`：與關卡門、獎勵寶箱、實驗台互動
  - `R`：一鍵重開｜`M`：靜音｜`Esc`：暫停／解鎖滑鼠
- **手機／觸控操作（直屏／橫屏自適應）**：
  - 左下角虛擬類比搖桿：360° 無段移動（含死區防漂移）
  - 滑動空白畫面：旋轉第三人稱鏡頭｜雙指捏合：縮放鏡頭距離
  - 右下角動作按鈕群：普攻（三段連擊圓點）、跳躍（長按可變跳高）、衝刺／技能（冷卻遮罩與倒數）、大招（充能環與滿能金色發光）
  - 靠近門／寶箱／金色捷徑門／實驗台時直接點擊互動按鈕即可開啟題目；暫停選單亦可手動開關「觸控按鍵」
  - 自動行動裝置效能最佳化：觸控／小螢幕降載 `pixelRatio` 上限（`1.5`）與陰影解析度（`1024×1024`）、共用特效幾何體、敵人頭頂血條 DOM 池化複用、直屏自動放寬 FOV 與鏡頭距離
- **全域強制全螢幕與橫屏**：開始、繼續、重開、進入沙盒與答題返回均自動要求全螢幕（`{ navigationUI: 'hide' }` + WebKit 前綴支援）並鎖定橫屏（`screen.orientation.lock('landscape')`）；遊玩或答題期間離開全螢幕或轉回直屏時立即暫停並顯示防護遮罩；`public/manifest.webmanifest` 已設為 `display: "fullscreen"`、`orientation: "landscape"`，供加入主畫面後真全螢幕橫屏遊玩
- **表面細部造型與三層程序化材質（`EnvironmentArt.js`、`AssetManager.js`）**：全面導入 `RoundedBoxGeometry` 細微 3D 倒角（6 座金色門框玄武岩柱礎與拉絲金屬護角、關卡門框、寶箱、實驗台與護邊銜接樑）；GLSL 實作石材／玄武岩／拉絲金屬／晶體四大材質家族（低頻粗糙度變化＋細顆粒凹凸／裂紋／拉絲紋理／邊緣磨砂晶體＋縫隙與接觸 AO＋`fwidth(normal)` 幾何曲率邊緣磨白與刮痕高光線）
- **9 項進階渲染技術、無縫護邊銜接與平滑可視霧氣**：Procedural Noise、RGB Normal Mapping、Roughness Map、Crevice＋Contact Ambient Occlusion、Soft Directional Shadows（`PCFSoftShadowMap` `radius = 3.2`）、Subsurface Scattering、真實 `Reflector` 平面反射微潤石鏡、雙色 Fresnel Rim Light、Volumetric Fog（Mie 前向散射＋流動霧紋＋斜射光束）；護邊掃描上限擴大至 `1.95m` 以等寬等高銜接樑補齊所有斷口；遊玩時以角色為中心維持平滑 **`6.8–14.5m`** 可視範圍（尚未踏上下一座平台時，進入範圍即自然浮現；站上平台時額外保留整座當前平台清晰）
- **防繞過關卡封印牆（共 5 道含 `CP3` 第 3 關前哨）與柔光門幕**：全部 6 座金色捷徑門光幕精準嵌合門框內洞（無外框、無硬直條紋、無突出巨板），主路封印牆採柔和羽化緋紅光幕與隱形物理側翼（碰撞維持加寬加高掃掠防穿牆），並補齊 `CP3` 第 3 關前哨主路出口 `seal-s3-outpost`（擊敗 `s3-e1~e4` 即解封）及 `gold-s3-skyline` 守衛前置；載入 `world.glb` 時自動接合所有護邊缺口
- **雙語分層原則**：
  - **介面外殼（HUD、按鈕、主畫面、結算）**：支援 `[EN / 繁中]` 即時切換，方便測試與操作。
  - **化學內容（所有分類題目、選項、迷思錯因解析、點叉圖回饋）**：**嚴格維持純英文**，不受介面語言切換影響。
- **化學資料規模**（[`src/data/chemistry.js`](src/data/chemistry.js)）：
  - **67 種化合物**（23 離子 / 27 共價 / 17 金屬）、**15 個互動點叉圖**、**14 個術語**、**17 則迷思陷阱**。
- **新手引導教程、強制聚光燈暫停教學與獨立實戰試煉（`TutorialGuide.js`）**：將立體 5 區（CP0–CP4）串聯為「前 3 區手把手互動教程（起點操作訓練 → 第 1 關打小怪＋分類答題 → 第 2 關技能大招＋點叉圖）＋ 後 2 區獨立實戰（第 3 關前哨獨自清場 → Boss 聖殿最終決戰）」；關鍵教學步驟自動**暫停時間、鎖定螢幕並調暗畫面**，嚴格限制玩家僅能按下指定的 1–2 個按鍵（手機端自動高亮唯一對應的虛擬搖桿／動作鈕／互動鍵，其餘區域全鎖）才解除暫停並立即執行動作；另附可按 `H` 收合之即時勾選清單卡、相對鏡頭方位距離指引與 12 種以上情境動態提示條（CP3 前哨與 CP4 Boss 戰不暫停，完全交由玩家獨立實戰）。
- **關卡進程**：
  - **Stage 1（離子平原）**：擊敗 2 隻紅色圓柱敵人 → 開啟第 1 關門 → 完成 `NaCl` 純英文多步驟化學分類題。
  - **Stage 2（共價階梯）**：跳躍平台＋擊敗 3 隻敵人 → 開啟第 2 關門 → 完成 `H₂O` 互動點叉圖。
  - **Stage 3（金屬競技場／Boss 聖殿）**：擊敗小怪＋Boss → 開啟第 3 關門（`Fe` 金屬鍵分類）與獎勵寶箱（`NaCl` 離子點叉圖）→ 正常退出答題並解除通往頂端的封印，由指南針引導沿大階梯上行至最上方 **Summit Gate（`COL_Goal_Arch`）** 後才顯示通關結算並引導進入大世界沙盒。
  - **開放大世界沙盒**：通關後（或從主畫面直接進入）可無限生成訓練敵人，並於兩座實驗台自由切換練習全部 **67 種化合物**與 **15 個點叉圖**。

---

## 3. 之後匯入正式 3D 模型與地圖

請參閱 [`docs/Asset-Pipeline.md`](docs/Asset-Pipeline.md)，統一使用 **`.glb`（glTF 2.0 二進位）** 放置於 `public/assets/models/` 並更新 `manifest.json`，即可逐一替換主角方塊、紅色圓柱敵人與白盒網格地圖。

- **本機 3D 建模子工作區**：`3D模型/` 為獨立的本機 3D 建模與預覽工作區（已由上層 `.gitignore` 忽略，並受 [`3D模型/AGENTS.md`](3D模型/AGENTS.md) 規範）；內含 `BOSS/`、`NPC/`、`地圖/`、`房子/`、`敵人/`、`角色/` 6 個分類目錄，各平行任務使用獨立 `git init` 倉庫，待驗收後再以明確路徑複製 `.glb` 匯入遊戲。

---

## 4. 目錄結構

```text
index.html                  Vite 入口與 PC HUD / Modal 骨架
vite.config.js              Vite 建置設定（輸出至 site/）
AGENTS.md                   AI 代理操作守則與新對話接手 SOP
PLAN.md                     開發里程碑與後續路線圖
public/assets/models/       已匯入遊戲的 .glb 模型與 manifest.json
3D模型/                     本機獨立 3D 建模子工作區（已由 .gitignore 忽略）
src/
  config/                   常數與 UI 外殼 i18n（constants.js, i18n.js）
  data/                     67 化合物/15 點叉圖/14 術語（chemistry.js）與關卡配置（stages.js）
  engine/                   Three.js 場景、AssetManager(GLTFLoader)、Physics、Input、CameraRig、Audio
  gameplay/                 Player、Enemy、QuizEngine、DotCrossEngine、GameState
  ui/                       HudUI、OverlayUI、QuizModal、DotCrossModal、TouchControlsUI
  styles/main.css           現代深色實驗室風格樣式
  main.js                   遊戲主迴圈與狀態整合
scripts/
  postbuild.mjs             產生 site/version.json 與 .nojekyll
  verify.mjs                自動化驗證守門
docs/
  Asset-Pipeline.md         3D .glb 資產匯入規格
  New-Chat-Prompt.md        開新對話用萬用提示詞（長期有效）
  BondRealm_Game_Requirements.md  專題需求規格書
  Cleanup-Notes-2026-12-18.md     v1 清理與化學價數留存備忘
```
