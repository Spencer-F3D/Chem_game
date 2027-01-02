# AGENTS.md — 鍵界 Bond Quest V2 代理操作守則

> 本專案現行版本：**v2.15.0**（以 `package.json` 的 `version` 為唯一準據；Vite + Three.js 3D 重建版，已內建 `TutorialGuide.js` 5 階段互動新手教程＋強制聚光燈暫停教學〔凍結時間、鎖定並調暗螢幕、嚴格限制僅能按指定 1–2 鍵，手機端自動高亮單一搖桿／按鈕並鎖定其餘控制〕＋方向距離指引＋情境動態提示〔前 3 區手把手教學，第 3 關前哨與 Boss 聖殿交由玩家獨立實戰〕，並匯入 `public/assets/models/world.glb` 立體 8 字關卡地圖、`public/assets/models/player.glb` 鐵罐頭騎士 Iron Knight 主角〔`1.5×` 縮放至 `2.48 m` 高、27 骨骼、`SkeletonUtils.clone` 實例複製、10 動作 `AnimationMixer` 狀態機〕與 `public/assets/models/enemy.glb` 試煉石甲哨兵 Ruin Sentinel 小怪〔18 關節剛體骨架、`SkeletonUtils.clone` 實例複製、8 動作 `AnimationMixer` 狀態機〕、`EnvironmentArt.js` 邊緣倒角與三層程序化材質（石材／玄武岩／拉絲金屬／切面晶體）、不規則雕鑿巨石障礙物與 3 秒進平台散霧效果、`CollisionGrid` 掃掠防穿牆物理、無縫護邊缺口銜接、5 道主路封印牆（含 `CP3` 第 3 關前哨與隱形物理側翼）、6 座內嵌流動光幕之答題金色捷徑門、第 3 關通關後開啟頂端大門 `summit-goal` 引導進入大世界、手機觸控與跨平台強制全螢幕＋橫屏鎖定）。
> 舊版 v1（`v0.2.1`）已封存於 `legacy-v1` 分支與 `v0.2.1-legacy` tag。
> 本文件為專案主操作手冊；若任務涉及 `3D模型/` 子工作區，須一併遵守 [`3D模型/AGENTS.md`](3D模型/AGENTS.md)。

---

## 1. 不可違反的核心規則

1. **發佈通道只有 GitHub**：`origin` = `https://github.com/Spencer-F3D/Chem_game.git`（分支 `main`），正式網址 `https://Spencer-F3D.github.io/Chem_game/`。禁用 WebBuddy。
2. **不手動編輯 `site/` 產物**：`site/` 由 `npm run build`（Vite + `scripts/postbuild.mjs`）產生，已加入 `.gitignore`，部署由 `.github/workflows/deploy.yml` 在 CI 自動執行。
3. **純英文化學內容**：`src/config/i18n.js` 僅用於遊戲 UI 外殼（EN / 繁中切換）。`QuizEngine.js`、`DotCrossEngine.js` 及所有給玩家看的化學題目、選項、迷思解析與點叉圖提示**必須嚴格維持純英文**，不得混入中文。
4. **化學正確性優先**：任何玩法調整都不得破壞價數、電荷平衡、巨型結構判斷（`GIANT_IDS` 不問孤對／鍵對）與迷思錯因解釋（`NH₄Cl` 使用離子吸引選項）。
5. **驗證通過才提交**：每次修改原始碼或專案文件後，須執行 `npm run build && npm run verify`，全數通過才允許 `git commit` 與 `git push`。
6. **版本與文件同步**：每次功能新增或錯誤修復須遞增 `package.json` 的 `version`（`V主.次.修`），並同步更新 `src/config/constants.js`（`APP_VERSION`）、`index.html`（`<meta name="application-version">` 與標題版本標籤）、`README.md`、`PLAN.md` 及本文件。
7. **禁止 `git add .` / `git add -A`**：只明確 `git add` 實際修改的檔案。
8. **`3D模型/` 子工作區隔離**：[`3D模型/AGENTS.md`](3D模型/AGENTS.md) 為 3D 建模補充規則（不取代本檔）。`3D模型/` 已加入上層 `.gitignore`，嚴禁改名／刪除其 6 個分類目錄（`BOSS/`、`NPC/`、`地圖/`、`房子/`、`敵人/`、`角色/`）或進入平行 `<session>` 獨立 Git 倉庫操作；嚴禁跨越 `3D模型/` 執行 `git add .`、`git add -A`、`git clean -fd` 或建立 submodule／gitlink。日後要將 3D 成果放進遊戲時，須先與使用者確認，再以明確路徑複製個別 `.glb` 至 `public/assets/models/`。

---

## 2. 新對話接手 SOP（每次開新對話必做）

開新對話接手時，**不要靠記憶猜現況**，請先用唯讀指令與讀檔完成以下盤點：

1. 讀 [`AGENTS.md`](AGENTS.md)、[`README.md`](README.md)、[`PLAN.md`](PLAN.md) 與 [`package.json`](package.json)（確認最新 `version` 與依賴）。
2. 執行 `git status --short` 與 `git log -n 8 --oneline`，確認工作區乾淨與最近幾次提交脈絡。
3. 若任務涉及 3D 模型／地圖匯入，加讀 [`docs/Asset-Pipeline.md`](docs/Asset-Pipeline.md) 與 [`3D模型/AGENTS.md`](3D模型/AGENTS.md)。
4. 確認使用者當次任務是「直接動手」還是「先盤點／先計畫」，修改重要檔案前保留備份或可回退基準。

---

## 3. 檔案所有權地圖

| 領域 | 路徑 | 職責 |
|---|---|---|
| 入口與組態 | `index.html`, `package.json`, `vite.config.js`, `.github/workflows/deploy.yml` | Vite 入口、版本號、建置輸出 `site/`、Pages CI |
| 遊戲常數與外殼語言 | `src/config/constants.js`, `src/config/i18n.js` | 物理／戰鬥／鏡頭／計分參數；**僅 UI 外殼** EN/繁中字串 |
| 化學資料與關卡 | `src/data/chemistry.js`, `src/data/stages.js` | 67 化合物（23/27/17）、15 點叉圖、14 術語、`GIANT_IDS`；3 關教程與沙盒配置 |
| 3D 引擎與物理 | `src/engine/AssetManager.js`, `WorldScene.js`, `EnvironmentArt.js`, `Physics.js`, `CollisionGrid.js`, `CameraRig.js`, `Input.js`, `Audio.js`, `Fullscreen.js` | GLTFLoader 與白盒模型、場景與特效、清晨雲海／分區霧氣／遺跡美術、無 DOM 純數學碰撞、鏡頭、鍵鼠／觸控輸入、WebAudio 音效、跨平台全螢幕強制防護 |
| 玩法邏輯 | `src/gameplay/Player.js`, `Enemy.js`, `QuizEngine.js`, `DotCrossEngine.js`, `GameState.js`, `TutorialGuide.js` | 移動／跳躍／衝刺／普攻／技能／大招、敵人 AI、純英文分類測驗、互動點叉圖、分數與存檔、5 階段新手教程與方向指引 |
| 跨裝置 UI 與樣式 | `src/ui/HudUI.js`, `OverlayUI.js`, `QuizModal.js`, `DotCrossModal.js`, `TouchControlsUI.js`, `src/styles/main.css` | HUD（含池化敵人血條）、技能欄、手機多點觸控虛擬搖桿與動作鈕、主畫面／暫停／結算、純英文化學彈窗與直橫屏 RWD |
| 主迴圈整合 | `src/main.js` | 場景、物理、戰鬥、互動、UI 整合與 `window.__bqV2` QA hook |
| 建置與守門 | `scripts/postbuild.mjs`, `scripts/verify.mjs` | 寫入 `site/version.json` 與 `.nojekyll`；全部自動化驗證 |
| 3D 匯入資產 | `public/assets/models/manifest.json`, `public/assets/models/world.glb`, `public/assets/models/player.glb`, `public/assets/models/enemy.glb` | 已掛載 `world.glb` 地圖、`player.glb` 主角與 `enemy.glb` 小怪（`boss` 仍為 `null` 白盒） |
| 說明與指引 | `README.md`, `PLAN.md`, `docs/Asset-Pipeline.md`, `docs/New-Chat-Prompt.md`, `docs/BondRealm_Game_Requirements.md` | 人類導覽、路線圖、3D 規格、通用開新對話提示詞、專題需求 |

---

## 4. 工程不變數與已知陷阱

- **Windows npm 快取權限**：若執行 `npm install` 遇到 cache `EPERM`，以工作區暫存目錄覆寫 `$env:npm_config_cache = "C:\Users\user\Desktop\bond-quest_V2\.npm-cache"`，安裝完成後刪除 `.npm-cache`。
- **無敵幀必須用獨立正數計時器**：`Player.isInvulnerable()` 僅判斷 `hurtIframes > 0 || dashIframes > 0 || ultIframes > 0`，不可用 `dashTimer > -x`（靜止時為 `0` 會造成常駐無敵）。
- **點叉圖初始狀態**：共價鍵 `DotCrossSession` 的 `bonds[].pairs` 起始值必須為 `0`，否則 `dc-h2` 空白狀態即過關。
- **純英文守門**：`scripts/verify.mjs` 會掃描全部 67 題分類鏈與 15 個點叉圖回饋，含任何 CJK 字元即失敗。
- **`.glb` 掛載現況**：`AssetManager.js` 已具備 `loadManifest()`、`loadOptionalGLB()` 與 `extractCollidersFromGLTF()`，但目前主迴圈仍直接建立白盒幾何體；正式匯入 `.glb` 時須同步接上非同步載入與 `AnimationMixer`／碰撞盒替換。
- **CI 觸發條件**：`.github/workflows/deploy.yml` 忽略 `docs/**` 與 `**/*.md`，純文件提交仍須 `commit + push`，但不會觸發 Pages 重建。

---

## 5. 常用指令與完工檢查清單

```bash
npm run dev        # 本機預覽
npm run build      # 建置 site/、site/version.json 與 site/.nojekyll
npm run verify     # 執行全部自動化驗證
```

**每次改動完工前必檢**：
- [ ] `npm run build && npm run verify` 全數通過（0 failed）。
- [ ] 若改動畫面／UI／3D 手感：已完成本機或無頭瀏覽器實測（零 console/pageerror、1280×720 桌面與手機直橫屏視窗無溢出重疊）。
- [ ] 若改動功能／修復：版本號已遞增並同步 `package.json`、`constants.js`、`index.html`、`README.md`、`AGENTS.md`、`PLAN.md`。
- [ ] 明確 `git add <修改檔案>`（禁止 `git add .`），未動到 `3D模型/`，完成 `git commit` 與 `git push origin main`。
- [ ] 若涉及網站程式改動：確認 GitHub Actions `Build & Deploy` 綠燈且線上站已更新。
