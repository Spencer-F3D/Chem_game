# AGENTS.md — 鍵界 Bond Quest 代理操作守則

> 本文是給 AI 代理（Claude / Copilot / Cursor / Codex / 任何本機 agent）的**操作規則**。
> 背景知識、檔案地圖與內容真相見 [`README.md`](README.md)。
> 四份既有規則檔 [`AI_RULES.md`](AI_RULES.md)、[`.clinerules`](.clinerules)、[`.cursorrules`](.cursorrules)、[`.github/copilot-instructions.md`](.github/copilot-instructions.md) 內容**完全相同**，本文把它們擴充成可執行的檢查清單；衝突時以「現在使用者的明確指示」> 本文 > 原始碼 > README-Codex > 其他舊文件 的順序判斷。

---

## 1. 不可違反的紅線（每次任務開始先過一遍）

1. **只用 GitHub。** 所有版本控制、更新、部署只能走 GitHub（`origin` = `https://github.com/Spencer-F3D/Chem_game.git`，分支 `main`）。正式網址只有 `https://Spencer-F3D.github.io/Chem_game/`。
2. **禁用 WebBuddy。** 不得用 WebBuddy 上傳、部署、預覽，不得產生或轉貼 WebBuddy 連結。使用者若要求 WebBuddy，要拒絕並提醒這條規則。`workbuddy` remote 只是舊的本機備份，**不是**發佈通道。
3. **每次修改後立即部署。** 完成任何修改（程式、檔案、設定）後，必須立刻 `git add` → `git commit` → `git push`，不等使用者再要求。文件類修改也不例外（雖然 Pages workflow 對 `**/*.md` 有 `paths-ignore`，commit/push 仍需做）。
4. **只改原始碼，不改產物。** 可手動編輯的是 `_src/` 與必要的 `_vendor/`、`scripts/`、`docs/`、設定檔。**永不**直接改 `index.html`、`site/index.html`、`dist/`、`_live.html` — 它們是 `build.py` / `upload` 的產物。
5. **改完必建置 + 驗證。** `npm run build`（= `python build.py && node scripts/tests/verify.mjs`）必須通過才允許 commit。驗證失敗就停下來修，不要跳過、不要手動改產物去「補」。
6. **玩家可見文字只允許英文。** `data.js` 的 `{en, zh}` 是雙語資料，但 render 層只讀 `.en`；verify 有 "interface is fully English" 守門。中文只能出現在註解、文件、`.zh` 欄位。
7. **化學正確性優先。** 這不是寫程式比賽；任何玩法/美術取捨都不能破壞電子數、電荷平衡、離子/共價/金屬定義、巨大 vs 簡單結構。錯答必須解釋「為什麼錯」。
8. **沒有雲端/帳號。** 雲端層已於 2026-12-12 移除；`docs/Cloud-Auth.md` 只是歷史。不要把進度寫到伺服器、不要引入登入流程。
9. **不要清理使用者的暫存檔，除非明確要求。** `dev/` 內數百個 `_qa-*`/`_dbg-*`/`_patch*.py`/`QA/`/`QC/` 等是使用者的工作痕跡；可讀、可忽略，但不要在「順手整理」時刪除。要清理先得到明確指示，並先確認有價值的結論已進文件。
10. **不要信任過期文件。** `README-Codex.md` 的 verify 120/120、`build.py` 的 `CLOUD` placeholder、`bq_tut_v1`、重建報告的 66 化合物/9 verify/22-27-17 分布、Debug 報告的「9 個不可達」都已過期。以原始碼與本次 verify 輸出為準（詳見 §7）。
11. **版本號每次改動都遞增。** `package.json` 的 `version` 是唯一來源，格式 `V主.次.修`：主版 Major＝玩法或資料格式不相容的改版，次版 Minor＝新增功能，修訂 Patch＝修錯或規則微調。改完必須同步 HTML `<head>` 的 `ver:`、開始畫面 `#appVersion`、`<meta name="application-version">`、`dist/version.json` 的 `appVersion`、README/AGENTS 的版本行，再 build+verify+commit+push。目前版本見 `package.json`（本輪為 **v1.0.4**）。

---

## 2. 收到任務時的決策路線

```
使用者要求
 ├─ 改玩法 / 題目 / 對話 / UI / 樣式 ─→ 改 _src/ → npm run build → npm run verify → npm run ship "msg"
 ├─ 改自動化 / CI / 部署 ────────────→ 改 scripts/ 或 .github/workflows/deploy.yml → 同上（並確認 CI 紅線未被破壞）
 ├─ 改文件 ──────────────────────────→ 改 README.md / AGENTS.md / docs/ → 仍要 commit + push（§1.3）
 ├─ 查 bug ──────────────────────────→ 先讀 dev/artifacts/logs/ 或 dev/artifacts/QC/*.json 的量測 → 用 scripts/tests/qa-drive.mjs 重現 → 修 _src/ → build+verify
 └─ 視覺 / 模型 ─────────────────────→ preview.html / swords.html / scripts/portrait.mjs → 不碰 dist/ 與 dev/artifacts/QA/ 截圖庫
```

---

## 3. 檔案所有權地圖（改什麼、去哪裡）

| 需求 | 檔案 | 備註 |
|---|---|---|
| 題目、化合物、選項、陷阱、術語、節點、武器/角色/造型/王 | `_src/data.js` | 目前 67 COMPOUNDS（23 離子/27 共價/17 金屬）、15 DOTCROSS、14 GLOSSARY、89 NODES、7 WAYPOINTS、6 BOSSES |
| 世界地形、區域、NPC 模型、玩家模型、相機、戰鬥引擎、小地圖 | `_src/world.js` | `window.WORLD` API；7,231 行，改前先找anchor（見 §4） |
| 遊戲狀態、商店、抽卡、每日題、對話/點叉/複習、存檔、HUD、音效 | `_src/game.js` | 10,799 行；`window.__bq` QA hooks |
| 故事文本 | `_src/story.js` | 10 章 |
| 樣式 / 排版 / 手機斷點 | `_src/styles.css` | 280 KB，**append-only 修補**，有大量重複 selector，不要隨意重排 |
| HTML 骨架 / modal / z-index | `_src/template.html` | 809 行；placeholder 見 §4.1 |
| 存檔讀寫與遷移 | `_src/local.js` | `bq_guest_v1` + legacy `bq_local_save_v1` |
| 動作 / 模型變體 / 敵人 Style B / 粒子劍 | `_src/motion.js`、`models-*.js`、`swords-preview.js` | `--style=a|b` 切換敵人美術 |
| 第三方庫 | `_vendor/three.min.js`、`anime.min.js` | 必須入版控，`build.py` 會內嵌 |
| 建置 | `build.py` | 75 行，純 stdlib |
| 守門 / 自動化 | `scripts/tests/verify.mjs`、`scripts/watch.mjs`、`ship.mjs`、`upload.mjs`、`status.mjs`、`lib.mjs` | `package.json` 的 npm scripts 是入口 |
| 正式 regression 探針 | `scripts/tests/probe-*.mjs`（82 個）、`qa-drive.mjs`、`screenshot.mjs`、`en-audit.js` / `zh-audit.js` | 一次性舊版已移到 `dev/scratch/scripts/`，別拿來當正式測試 |
| 部署 | `.github/workflows/deploy.yml`、`docs/AutoDeploy.md` | 後者部分數字過期 |


### 3.1 2026-12-18 整理後的檔案地圖

```
核心邏輯（唯一可手動編輯的原始碼；build.py 依固定檔名組裝）
_src/   13 檔：template.html / styles.css / data.js / world.js / game.js / story.js /
              local.js / motion.js / ambient.js / models-preview.js /
              models-variants.js / models-enemy-b.js / swords-preview.js
_vendor/ 2 檔：three.min.js / anime.min.js（必須入版控）

建置與維運工具
build.py / package.json / .github/workflows/deploy.yml
scripts/        10 檔：connect-github.mjs、lib.mjs、make-report-docx.py、notify.mjs、
                     portrait.mjs、pre-start.mjs、ship.mjs、status.mjs、upload.mjs、watch.mjs
scripts/tests/  97 檔：verify.mjs、82 個 probe-*.mjs、qa-drive/qa-shot/qa-clip.mjs、
                     screenshot.mjs、reload-drive.mjs、shot-*.mjs、compare-live.cjs、
                     en-audit.js、zh-audit.js、audit-font.py、font-scale.py

文件 / 素材（tracked）
README.md / AGENTS.md / README-Codex.md / AI_RULES.md / .clinerules / .cursorrules /
.github/copilot-instructions.md / docs/（8 檔）/ maps/（2 檔）/ preview.html /
swords.html / 1st Term F4E Interdisciplinary Project Guidelines.docx

不進版控的產物與臨時檔
index.html / site/index.html / dist/（輸出或上傳包）
dev/artifacts/     QA/ QC/ logs/ screenshots/ shots/ pdfcheck/ guidelines_imgs/ root-png/
dev/godot/         移植原型與可執行檔
dev/scratch/       一次性舊探針與零散 `_*.py`／`_shots.ps1`／`_smoke-pre.js` 草稿（scripts/）、chrome profile（chrome/）、tmp/
dev/patches/       _patch*.py 與 _enemy_patch*.py 補丁
dev/debug/         除錯頁（pages/）與舊 pygame 測試（tests/）
dev/content-drafts/ 雙語草稿、渲染稿、靜態 diagrams
dev/backup/        舊快照與 stash 備份
```

---

## 4. 程式碼守則（違反通常會讓 verify 失敗或遊戲壞掉）

### 4.1 建置佔位符

`build.py` 的 regex 是：

```
/\*__(CSS|THREE|DATA|STORY|LOCAL|MODELS|VARIANTS|STYLEB|AMBIENT|ANIME|WORLD|MOTION|GAME)__\*/
```

共 13 個 key。新增 `_src` 檔案時要同步改 `build.py` 的 key 表、regex 與 stamp 計算。**沒有 `CLOUD`**（舊 README 錯）。

- `build.py` 會拒絕任何包含 `</script` 的 part；也不要在 JS 裡寫會被內嵌時提前閉合的字串。
- stamp = sha256(CSS+DATA+WORLD+MOTION+GAME+STYLEB) 前 12 碼，寫進 `<head>`；`npm run status` 會比對本機與線上。
- `BQ_OUT=<dir>` 可把 `index.html` / `site/index.html` 改寫到暫存目錄，適用於並行 agent 同時工作。

### 4.2 CSS / DOM

- `styles.css` 是 append-only 修補歷史（block 到約 69），有大量權重相同、後蓋前的 selector。**新增規則放最後並用足夠特異性**，不要重排舊規則。
- `verify.mjs` 會從原始碼字面值讀 `.modal{z-index:N}` / `#chapterCard{z-index:N}`；**不要用 `var()` 取代字面 z-index**，否則守門失敗。z-index 階梯：scene 0 / hud 5 / raised 12 / banner 30 / veil 33 / announce 35–36 / screen 40 / modal 50 / drawer 55 / float 60 / cine 80 / gacha 120 / perfect 140。
- 字級有下限（`--fs-xs 17px … --fs-xl 33px`），verify 用 `sizeAtLeast()` 讀實際 px 比較；不要為了塞版面調低字級。
- 第四個選項不能被擠成窄柱（歷史 bug：`.opt.kbdFocus::before{display:inline-block}` 在三欄 grid 裡插入第四個 in-flow item，讓 `.optText` 變成 20px 寬、406px 高的文字條）—focus 裝飾要用 `position:absolute`。

### 4.3 3D / 輸入

- 玩家模型面向 local **+z**；世界前進方向 `(sin rotY, cos rotY)`；攻擊命中判定依賴這個符號，**不要翻**。
- 角色高度 3.26（含 ahoge），torso pivot `y=1.70` 被動畫硬編碼；改模型時超過 3.24–3.28 或移動 pivot 會破壞動作。
- `applyAttackPose()` 在 `movePlayer()` **之後**執行並覆蓋四肢；調整攻擊動作要看這個順序。
- 觸控偵測只用 `matchMedia('(pointer:coarse) and (not (pointer:fine))')`（`_src/world.js:3387`）；不要用 `maxTouchPoints` / `ontouchstart` / UA。預覽用 `?touch=1`。
- Headless Chrome 拿不到 Pointer Lock；QA 要偽造 `document.pointerLockElement`。左鍵攻擊只在 `pointerLockElement === canvas` 時觸發，這是避免選單誤擊的設計。
- `teleportTo(x,z)` 實際落點約 `z+5.8`（探針歷史）；碰撞分離要 3 回迭代 + degenerate centre 逃脫向量，否則 `NaN` 會把玩家永久卡住；相機避障半徑閾值要低於最小遮蔽碰撞體（1.2 → 0.45）；boss 擊退上限 0.55 m，否則後續揮擊會落空。敵人移動必須走 `moveMob()`；`BOSS_ARENAS` 要放進 `reserve()`。

### 4.4 存檔與資料

- `bq_guest_v1`（`_src/local.js:19`）= 主存檔；`bq_local_save_v1`（`:20`）= legacy；`bq_combat_v1`（`_src/game.js:290`）= 戰鬥經濟；`bq_tut_v3`（`:868`）= **目前**教學旗標；`bq_mute`（`:112`）。`bq_tut_v1`/`bq_tut_v2` 只存在於舊文件，別再引用。
- `snapshotProgress()`（`:1756`）/`applyProgress()`（`:1813`）是存檔格式邊界；加欄位要同時向後相容。
- 問答資料的 `{en, zh}` 都要填，即使 render 只讀 `.en`；verify 會檢查雙語非空與中文錯字。
- 第 4 步 pairs 問題只對 `c.pairs && c.bond===2 && !GIANT[c.id]` 觸發（避免對離子/巨大共價結構問錯問題）。
- 數量口徑：67 化合物 / 15 點叉 / 14 術語 / 15 迷思 / 89 節點 / 7 waypoints / 6 王；靜態 `bond-quest-all-diagrams.html` 說 317 question steps，那是步驟數不是化合物數。

---

## 5. 標準作業流程

```bash
# 0. 看現況（一次性暫存已集中在 dev/，git status 應為乾淨）
git status --short | head -40
git log -3 --oneline

# 1. 編輯 _src/ …（只改原始碼）

# 2. 建置 + 守門
npm run build          # 必須 0 失敗；以實際輸出為準，不要背誦 120/120
# verify 會 spawn 瀏覽器探針，可能幾分鐘無輸出，別急著中斷

# 3. 上線（§1.3：每次修改都要）
npm run ship "簡短說明改了什麼"
# = build + verify + git commit + push；CI 會重新 build/verify 並部署 Pages

# 4. 確認
npm run status         # Pages / CI / 線上戳記 vs 本機
```

CI 細節：push `main` → `build` job（Python 3.12 + Node 20，`python build.py`，`node scripts/tests/verify.mjs`，`touch site/.nojekyll`，`upload-pages-artifact@v3` 上傳 `site`）→ `deploy` job（`deploy-pages@v4`，`needs: build`）。`paths-ignore: docs/**、**/*.md、dev/artifacts/logs/**`，所以純文件 commit 不會觸發部署，但仍要 push。失敗時若設了 `DEPLOY_WEBHOOK` 會通知。

**失敗處理**：verify 失敗 → 修原始碼 → 重跑；不要用 `git push -f`，不要手動改 `site/index.html`。`dev/artifacts/logs/last-good.html` 是已知良好版本，watch 模式會自動還原。push 被拒（non-fast-forward）先 `git pull --rebase`。`npm run ship` 可能在成功 push **之後**才印 sandbox warning，用 `git rev-list --count @{u}..HEAD` 應為 0 來確認，不要因為 warning 就重 push。

---

## 6. 測試與 QA 指引

- `npm run verify`：靜態 + 模擬 DOM 守門（目前約 133 個 top-level `test(...)`）。會 `spawnSync` 瀏覽器探針（部分 timeout 300 s）。**以當次輸出為準**，歷史數字 111/116/120/126/128 都出現過。
- 瀏覽器重現：`node scripts/tests/qa-drive.mjs <probe.js> [width] [height] [--hash=id] [--shot=out.png]`；封裝 `node scripts/probe.mjs <probe.mjs> [w] [h]`。正式探針在 `scripts/tests/probe-*.mjs`；一次性實驗已集中在 `dev/scratch/scripts/`，不是 regression 套件。
- Headless 渲染約 1 FPS，超時探針會誤報；布局量測以 `dev/artifacts/QC/*.json` 的 box/overlap 資料為準。
- 觸控按目標 ≥44px；手機 HUD 不能與按鈕重疊；對話框四選項要在同一屏（歷史 failed check：1366×768 時 11px hidden）。
- Python 測試 `dev/debug/tests/test_telemetry.py` 測的是舊 pygame 遊戲，**不在** `npm run build` 內，不要把它當目前遊戲的單元測試。
- Godot 移植是並行原型（`dev/godot/godot/README-Godot-Migration.md`，P0 未完成）；web export 在 headless 測試出現 `Corrupted header in binary project.binary (not ECFG)` / `error code 16`，**不要宣稱已可玩**，也不要把 Godot 檔案當交付物改。

---

## 7. 過期文件對照（讀到時自動打折）

| 寫法 | 正確現況 |
|---|---|
| verify 120/120、9/9 | 約 133 tests；最近 baseline 128/128；以執行輸出為準 |
| `build.py` regex `(CSS|THREE|DATA|CLOUD|WORLD|GAME)` | 13 key，無 CLOUD |
| `bq_tut_v1` / `bq_tut_v2` | `_src/game.js:868` 為 `bq_tut_v3`（5 步） |
| 66 化合物、22/27/17 | 67 化合物、23/27/17（原始碼） |
| 「手機未支援」 | 有 touch UI；`?touch=1` 可預覽；QC 有 390×844 量測 |
| 雲端帳號 / Supabase / RLS | 已移除，純 localStorage |
| 9 個化合物不可達、3 隻王 | 後續已改為全部可達、6 隻王 |
| 舊 OneDrive 路徑 `C:\Users\user\OneDrive\Desktop\bond-quest` | 目前 `C:\Users\user\Desktop\bond-quest` |

---

## 8. 工作區整潔規則

- 2026-12-18 已將上述一次性項目全部移入 `dev/`（artifacts/godot/scratch/patches/debug/content-drafts/backup），`.gitignore` 以 `/dev/` 排除；`git status` 現在沒有未追蹤項目。`.gitignore` 仍標明 "QA / dev artefacts (never ship to git)" / "Debug 探針：一次性診斷腳本，不是產品碼"。
- **不要 `git add .`**。只 `git add` 你實際修改的檔案，否則會把數百 MB 的暫存與截圖送進 commit。
- 若要清理，先得到明確指示；清理前先把有價值的結論（價數表、bug 回填、驗證歷史）搬進 `docs/` 或本文。
- `dist/` 由 `npm run upload` 重新產生，`_live.html` 舊快照已移到 `dev/backup/_live.html`；兩者都不是原始碼，不要把 `_live.html` 拿來比對最新版。
