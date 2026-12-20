# AGENTS.md — 鍵界 Bond Quest 代理操作守則（完整版）

> 本文是給 AI 代理（Claude / Copilot / Cursor / Codex / 任何本機 agent）的**操作手冊**。
> 背景知識、內容真相與人類導覽見 [`README.md`](README.md)。
> 四份既有規則檔 [`AI_RULES.md`](AI_RULES.md)、[`.clinerules`](.clinerules)、[`.cursorrules`](.cursorrules)、[`.github/copilot-instructions.md`](.github/copilot-instructions.md) 內容**完全相同**，本文把它們擴充成可執行的檢查清單。
> 本文刻意同時收錄背景、架構、指令、負面禁區與完成前驗證；不得因為「這是給 Agent 的」而省略任何真相。若某件事是否該寫入有争议，就寫進去。
> 衝突時以「現在使用者的明確指示」> 本文 > 原始碼 > README-Codex > 其他舊文件 的順序判斷。

---

## 1. 不可違反的紅線（每次任務開始先過一遍）

1. **只用 GitHub。** 所有版本控制、更新、部署只能走 GitHub（`origin` = `https://github.com/Spencer-F3D/Chem_game.git`，分支 `main`）。正式網址只有 `https://Spencer-F3D.github.io/Chem_game/`。
2. **禁用 WebBuddy。** 不得用 WebBuddy 上傳、部署、預覽，不得產生或轉貼 WebBuddy 連結。使用者若要求 WebBuddy，要拒絕並提醒這條規則。`workbuddy` remote 只是舊的本機備份，**不是**發佈通道。
3. **每次修改後立即部署。** 完成任何修改（程式、檔案、設定）後，必須立刻 `git add` → `git commit` → `git push`，不等使用者再要求。文件類修改也不例外（雖然 Pages workflow 對 `**/*.md` 有 `paths-ignore`，commit/push 仍需做）。
4. **只改原始碼，不改產物。** 可手動編輯的是 `_src/` 與必要的 `_vendor/`、`scripts/`、`docs/`、設定檔。**永不**直接改 `index.html`、`site/index.html`、`dist/`、`.last-good.html` — 它們是 `build.py` / `upload` 的產物。
5. **改完必建置 + 驗證。** `npm run build`（= `python build.py && node scripts/tests/verify.mjs`）必須通過才允許 commit。驗證失敗就停下來修，不要跳過、不要手動改產物去「補」。
6. **玩家可見文字只允許英文。** `data.js` 的 `{en, zh}` 是雙語資料，但 render 層只讀 `.en`；verify 有 "interface is fully English" 守門。中文只能出現在註解、文件、`.zh` 欄位。
7. **化學正確性優先。** 這不是寫程式比賽；任何玩法/美術取捨都不能破壞電子數、電荷平衡、離子/共價/金屬定義、巨大 vs 簡單結構。錯答必須解釋「為什麼錯」。
8. **沒有雲端/帳號。** 雲端層已於 2026-12-12 移除；`docs/Cloud-Auth.md` 只是歷史。不要把進度寫到伺服器、不要引入登入流程。
9. **不要清理使用者的暫存檔，除非明確要求。** 2026-12-18 已依明確指示清除整个 `dev/`；仍有價值的結論已寫入 `docs/Cleanup-Notes-2026-12-18.md`。日後若再有工作痕跡，同樣要先得到明確指示並先摘錄結論。
10. **不要信任過期文件。** `README-Codex.md` 的 verify 120/120、`build.py` 的 `CLOUD` placeholder、`bq_tut_v1`、重建報告的 66 化合物/9 verify/22-27-17 分布、Debug 報告的「9 個不可達」都已過期。以原始碼與本次 verify 輸出為準（詳見 §10）。
11. **版本號每次改動都遞增。** `package.json` 的 `version` 是唯一來源，格式 `V主.次.修`：主版 Major＝玩法或資料格式不相容的改版，次版 Minor＝新增功能，修訂 Patch＝修錯或規則微調。改完必須同步 HTML `<head>` 的 `ver:`、開始畫面 `#appVersion`、`<meta name="application-version">`、`dist/version.json` 的 `appVersion`、README/AGENTS 的版本行，再 build+verify+commit+push。目前版本見 `package.json`（本輪為 **v0.2.1**；2026-12-20 逐檔完整閱讀後重寫文件）。

---

## 2. 收到任務時的決策路線

```
使用者要求
 ├─ 改玩法 / 題目 / 對話 / UI / 樣式 ─→ 改 _src/ → npm run build → npm run verify → npm run ship "msg"
 ├─ 改自動化 / CI / 部署 ────────────→ 改 scripts/ 或 .github/workflows/deploy.yml → 同上（並確認 CI 紅線未被破壞）
 ├─ 改文件 ──────────────────────────→ 改 README.md / AGENTS.md / docs/ → 仍要 commit + push（§1.3）
 ├─ 查 bug ──────────────────────────→ 先看 docs/Cleanup-Notes-2026-12-18.md 的歷史量測 → 用 scripts/tests/qa-drive.mjs 重現 → 修 _src/ → build+verify
 └─ 視覺 / 模型 ─────────────────────→ preview.html / swords.html / scripts/portrait.mjs → 不碰 dist/ 與建置產物
```

---

## 3. 背景與內容真相（Agent 也必須知道，不得因受眾省略）

- 專案：香港 F.4E 跨學科專案「鍵界 Bond Quest」，2 人一組，產出網頁遊戲 + 海報；指南明確說 *"The project is not a coding contest."* 化學正確性與教學迴圈優先於戰鬥與美術。
- 佔分：網頁遊戲 60% / 海報 20% / 英文口頭簡報 10% / 同儕互評 10%；截止 2026-12-18。
- 遊戲評分五項各 20%：R1 正確性；R2 點叉圖與電子數帳；R3 至少 3 個點名迷思並解釋；R4 覆蓋均衡、巨大 vs 簡單、術語表；R5 目標/提示/解釋性回饋/總結/6–10 分鐘/試玩證據。
- 77 項功能規格（P0 37 / P1 29 / P2 11，12 子系統 FR-EX/PT/CB/QS/DC/PG/IV/MP/UI/CT/DT/SE）見 `docs/BondRealm_Game_Requirements.md`；紅線：化學正確性優先、6–10 分鐘、離線單檔 ≤1.5 MB、每個錯答都要解釋、必要時砍戰鬥不能砍教學。
- 世界：4 區（Ionic Plains / Covalent Forest / Metallic Mountains / Crystal Cavern）、10 章故事、9 主線 node、6 王、89 節點、7 waypoints。
- 內容口徑（以原始碼為準）：**67 化合物（23 離子 / 27 共價 / 17 金屬）、15 DOTCROSS、14 GLOSSARY、15 迷思、89 NODES、7 WAYPOINTS、6 BOSSES**。靜態圖庫說「317 question steps」，那是步驟數不是化合物數。66 化合物 / 22-27-17 / 9 verify / 3 王都是過期數字。
- 代表性化學真相：NaCl 巨大離子晶格、Cl 4 孤對 0 鍵對；NH₄Cl 全非金屬但仍離子；BF₃ 的 B 缺電子（3 鍵對、6 e⁻）；C₆₀ 是簡單分子不是巨大共價；鑽石/石墨才是巨大共價；H₂O 的 O 周圍 2 孤 + 2 鍵＝8 e⁻；HCl 溶水才導電；N₂ 三鍵；CO₂ 兩個雙鍵。
- 存檔：全部 localStorage，`bq_guest_v1` 主、`bq_local_save_v1` legacy、`bq_combat_v1`、`bq_tut_v3`、`bq_mute`；沒有雲端、沒有帳號。
- 最新版本：**v0.2.1**（見 `package.json`）。

---

## 4. 檔案所有權地圖（改什麼、去哪裡）

| 需求 | 檔案 | 備註 |
|---|---|---|
| 題目、化合物、選項、陷阱、術語、節點、武器/角色/造型/王 | `_src/data.js` | 1,049 行；67 COMPOUNDS（23/27/17）、15 DOTCROSS、14 GLOSSARY、89 NODES、7 WAYPOINTS、6 BOSSES |
| 世界地形、區域、NPC 模型、玩家模型、相機、戰鬥引擎、小地圖、草地/山坡 | `_src/world.js` | 7,435 行；`window.WORLD` API；改前先找 anchor（見 §6） |
| 遊戲狀態、商店、抽卡、每日題、對話/點叉/複習、存檔、HUD、音效 | `_src/game.js` | 10,799 行；`window.__bq` QA hooks |
| 故事文本 | `_src/story.js` | 205 行，10 章 |
| 樣式 / 排版 / 手機斷點 | `_src/styles.css` | 4,189 行 / 280 KB，**append-only 修補**，有大量重複 selector，不要隨意重排 |
| HTML 骨架 / modal / z-index | `_src/template.html` | 810 行；placeholder 見 §5.1 |
| 存檔讀寫與遷移 | `_src/local.js` | 119 行；`bq_guest_v1` + legacy `bq_local_save_v1` |
| 動作 / 模型變體 / 敵人 Style B / 粒子劍 | `_src/motion.js`、`_src/ambient.js`、`models-*.js`、`swords-preview.js` | `--style=a|b` 切換敵人美術 |
| 第三方庫 | `_vendor/three.min.js`（r128）、`_vendor/anime.min.js`（v3.2.1） | 必須入版控，`build.py` 會內嵌 |
| 建置 | `build.py` | 78 行，純 stdlib |
| 守門 / 自動化 | `scripts/tests/verify.mjs`、`scripts/watch.mjs`、`scripts/ship.mjs`、`scripts/upload.mjs`、`scripts/status.mjs`、`scripts/lib.mjs` | `package.json` 的 npm scripts 是入口 |
| 正式 regression 探針 | `scripts/tests/probe-*.mjs`（82 個）、`qa-drive.mjs`、`qa-shot.mjs`、`screenshot.mjs`、`en-audit.js` / `zh-audit.js` | 一次性舊版已清除，別拿來當正式測試 |
| 部署 | `.github/workflows/deploy.yml`、`docs/AutoDeploy.md` | 後者部分數字過期 |

### 4.1 2026-12-20 完整檔案盤點（159 個可見檔案；148 tracked）

```
核心邏輯（唯一可手動編輯的原始碼；build.py 依固定檔名組裝）
_src/   13 檔：template.html(810) / styles.css(4189) / data.js(1049) / world.js(7435) /
              game.js(10799) / story.js(205) / local.js(119) / motion.js(291) /
              ambient.js(146) / models-preview.js(347) / models-variants.js(508) /
              models-enemy-b.js(620) / swords-preview.js(104)
_vendor/ 2 檔：three.min.js(603,445 B) / anime.min.js(17,741 B)

建置與維運工具
build.py(78) / package.json(20) / .github/workflows/deploy.yml(83) / .gitignore(69) / .gitattributes(14)
scripts/ 10 檔：connect-github.mjs(97)、lib.mjs(161)、make-report-docx.py(222)、notify.mjs(34)、
               portrait.mjs(90)、pre-start.mjs(31)、ship.mjs(28)、status.mjs(73)、upload.mjs(84)、watch.mjs(124)
scripts/tests/ 97 檔：verify.mjs(3866)、82 個 probe-*.mjs、qa-drive/qa-shot/qa-clip.mjs、
                     screenshot.mjs、reload-drive.mjs、shot-*.mjs、compare-live.cjs、
                     en-audit.js、zh-audit.js、audit-font.py、font-scale.py

文件 / 規則 / 素材（tracked）
README.md / AGENTS.md / README-Codex.md / AI_RULES.md / .clinerules / .cursorrules /
.github/copilot-instructions.md / docs/（9 檔）/ maps/（2 檔）/ preview.html /
swords.html / 1st Term F4E Interdisciplinary Project Guidelines.docx

不進版控的產物
index.html / site/index.html / dist/（輸出或上傳包）/ .last-good.html（rollback 快照）
2026-12-18 已清除原本的 dev/（artifacts/godot/scratch/patches/debug/content-drafts/backup）。
```

- `index.html`、`.last-good.html`、`site/index.html` 三位元組相同（SHA256 `70a48da6…318a`，2,186,670 B）；`dist/index.html` 只差第 4 行 build 時間戳；`dist/version.json` 與 `site/version.json` 相同。
- `site/_probe-attack.html` 是 QA harness（`teleportTo` +5.8 與假攻击），不是產品頁面。
- 82 個正式 probe 名稱與常用指令見 `README.md` §6.3；本文 §7 也列出指令總表。

---

## 5. 程式碼守則（違反通常會讓 verify 失敗或遊戲壞掉）

### 5.1 建置佔位符

`build.py` 的 regex 是：

```
/\*__(CSS|THREE|DATA|STORY|LOCAL|MODELS|VARIANTS|STYLEB|AMBIENT|ANIME|WORLD|MOTION|GAME)__\*/
```

共 13 個 key。新增 `_src` 檔案時要同步改 `build.py` 的 key 表、regex 與 stamp 計算。**沒有 `CLOUD`**（舊 README-Codex 錯）。

- `build.py` 會拒絕任何包含 `</script` 的 part；也不要在 JS 裡寫會被內嵌時提前閉合的字串。
- stamp = sha256(CSS+DATA+WORLD+MOTION+GAME+STYLEB) 前 12 碼，寫進 `<head>`；`npm run status` 會比對本機與線上。
- `BQ_OUT=<dir>` 可把 `index.html` / `site/index.html` 改寫到暫存目錄，適用於並行 agent 同時工作。
- `<meta name="application-version">` 與 `#appVersion` 都用 `__BQ_VERSION__` 佔位符，由 `package.json` 注入；不要手動改成品 HTML。

### 5.2 CSS / DOM

- `styles.css` 是 append-only 修補歷史（block 到約 69），有大量權重相同、後蓋前的 selector。**新增規則放最後並用足夠特異性**，不要重排舊規則。
- `verify.mjs` 會從原始碼字面值讀 `.modal{z-index:N}` / `#chapterCard{z-index:N}`；**不要用 `var()` 取代字面 z-index**，否則守門失敗。z-index 階梯：scene 0 / hud 5 / raised 12 / banner 30 / veil 33 / announce 35–36 / screen 40 / modal 50 / drawer 55 / float 60 / cine 80 / gacha 120 / perfect 140。
- 字級有下限（`--fs-xs 17px … --fs-xl 33px`），verify 用 `sizeAtLeast()` 讀實際 px 比較；不要為了塞版面調低字級。
- 第四個選項不能被擠成窄柱（歷史 bug：`.opt.kbdFocus::before{display:inline-block}` 在三欄 grid 裡插入第四個 in-flow item，讓 `.optText` 變成 20px 寬、406px 高的文字條）—focus 裝飾要用 `position:absolute`。
- 觸控按目標 ≥44px；手機 HUD 不能與按鈕重疊；對話框四選項要在同一屏（歷史 failed check：1366×768 時 11px hidden）。

### 5.3 3D / 輸入

- 玩家模型面向 local **+z**；世界前進方向 `(sin rotY, cos rotY)`；攻擊命中判定依賴這個符號，**不要翻**。
- 角色高度 3.26（含 ahoge），torso pivot `y=1.70` 被動畫硬編碼；改模型時超過 3.24–3.28 或移動 pivot 會破壞動作。模型半徑規則：外掛件半徑 > 被覆蓋半徑 + 0.015；`CylinderGeometry` θ=0 是 `+z`（**不要**加 π/2）。見 `docs/角色规格-v1.md` 的 v1.1 權威勘誤。
- `applyAttackPose()` 在 `movePlayer()` **之後**執行並覆蓋四肢；調整攻擊動作要看這個順序。
- 觸控偵測只用 `matchMedia('(pointer:coarse) and (not (pointer:fine))')`（`_src/world.js:3387`）；不要用 `maxTouchPoints` / `ontouchstart` / UA。預覽用 `?touch=1`。
- Headless Chrome 拿不到 Pointer Lock；QA 要偽造 `document.pointerLockElement`。左鍵攻击只在 `pointerLockElement === canvas` 時觸發，這是避免選單誤擊的設計。
- `teleportTo(x,z)` 實際落點約 `z+5.8`（`_src/world.js:3980`）；碰撞分離要 3 回迭代 + degenerate centre 逃脫向量，否則 `NaN` 會把玩家永久卡住；相機避障半徑閾值要低於最小遮蔽碰撞體（1.2 → 0.45）；boss 擊退上限 0.55 m，否則後續揮擊會落空。敵人移動必須走 `moveMob()`；`BOSS_ARENAS` 要放進 `reserve()`。

### 5.4 存檔與資料

- `bq_guest_v1`（`_src/local.js:19`）= 主存檔，900 ms debounce；`bq_local_save_v1`（`:20`）= legacy；`bq_combat_v1`（`_src/game.js:290`）= 戰鬥經濟；`bq_tut_v3`（`:868`）= **目前**教學旗標；`bq_mute`（`:112`）。`bq_tut_v1`/`bq_tut_v2` 只存在於舊文件，別再引用。
- `snapshotProgress()`（`:1756`）/`applyProgress()`（`:1813`）是存檔格式邊界；加欄位要同時向後相容。
- 問答資料的 `{en, zh}` 都要填，即使 render 只讀 `.en`；verify 會檢查雙語非空與中文錯字。
- 第 4 步 pairs 問題只對 `c.pairs && c.bond===2 && !GIANT[c.id]` 觸發（避免對離子/巨大共價結構問錯問題）。
- 數量口徑：67 化合物 / 15 點叉 / 14 術語 / 15 迷思 / 89 節點 / 7 waypoints / 6 王；靜態 `bond-quest-all-diagrams.html` 說 317 question steps，那是步驟數不是化合物數。

---

## 6. 可用指令（Agent 操作手冊）

### 6.1 npm scripts（唯一入口）

```
npm run build          # python build.py && node scripts/tests/verify.mjs（必須 0 失敗）
npm run verify         # 只跑 verify（會 spawn 瀏覽器探針，可能數分鐘）
npm run watch          # 監看 _src/，500 ms debounce，建置+驗證
npm run watch:push    # 同上，但成功後自動 commit + push
npm run ship "訊息"  # build + verify + git commit + git push（CI 負責 Pages）
npm run upload        # 產生 dist/ 上傳包並寫 version.json appVersion
npm run connect -- <user>   # 初次設定 origin / main / 首次推送
npm run status        # 比對 Pages / CI / 線上戳記與本機版本
```

### 6.2 直接指令

```
python build.py                         # 只組裝 index.html / site/index.html
node scripts/tests/verify.mjs           # 只跑守門
git rev-list --count @{u}..HEAD          # 應為 0，確認真的已 push
python scripts/tests/audit-font.py
python scripts/tests/font-scale.py --preset stretch3 [--dry-run]
node scripts/tests/probe-chem-all.mjs [--zh]
node scripts/tests/qa-drive.mjs scripts/tests/probe-dc-geometry.mjs 1440 900
node scripts/tests/probe-en-only.mjs [w] [h]
node scripts/tests/qa-shot.mjs <url> <out.png> <w> <h> --jsfile=scripts/tests/probe-r2r3r5.mjs
node scripts/tests/probe-zh-parity.mjs [w] [h]
node scripts/tests/qa-clip.mjs <url> <dir> [ms]
node scripts/portrait.mjs <prefix> [port|mobile]
```

`verify.mjs` 會 `spawnSync` 瀏覽器探針（部分 timeout 300 s），可能幾分鐘無輸出；不要中斷。失敗時 `watch` 模式會把 `.last-good.html` 還原到本機產物並中止推送。

---

## 7. 標準作業流程

```bash
# 0. 看現況（git status 應為乾淨）
git status --short | head -40
git log -3 --oneline

# 1. 編輯 _src/ …（只改原始碼）

# 2. 版本號：改 package.json version，並同步 README.md / AGENTS.md 版本行

# 3. 建置 + 守門（必須 0 失敗；以實際輸出為準）
npm run build

# 4. 產生上傳包（更新 dist/version.json）
npm run upload

# 5. 上線
npm run ship "簡短說明改了什麼"

# 6. 確認
npm run status
git rev-list --count @{u}..HEAD   # 應為 0
```

CI 細節：push `main` → `build` job（Python 3.12 + Node 20，`python build.py`，`node scripts/tests/verify.mjs`，`touch site/.nojekyll`，`upload-pages-artifact@v3` 上傳 `site`）→ `deploy` job（`deploy-pages@v4`，`needs: build`）。`paths-ignore: docs/**、**/*.md`，所以純文件 commit 不會觸發部署，但仍要 push。失敗時若設了 `DEPLOY_WEBHOOK` 會通知。

**失敗處理**：verify 失敗 → 修原始碼 → 重跑；不要用 `git push -f`，不要手動改 `site/index.html`。`.last-good.html` 是已知良好版本，watch 模式會自動還原。push 被拒（non-fast-forward）先 `git pull --rebase`。`npm run ship` 可能在成功 push **之後**才印 sandbox warning，用 `git rev-list --count @{u}..HEAD` 應為 0 來確認，不要因為 warning 就重 push。

---

## 8. 負面禁區（不可做的事）

1. 不可改用 WebBuddy / 舊 `lukaslau0123-ux/bond-quest` 網址或 remote 發佈。
2. 不可直接手動編輯 `index.html`、`site/index.html`、`dist/`、`_live.html`、`.last-good.html`。
3. 不可跳過 `npm run build` / verify 就 commit；verify 失敗不可手動改產物去「補」。
4. 不可在玩家可見 UI 顯示中文；不可把 `.zh` 欄位刪掉（verify 會檢查雙語非空）。
5. 不可破壞化學正確性；不可簡化掉「錯在哪」的解釋。
6. 不可引入雲端、帳號、登入、伺服器進度；`docs/Cloud-Auth.md` 只是歷史。
7. 不可清理使用者暫存檔，除非明確要求；清理前先摘錄有價值結論到 `docs/`。
8. 不可 `git add .`；只 add 實際修改的檔案。
9. 不可相信過期文件數字（120/120、66 化合物、9 verify、3 王、`bq_tut_v1/v2`、`CLOUD`、9 個不可達）。
10. 不可把 `styles.css` 的 literal z-index 改成 `var()`；不可重排 append-only 舊規則。
11. 不可翻轉玩家朝向 `(sin rotY, cos rotY)` 或移動 torso pivot `y=1.70`。
12. 不可用 `maxTouchPoints` / `ontouchstart` / UA 做觸控偵測。
13. 不可在原始碼寫 `</script` 字串。
14. 不可宣告 Godot 移植已可玩（原型已清除、web export 失敗）。
15. 不可在未遞增版本號的情況下 commit 任何改動（見 §1.11）。
16. 不可只因為「受眾不同」而從本文或 README.md 省略核心真相；不確定就寫進去。

---

## 9. 完成前驗證步驟（每次任務結束前逐項勾選）

- [ ] 所有修改都只發生在 `_src/`、`scripts/`、`docs/`、設定檔或文件；產物未被手動編輯。
- [ ] `package.json` 版本已遞增，README.md / AGENTS.md 版本行已同步。
- [ ] `npm run build` 通過，輸出為 `0 失敗` / `133/133 通過`（以當次輸出為準）。
- [ ] `npm run verify` 通過；英文 UI gate、雙語非空、字級下限、z-index 字面值、觸控 44px 都沒壞。
- [ ] 若改了 3D/相機/碰撞：用 `scripts/tests/qa-drive.mjs` 重現相關 probe，確認 pointer-lock 假物件、teleport +5.8、boss 擊退上限未回退。
- [ ] 若改了化學內容：雙語 `{en,zh}` 都填，錯答解釋還在，67/15/14/15/89/7/6 口徑未變。
- [ ] 若改了文件：仍完成 commit + push（即使 Pages workflow 忽略 `**/*.md`）。
- [ ] `npm run upload` 已更新 `dist/version.json`（若涉及可上線改動）。
- [ ] `npm run ship "訊息"` 成功；`npm run status` 顯示 Pages / CI / 線上戳記跟上本機；`git rev-list --count @{u}..HEAD` = 0。
- [ ] 沒有 `git add .`；`git status` 沒有意外檔案。
- [ ] 回覆使用者時直接給結論，不插入工具呼叫過程；工作中適時給一句簡短進度說明。

---

## 10. QA 與測試指引

- `npm run verify`：靜態 + 模擬 DOM 守門（目前約 133 個 top-level `test(...)`）。會 `spawnSync` 瀏覽器探針（部分 timeout 300 s）。**以當次輸出為準**，歷史數字 111/116/120/126/128 都出現過。
- 瀏覽器重現：`node scripts/tests/qa-drive.mjs <probe.js> [width] [height] [--hash=id] [--shot=out.png]`；封裝 `node scripts/probe.mjs <probe.mjs> [w] [h]`。正式探針在 `scripts/tests/probe-*.mjs`；一次性實驗已清除。
- Headless 渲染約 1 FPS，超時探針會誤報；布局量測以本次探針輸出與 `docs/Cleanup-Notes-2026-12-18.md` 的歷史結論為準。
- 觸控按目標 ≥44px；手機 HUD 不能與按鈕重疊；對話框四選項要在同一屏（歷史 failed check：1366×768 時 11px hidden）。
- 舊 pygame 測試已清除；它**不在** `npm run build` 內，不要把它當目前遊戲的單元測試。
- Godot 移植原型已清除（P0 未完成、web export 無法啟動），**不要宣稱已可玩**；結論見 `docs/Cleanup-Notes-2026-12-18.md`。

---

## 11. 過期文件對照（讀到時自動打折）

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
| `scripts/tests/compare-live.cjs` 比較舊 repo | 現行 repo 是 `Spencer-F3D/Chem_game` |
| 重建報告 DOCX/PDF 的 9 題/6 迷思/12-12 驗收 | 全部為歷史快照 |

---

## 12. 工作區整潔規則

- 2026-12-18 已依明確指示清除整個 `dev/`；`.gitignore` 仍保留 `/dev/` 與 `/.last-good.html` 規則防呆。`git status` 沒有未追蹤項目。
- **不要 `git add .`**。只 `git add` 你實際修改的檔案，否則會把產物與暫存送進 commit。
- 若要清理，先得到明確指示；清理前先把有價值的結論（價數表、bug 回填、驗證歷史）搬進 `docs/` 或本文。
- `dist/` 由 `npm run upload` 重新產生；`_live.html` 舊快照已清除，兩者都不是原始碼。
- 2026-12-20 已完成 159 個檔案逐檔完整閱讀；結論已寫入本文與 `README.md`，不需要再保留中間探針輸出。

---

## 13. 版本號規則（V主.次.修）

現行版本：**v0.2.1**（2026-12-20 逐檔完整閱讀後重寫 README.md / AGENTS.md；v0.2.0 新增平原/森林草地地毯，森林草高為平原 2–3 倍隨機；v1.0.5 清除 `dev/`；v1.0.3 補齊 Python 草稿；v1.0.2 首次工作區整理；v1.0.1 遷移版本）。

唯一來源是 `package.json` 的 `version`。格式 `V主.次.修`：

- **主版 Major**：玩法或資料格式不相容的改版 → `x+1.0.0`
- **次版 Minor**：新增功能（向後相容）→ `x.y+1.0`
- **修訂 Patch**：修錯或規則微調 → `x.y.z+1`

每一次改動（不論大小）都必須遞增版本號，並同步：

| 顯示位置 | 來源／機制 |
|---|---|
| `package.json` | `version` 欄位（改這裡） |
| HTML `<head>` | `build.py` 注入 `<!-- build: … | ver: 0.2.1 -->` |
| `<meta name="application-version">` | `_src/template.html` 的 `__BQ_VERSION__`，由 `build.py` 取代 |
| 開始畫面 | `#appVersion`（`v0.2.1`，玩家可見） |
| `dist/version.json` / `site/version.json` | `npm run upload` 寫入 `appVersion` |
| `npm run status` | 印出 `專案版本 v0.2.1` |
| `README.md` / `AGENTS.md` | §0／§1 的版本行 |
