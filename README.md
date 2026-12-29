# 鍵界 Bond Quest V2（`v2.2.0`）

> 3D 化學鍵學習動作冒險遊戲（Vite + Three.js）。已正式匯入 **`world.glb` 立體 8 字多層方格關卡地圖**（源自 `stage-map v016`，含 `94` 組 `COL_*` 碰撞網格、空間雜湊三角網格物理、5 射線防穿模鏡頭、5 處檢查點與下落 `0.60s` 自然重生）。支援移動、跳躍、衝刺、普攻三段連擊、技能（`Q`/`K`）、大招（`F`）、敵人傷害與攻擊預警、計分、重開、3 關新手教程（共 21 名敵人與 Boss 聖殿）與大世界沙盒（全部 67 化合物分類題與 15 個互動點叉圖）。

- **正式線上網址**：https://Spencer-F3D.github.io/Chem_game/
- **GitHub Repository**：https://github.com/Spencer-F3D/Chem_game （分支 `main`；舊版 v1 已封存於 `legacy-v1` 分支與 `v0.2.1-legacy` tag）
- **目前版本**：**v2.2.0**（以 [`package.json`](package.json) 為準）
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
- **雙語分層原則**：
  - **介面外殼（HUD、按鈕、主畫面、結算）**：支援 `[EN / 繁中]` 即時切換，方便測試與操作。
  - **化學內容（所有分類題目、選項、迷思錯因解析、點叉圖回饋）**：**嚴格維持純英文**，不受介面語言切換影響。
- **化學資料規模**（[`src/data/chemistry.js`](src/data/chemistry.js)）：
  - **67 種化合物**（23 離子 / 27 共價 / 17 金屬）、**15 個互動點叉圖**、**14 個術語**、**17 則迷思陷阱**。
- **關卡進程**：
  - **Stage 1（離子平原）**：擊敗 2 隻紅色圓柱敵人 → 開啟第 1 關門 → 完成 `NaCl` 純英文多步驟化學分類題。
  - **Stage 2（共價階梯）**：跳躍平台＋擊敗 3 隻敵人 → 開啟第 2 關門 → 完成 `H₂O` 互動點叉圖。
  - **Stage 3（金屬競技場）**：擊敗 2 隻小怪＋1 隻紅色圓柱 Boss → 開啟第 3 關門（`Fe` 金屬鍵分類）與獎勵寶箱（`NaCl` 離子點叉圖）→ 顯示通關結算。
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
  ui/                       HudUI、OverlayUI、QuizModal、DotCrossModal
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
