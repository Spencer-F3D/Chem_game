# 鍵界 Bond Quest — 專案總覽（完整版）

> 本文件是 2026-12-17 對整個工作區（`C:\Users\user\Desktop\bond-quest`）逐檔盤點後重寫的權威導覽。
> 原有 [`README-Codex.md`](README-Codex.md) 保留為「工程師快速上手」舊版；本文補足學術背景、內容真相、檔案地圖、建置/部署、QA 與已知的過期文件。
> AI 代理請先讀 [`AGENTS.md`](AGENTS.md)，那裡是操作規則；本文是「這是什麼、東西在哪裡」。

---

## 0. 一頁速覽

| 項目 | 內容 |
|---|---|
| 專案名 | 鍵界 Bond Quest（`package.json`: `bond-quest` **v1.0.1**, private, ESM, Node ≥18） |
| 版本號 | **v1.0.1**（`V主.次.修`；每次改動都遞增，規則見 §11） |
| 類型 | 單檔、離線、靜態網頁 3D 化學學習遊戲（Three.js + WebGL，Genshin 式動作/獎勵循環） |
| 學科 | 化學鍵：離子鍵 / 共價鍵 / 金屬鍵、點與叉（dot-and-cross）圖、迷思概念 |
| 語言 | 玩家可見文字**全英文**（`data.js` 的 `{en, zh}` 只是資料，render 層只讀 `.en`） |
| 正式上線網址 | **https://Spencer-F3D.github.io/Chem_game/**（唯一對外網址） |
| Repo | https://github.com/Spencer-F3D/Chem_game ，分支 `main` |
| 建置產物 | `index.html`（根）與 `site/index.html`，由 `build.py` 從 `_src/` 組裝；**不進 git** |
| 唯一可編輯原始碼 | `_src/`（13 檔），加上 `_vendor/`（第三方庫，需入版控） |
| 守門檢查 | `node scripts/verify.mjs`（靜態 + 模擬 DOM；目前原始碼內約 133 個 `test(...)`，以實際執行輸出為準） |
| 存檔 | 只用 `localStorage`，沒有帳號/雲端/網路：`bq_guest_v1`、`bq_combat_v1`、`bq_tut_v3`、`bq_mute` 等 |
| 目前 git 狀態 | 本輪已重設為 `Spencer-F3D/Chem_game` 的**全新初始提交**（舊提交已刪除；見 §9）；根目錄另有大量未追蹤暫存檔（不入 git） |

**一句話定位**：這是一個香港 F.4E 跨學科專案的「化學鍵複習工具」——不是寫程式比賽作品；化學正確性與教學迴圈優先於戰鬥與美術。

---

## 1. 學術背景與評分依據

權威來源：`1st Term F4E Interdisciplinary Project Guidelines.docx`（94 段、4 個評分量表；純文字摘錄 `guidelines-extract.txt`，但該檔被 `.gitignore` 排除）。

- 分組：**2 人一組**，研究化學鍵，產出**一個網頁遊戲 + 一張海報**。
- 明確聲明：*"The project is not a coding contest."* 目的在於透過「設計一個用來教别人的東西」鞏固化學鍵知識，同時訓練溝通、協作、創意，並留下給其他班級使用的複習工具。
- 交付與佔分：
  - 化學鍵網頁遊戲 **60%**
  - 海報 **20%**
  - 英文口頭簡報 **10%**
  - 同儕互評 **10%**
  - 網頁遊戲 + 海報截止：**2026-12-18（五）**；簡報在 2026 年 12 月。
- 指定的 NaCl 第一步問答鏈（遊戲已照做）：元素是金屬+非金屬？→ 電子轉移/共用/離域？→ 鍵類型？→ 若共價則填「幾對孤對電子、幾對鍵結電子」→ 加畫 NaCl 晶體小圖。第二步用 AI 生海報。
- 遊戲評分五項各 20%：R1 正確性（含不熟悉化合物）；R2 點叉圖與電子數帳（只畫最外層、點叉一致、離子括號與電荷、孤對/鍵對數量、清楚）；R3 **至少 3 個「點名」迷思概念**作干擾項並解釋「錯在哪」；R4 覆蓋均衡、由簡入繁、不熟悉化學式、巨大 vs 簡單結構、術語表、與課堂筆記一致；R5 清楚目標、提示、解釋性回饋、最後複習總結、**6–10 分鐘遊戲時數**、試玩證據。
- 海報評分：一個**完整示範**（公式→元素→電子行為→鍵類型→點叉圖與計數→鍵/孤對，每步有理由）、遊戲連結 + **至少 2 個迷思診療**（含截圖/QR）、科學傳播、視覺與 QR 可讀性。
- 簡報評分：內容 30%、組織與時間 25%、表達 30%、投影片 15%。
- 指南自身矛盾：英文目標 (m) 寫「3 分鐘」簡報，但簡報量表 R2 寫「fits well within 1 minute」。指南範例有錯字 `KaI`、`Ka2S`、`NaF2/NaBr2/NaI2`；專案需求文件主張改成 `KI`、`K2S`、`MgF2`，但上線題庫實際沒有 `MgF2`（有 `MgO`/`MgCl2` 等）。

完整的 77 項功能規格（P0 37 / P1 29 / P2 11，12 個子系統 FR-EX/PT/CB/QS/DC/PG/IV/MP/UI/CT/DT/SE）在 [`docs/BondRealm_Game_Requirements.md`](docs/BondRealm_Game_Requirements.md)。其中的紅線：化學正確性優先於好玩、6–10 分鐘、單一離線檔 ≤1.5 MB、每個錯答都要解釋、必要時砍戰鬥而不能砍教學迴圈；並把「戰鬥」詞彙改為「結構分析 / 晶格穩定性」。

---

## 2. 遊戲內容與機制

### 2.1 世界與故事

- 4 個區域：Ionic Plains、Covalent Forest、Metallic Mountains、Crystal Cavern。開場小鎮 `TOWN = {left:-29, right:29, front:-3, back:-46, elevation:0.6}`（`_src/world.js:65`）；世界座標範圍 ±200，行走上限 190（`_src/world.js:256`）。
- 主線 10 章（`_src/story.js`，205 行）：`prologue → salt → gas → forge → water → acid → air → methane → unraveller → crystal`，標題 "THE BOND AWAKENS"；反派 "The Unraveller"；9 個 bond fragment。
- 9 個主線 node（n1 Ion Sage/NaCl → n2 Salt Chest/dc-nacl → n3 Gas Spirit/H₂ → n4 Forge Keeper/Fe → n5 Water Nymph/H₂O → n6 Acid Chest/dc-hcl → n7 Air Wanderer/CO₂ → n8 Methane Chest/dc-ch4 → n9 Crystal Scholar/BF₃ vs diamond）；`data.js` 另有支線 NPC/寶箱/水晶節點與 7 個 waypoint。
- 6 隻世界王：Rift Tyrant、Ionic Golem、Covalent Hydra、Lattice Warden、Delocalised Chimera、Molecular Colossus；`BOSS_ARENAS` 定義於 `_src/world.js:40`。文件的王名與座標有版本差異（見 §7）。

### 2.2 學習迴圈

1. 對話問答：`comp`（元素組成）、`eb`（電子行為）、`bond`（鍵類型）、`pairs`（孤對/鍵對）、`structure`（結構）；答錯會點名錯在哪。
2. 15 個可互動點叉寶箱：`dc-nacl, dc-mgo, dc-h2, dc-cl2, dc-hcl, dc-h2o, dc-nh3, dc-ch4, dc-na2o, dc-cacl2, dc-mg3n2, dc-n2, dc-co2, dc-c2h4, dc-so2`（`data.js:412` 的 `DOTCROSS`）。第 4 步（pairs）只對 `c.pairs && c.bond===2 && !GIANT[c.id]` 觸發。
3. 熟練度索引 `INDEX_RULES`（`data.js:986`）用 5 個 bit 記錄 comp/ebeh/bond/pairs/structure；`masteredAll:false`。
4. 錯題本 / 複習佇列 `REVIEW_RULES`（`data.js:1029`）；每日 3 題（離子/共價/金屬各一，tier ≤2，日期種子，2× 獎勵，`game.js:9346`）。
5. 迷思診療：15 則「錯誤想法 / 為什麼不成立」；指南要求至少 3 則且要點名。
6. 術語表：`data.js:558` 的 `GLOSSARY` 實際 **14** 項（離子鍵、共價鍵、金屬鍵、離域電子、陽離子、陰離子、孤對、鍵對、八隅體、靜電吸引、巨大離子晶格、簡單分子、巨大共價結構、點叉圖）—靜態圖庫標題說 14，與原始碼一致。舊盤點曾誤算成 13。
7. Bond Trial：60 秒限時，三種鍵管線；3 位決鬥守護者 Ionic Warden / Covalent Wisp / Metallic Tide；規則在 `DUEL_RULES` / `DUEL_GUARDIANS`（`data.js:944/997`）。
8. 結尾有學習目標總結 modal（`summaryModal`），顯示正確率、用時、waypoint 與化合物索引進度。

### 2.3 動作 / 經濟系統

- 戰鬥：4 段連擊、蓄力重擊、技能、大招、閃避（CD 1.5 s）、相機震動、打擊停幀（`dt×0.08`）；`COMBAT_RULES`（`data.js:1037`）：`perfectMul:1.2`、`sloppyMul:0.6`、`healPct:0.05`、`defeatXp:12`、`defeatGold:8`、`phaseAt:[0.67,0.34]`；設計上沒有 finisherAt。
- 武器、角色（1–8 切換 / C 循環）、造型、商店四頁（gear/skins/characters/supplies）、抽卡（`GACHA_RULES`: pity 10、每次 2 題挑戰、權重 3★68 / 4★27 / 5★5）、隊伍（最多 5 人、2 隊各 4 人、AI 自動攻擊）。
- 音效：WebAudio 程序化合成（`_src/game.js:109-185`），沒有音訊檔；靜音鍵 `bq_mute`。
- 觸控：virtual stick + 動作/跳躍/攻擊/技能/大招/換人/閃避/商店按鈕；以 `pointer:coarse && !pointer:fine` 雙媒体查詢判定（`_src/world.js:3387`），`?touch=1` 可強制預覽。`maxTouchPoints` / `ontouchstart` 不可靠，不要用。

### 2.4 操作與主要 UI（以 `#helpModal` 與 `_src/template.html` 為準）

WASD/方向鍵移動；滑鼠視角（Pointer Lock）；左鍵攻擊（**只有 `document.pointerLockElement === canvas` 時才觸發**，避免選單誤擊）；J 保留為攻擊備援；F 蓄力；K 技能；R 大招；Shift 閃避；E 互動；B 商店；Q 換隊；G 「帶我去」；H 操作說明；M 靜音。

UI 結構：`#scene` canvas、`#hud`（z5）、`#scrim`（z33）、`#topbar`（只讀狀態 pills + lab/map/help/more）、`#bigHint`（5 步驟教學横幅 + 進度條 `#bhFill`）、`#questPanel`（280px，含 `#qpGoBtn`）、`#minimap`（360×360，玩家居中，`MM_VIEW=130`）、`#meterStack`（dodge/hp/ult/skill）、`#bossHud`、`#trialHud`、`#touchUI`、`#toastWrap`、`#chapterCard`、`#zoneCard`、`#startScreen`，以及 15+ modal（help/mis/map/dialog/dotcross/vocab/summary/guild/shop/char/gacha/daily/beacon/waypoint/review/index/record）。CSS z-index 階梯與斷點（1360/900/899/860/801/760/720/683/620/560）寫在 `_src/styles.css` 檔案註解中。

### 2.5 存檔格式（全部在 localStorage）

| Key | 位置 | 內容 |
|---|---|---|
| `bq_guest_v1` | `_src/local.js:19` | 目前主存檔（沿用舊 guest key），900 ms debounce；API `init(h)/save/saveNow/load/status/clear/KEY` |
| `bq_local_save_v1` | `_src/local.js:20` | legacy key，會被讀取並遷移 |
| `bq_combat_v1` | `_src/game.js:290` | 戰鬥/經濟狀態 snapshot（分數、gold、武器、角色、造型、kills、crystals、hp、squad、pity、gachaPulls、daily 等） |
| `bq_tut_v3` | `_src/game.js:868` | **目前**教學旗標（5 步：MOVE 走 8 m → APPROACH <7 m → PRESS E → ANSWER → COMPLETE，完成後解鎖戰鬥）。舊文件寫的 `bq_tut_v1`/`bq_tut_v2` 都已過期 |
| `bq_mute` | `_src/game.js:112` | 靜音 |
| `bq_coach_v2`, `bq_combat_enabled`, `f4e_waypoints_v1` | `_src/game.js` | 教練卡、戰鬥開關、waypoint 記錄 |

`snapshotProgress()`（`_src/game.js:1756`）組出 `{v:1, done, recruitClaims, correct, freePass, wp, beacon, coach, tut, review, index, combat}`；`applyProgress()`（`:1813`）回填預設值，並把舊存檔的 `tut:null` 推斷為已完成。失敗是非致命的（只提示「This browser would not store the save...」）。**沒有帳號、沒有雲端、沒有上傳**。

---

## 3. 內容數字真相（多份匯出彼此矛盾，別再引用單一數字）

| 項目 | 權威/原始碼 | 其他檔案的說法 | 結論 |
|---|---|---|---|
| 化合物 | `_src/data.js:48-383` 的 `COMPOUNDS` 有 **67** 筆（逐塊計數），`bond:` 分布 23/27/17；圖庫說「67 compounds / 317 question steps」 | 舊問答匯出 `bond-quest-all-questions-complete.txt`、`bond-quest-chemistry-all.txt` 與重建報告說 66 | **原始碼的 67 是現況**；66 集是較早快照，差一筆 SiO₂（67 集有，標 giantcov；NH₄Cl 兩集都有） |
| 66 vs 67 | 67 集：`extracted_questions.md`、`verify-full.txt`、`baseline-verify-now.txt`、`summary-en.txt` | 66 集：上述兩個 txt 與重建報告 | 舊文件引用 66 時要標註日期；新文件一律用 67 |
| 鍵類型分布 | 原始碼 67 筆＝**23 離子 / 27 共價 / 17 金屬** | 66 集 23/26/17；重建報告 22/27/17 | 以原始碼為準；報告的離子清單漏了 NH₄Cl，並少算 SiO₂ |
| 點叉圖 | `DOTCROSS` **15** 個（`data.js:412`） | 圖庫說 15，一致 | 一致 |
| 術語表 | `GLOSSARY` **14**（`data.js:558-604`） | 圖庫標題說 14；舊盤點曾說 13 | 原始碼與圖庫一致為 14 |
| 迷思概念 | 匯出 clinic **15** 則 | 重建報告 §3.4 說 6、§1.6 說 10；指南要求 ≥3 | 15 則滿足要求，但報告數字過期 |
| 節點 | `_src/data.js:610-727` 的 `NODES` 有 **89** 筆（9 主線） | 重建報告：89 = 66 NPC + 15 寶箱 + 6 水晶 + 1 公會 + 1 商店；問答匯出：89 = 9+60+12+6（合計 87） | 原始碼 89 無誤；兩份文字匯出的組成加總都對不上，是文件錯不是資料錯 |
| 驗證守門 | `scripts/verify.mjs` 目前約 **133** 個 top-level `test(...)` | README-Codex/AutoDeploy 說 120；重建報告說 9/9；log 有 111、116、126、128 | 以當次 `npm run verify` 實際輸出為準，不要寫死數字 |

代表性答案重點（問答匯出）：NaCl 的 Cl 有 4 對孤對、0 對鍵對＝8 e⁻，離子鍵、巨大晶格；H₂O 在 O 周圍 2 孤 + 2 鍵（鍵對只算一次）＝8；HCl 在 Cl 上有 3 對孤對，純 HCl 是分子氣體不導電，溶水後才導電；NH₄Cl 全由非金屬組成但仍是離子鍵（NH₄⁺ 內共價，NH₄⁺···Cl⁻ 晶格）；BF₃ 的 B 只有 3 對鍵對＝6 e⁻、沒有孤對（缺電子）；N₂ 是三鍵且每個 N 各 1 對孤對；CO₂ 是兩個雙鍵、電子定位不導電；C₆₀ 是分子固體不是巨大共價；鑽石/石墨才是巨大共價，石墨層內導電。15 則迷思包含「NaCl 因是小分子所以共價」、「相同原子間轉移電子」、「鍵必須兩種不同原子」、「雙鍵等於兩個單鍵」、「每個鍵算兩次」等。

完整問答/圖表靜態產物：`bond-quest-all-questions-complete.txt`、`bond-quest-chemistry-part01..06.txt`、`chem-prose*.md`、`chem-zh*.md`、`bond-quest-all-diagrams.html`（712 KB，含內嵌 SVG 點叉圖、選項 `li.ok`/`li.trap`）。

---

## 4. 檔案地圖

### 4.1 版控內（145 個 tracked files）

```
.clinerules / .cursorrules / AI_RULES.md         四份「AI 規則」中的三份（第四份在 .github/）
.gitattributes / .gitignore                     LF 規則、建置產物與 QA 暫存排除
.github/copilot-instructions.md                  第四份 AI 規則（與上面三份位元組相同）
.github/workflows/deploy.yml                     Build & Deploy（Pages CI）
_src/  (13)                                     唯一手動編輯的原始碼
  template.html  styles.css  data.js  world.js  game.js
  story.js  local.js  motion.js  ambient.js
  models-preview.js  models-variants.js  models-enemy-b.js  swords-preview.js
_vendor/  three.min.js (603 KB)  anime.min.js    必須入版控，build.py 會內嵌
build.py (75 行)                                 組裝器
package.json                                     npm scripts
preview.html / swords.html                       獨立模型/粒子預覽頁
docs/  (8)                                       需求、重建報告、AutoDeploy、Cloud-Auth（已退役）、除錯報告、遊戲規格、DOCX/PDF 報告
maps/  minimap_minecraft_1536.png (1536²)        小地圖原圖與重繪圖
       Upscale_and_redraw_this_minima_2026-11-20T16-01-31.png (1024²)
scripts/ (107)                                   verify/watch/ship/upload/status/connect + 82 個 probe-*.mjs + qa-*.mjs + shot-*.mjs
1st Term F4E Interdisciplinary Project Guidelines.docx   學術簡報（權威）
```

### 4.2 本機產生 / 不進版控

| 路径 | 內容 | 可否刪除 |
|---|---|---|
| `index.html` (2.18 MB) | `build.py` 最新產物，本機預覽用；stamp `build: 2026-12-16 15:47:31 / src: af182b40912a` | 可重建 |
| `site/index.html` | CI 上傳的 Pages 產物 | 可重建 |
| `dist/` (4 檔) | **過期**上傳包（stamp `2026-12-12 18:58:25 / src: 4b66a6ba30aa`；`version.json` 寫 `2d1b4773cc41` 又和自己不一致）。`build.py` 不會更新 `dist/`，要 `npm run upload` 才會 | 可重建 |
| `_live.html` (2.06 MB) | 2026-12-12 的舊線上快照（`src: 081e0555cb36`） | 可刪 |
| `logs/` (417 檔 / 154 MiB) | deploy.log、verify 快照、CDP 錯誤、探針 JSON、截圖、`last-good.html`（2.08 MB 已知良好版本） | 可刪，但除錯 histories 有参考价值 |
| `QA/` (3,939 檔 / 1.32 GiB) | 2,300 PNG + 1,161 個 `_hNNNN.py` 單次裁剪腳本 + 116 MJS + 報表；字體 1.25× 與 top-bar 重疊修復的前後對照 | 可刪 |
| `QC/` (628 檔 / 147 MiB) | 317 PNG + 250 JSON 的量測層：响应式 360×640～1920×1080、裁切/重疊稽核、化學公式稽核、新手 UI report | 可刪 |
| `screenshots/` (164 / 93 MiB)、`shots/`、`pdfcheck/`、`guidelines_imgs/` | 簡報用截圖、角色多角度、指南 PDF 頁與插圖 | 可刪 |
| `godot/` (415 檔 / 3.47 GiB) | Godot 移植原型（見 §6.3），含 3.3 GiB export templates | 可刪（非交付物） |
| `Godot_v4.7.2-stable_win64.exe/` + `.zip` | Godot 可執行檔與 86 MB 壓縮檔 | 可刪 |
| 6 個 `.chrome-probe*`、`.tmp-*`、`.runtime/`（空）、`__pycache__/` | 瀏覽器臨時 profile、一次性腳本、快取 | 可刪 |

### 4.3 根目錄的一次性暫存（全部 untracked；絕大多數被 `.gitignore` 排除）

| 家族 | 數量 | 用途 |
|---|---:|---|
| `_qa-*.js` | 332 | 早期瀏覽器 QA（Puppeteer/CDP 注入 `window.__bq`/`window.__world`） |
| `_dbg-*.js/.mjs` | 86 | 單次除錯驅動（含 19 個 `_dbg-boss*`） |
| `_patch*.py` | 71 | 一次性字串替換補丁（69 在根、2 在 scripts/）；改 `_src/game.js`/`data.js` 用
| `_probe*.js/.mjs/.cjs/.py` | 28 | 幾何/內容探針 |
| `.tmp-*` | 22 | 暫存備份、diff、 `.cjs` 小工具；**未被 gitignore**，所以會出現在 `git status` |
| `recheck*.py` | 37 | 化學內容/價數檢查（含 `recheck_formulas.py` 的價數表） |
| `rend*.txt` / `rendered-*.txt` | 18 | 瀏覽器渲染出的逐題對話文字 |
| `fb-*.txt` / `chem*.txt` | 12 | 回饋文案與雙語草稿 |
| `*.png`（根） | 31 | QA 截圖與角色三面圖（`/*.png` 已忽略） |
| `.tmp-*`、`_tmp_*`、`baseline-*.txt`、`verify_out.txt`、`_verify.log` | 22+ | 建置/驗證歷史快照 |

其中隱藏的關鍵知識（若清理前請先摘錄）：`recheck_formulas.py:5-89` 有權威價數表與 18 個離子化合物的電荷平衡；`_tmp_prompt_full.txt` 記錄 5 個 1280×667 桌面 bug（點叉 `dcStage` 只算 17px 而 SVG 187px、第 4 選項出界、雙捲軸、intro badges 被 Start 覆蓋、章節 I/II 不符）；`_tmp_claude_progress.log:490-509` 記錄修復驗證；`.tmp-diff-js.txt:12-47` 記錄 finisher 文案移除原因。`_new_player.js`（944 行）只是 `_src/world.js:2705` 的 `buildPlayer` 草稿副本，不是必需檔。

**可放心刪除**：上述暫存 + `QA/`、`QC/`、`screenshots/`、`godot/`、`dist/`、`site/`、`logs/`、`__pycache__/`。
**必須保留**：所有 tracked files，尤其 `scripts/verify.mjs` 與 82 個 `scripts/probe-*.mjs`（它們取代了根目錄的一次性 `_qa-*`/`_dbg-*`）。

---

## 5. 建置、驗證與部署

### 5.1 建置（`build.py`，75 行，純 stdlib）

1. 讀 `_src/template.html`，以 regex `r'/\*__(CSS|THREE|DATA|STORY|LOCAL|MODELS|VARIANTS|STYLEB|AMBIENT|ANIME|WORLD|MOTION|GAME)__\*/'` 替換 **13 個**佔位符。
2. 對應內容：`CSS=styles.css`、`THREE=_vendor/three.min.js`、`ANIME=_vendor/anime.min.js`，其餘 10 個 key 對應同名 `_src/*.js`。
3. 任何 part 含 `</script` 直接拒絕；`<head>` 注入 `build:` 時間與 `src:` 戳記（sha256 前 12 碼，取自 CSS+DATA+WORLD+MOTION+GAME+STYLEB）。
4. 同時寫 `index.html` 與 `site/index.html`；`BQ_OUT=<dir>` 可把兩份都改寫到暫存目錄（避免並行 agent 互踩）。
   > 舊文件說的正則 `(CSS|THREE|DATA|CLOUD|WORLD|GAME)` 含 `CLOUD` 已過期；雲端層已移除，目前沒有 `CLOUD` key。
5. **不會寫 `dist/`**；`npm run upload` 才會另外打包。

### 5.2 指令

```
npm run build          # python build.py && node scripts/verify.mjs
npm run verify         # 只跑 verify（會 spawn 瀏覽器探針，可能數分鐘）
npm run watch          # 監看 _src/，500 ms debounce，建置+驗證
npm run watch:push    # 同上，但成功後自動 commit + push
npm run ship "訊息"  # build + verify + commit + push（CI 負責 Pages）
npm run upload       # build + verify + dist/ 上傳包 + 版本戳
npm run connect -- <user>   # 初次設定 origin / main / 首次推送
npm run status       # 比對 Pages / CI / 線上戳記與本機版本
```

`verify.mjs` 會 `spawnSync` 多個瀏覽器探針（部分 timeout 300 s），所以 **可能跑很久且一開始沒有輸出**；不要誤以為當掉就中斷。失敗時 `watch` 模式會把 `logs/last-good.html` 還原到本機產物並中止推送。

### 5.3 CI / 部署

`.github/workflows/deploy.yml`：push 到 `main`（忽略 `docs/**`、`**/*.md`、`logs/**`）或手動觸發 → checkout@v4 → Python 3.12 → Node 20 → `python build.py` → `node scripts/verify.mjs` → `touch site/.nojekyll` → `upload-pages-artifact@v3`（上傳 `site`）→ `deploy-pages@v4`。權限 `contents:read / pages:write / id-token:write`；concurrency group `pages`，`cancel-in-progress: true`；失敗時若設了 `secrets.DEPLOY_WEBHOOK` 會 POST 通知。`deploy` job `needs: build`，所以建置失敗不可能上線，最壞只是線上停在上一版。

---

## 6. QA 與測試

- **主力守門**：`scripts/verify.mjs`（3,866 行 / 248 KB，約 133 個 top-level `test(...)`）：檢查產物體積 ≥600 KB、無殘留 `/*__...__*/` 佔位符、`<script>` 平衡、關鍵 UI node、三支以上 JS `node --check`、英文 UI gate、雙語資料非空、字級下限、CSS 括號/字串、教學 5 步、每化合物題目、決鬥算術、4 区域、recap/waypoint/summary 一致性、Escape 關閉與 focus restore、44px 觸控目標、手機 HUD 不重疊、點叉括号按鈕與電子數審計、迷思 ≥3 且 bilingual、C₆₀/NH₄Cl/離子定義 edge case、gacha pool、中文拼字與 typo 檢查等。
- **歷史驗證數字**：`verify-full.txt` 116/116（1943 KB）、`baseline-verify.txt` 111/111（1831 KB）、`baseline-verify-now.txt` 128/128（2113 KB）、`logs/deploy.log` 有 115/116 的失敗快照（對話框第四選項 11px 被切，觸發 `WARN 已還原本機產物到上一個良好版本 / 已中止：不會產生上傳包`）。`README-Codex.md` 的「120/120」已落後。
- **瀏覽器探針**：`scripts/qa-drive.mjs <probe.js> [w] [h]` 透過 CDP 在真實頁面注入 JS；`scripts/probe.mjs`、`qa-shot.mjs`、`qa-clip.mjs`、`screenshot.mjs`、`portrait.mjs`、`shot-*.mjs` 等；82 個 tracked `probe-*.mjs` 是正式 regression 探針，根目錄 `_qa-*`/`_dbg-*`/`_probe*` 是已被取代的一次性版本。
- **Python 單元測試**：`tests/test_telemetry.py`（175 行，`unittest`，需 `pygame`，import `main_game`）測的是**舊的 pygame/webcam 遊戲**的 dodge 歸屬與 baseline，與目前的 Three.js 遊戲無關，也不在 `npm run build` 內。
- **QC 量測**：`QC/*.json` + `QC/*.png` 成對，記錄各視口下 `ok`、box/overlap/clipped text；`QC/新手介面檢查報告.md`（19.5 KB）是新手介面檢查報告。
- **Godot 移植**：`godot/README-Godot-Migration.md`（2026-11-27）明確說是並行原型、不影響交付，P0 導出/checklist 尚未勾選。headless audit 通過（`nodes=20 bad_scripts=0`，zone/interact/modal 都 OK），但 `godot/debug/console.log` 記錄 web build 啟動失敗：`ERROR: Corrupted header in binary project.binary (not ECFG)` / `Couldn't load file 'res://project.binary', error code 16` / `Error: Couldn't load project data at path "/". Is the .pck file missing?`。**不要宣稱 Godot 版已可玩**。

---

## 7. 已知陷阱（改程式前必讀）

1. **只改原始碼，不改產物。** 唯一可手動編輯的原始碼目錄是 **`_src/`**（底線 + src），第三方庫在 `_vendor/`。永不直接改 `index.html`、`site/index.html`、`dist/`：`build.py` 會重新生成前兩者，`dist/` 要 `npm run upload`。
2. `build.py` 的 placeholder regex 是 13 個 key：`CSS|THREE|DATA|STORY|LOCAL|MODELS|VARIANTS|STYLEB|AMBIENT|ANIME|WORLD|MOTION|GAME`（不是舊文件的 `(CSS|THREE|DATA|CLOUD|WORLD|GAME)`；`CLOUD` 已隨雲端層移除）。新增 `_src` 檔要同步改 `build.py` 與 `verify.mjs`。
3. 雲端/帳號層已於 2026-12-12 移除；[`docs/Cloud-Auth.md`](docs/Cloud-Auth.md) 只是歷史紀錄。進度只在本機 browser。
4. 玩家模型朝向 local `+z`，世界前方 `(sin rotY, cos rotY)`；命中判定依賴這個符號，不要翻轉。角色高度 3.26（含 ahoge），torso pivot `y=1.70` 被動畫寫死。模型半徑規則：外掛件半徑 > 被覆蓋半徑 + 0.015；`CylinderGeometry` θ=0 是 `+z`（**不要**加 π/2）。見 [`docs/角色规格-v1.md`](docs/角色规格-v1.md) 的 v1.1 權威勘誤。
5. `styles.css` 是 append-only 修補（到 ~69 塊），有大量重複/覆蓋選擇子；`verify.mjs` 會讀 literal `.modal{z-index:N}` / `#chapterCard{z-index:N}`，改成 `var()` 會讓守門失敗。
6. Headless Chrome 拿不到 Pointer Lock；測試用假 `document.pointerLockElement` 觸發攻擊路徑。Headless render 約 1 FPS，超時探針會說謊。
7. `teleportTo(x, z)` 實際落點約 `z+5.8`（`_src/world.js:3980`）；碰撞分離需要 3 次迭代 + degenerate-center escape vector，否則 `NaN` 會把玩家永久卡住。
8. 字串 `</script` 不能出現在任何要內嵌的原始碼中（`build.py` 會拒絕）。
9. `npm run ship` 可能在推送成功後才印 sandbox warning；用 `git rev-list --count @{u}..HEAD` 驗證是否真的已推送（應為 0）。
10. 對外只有 GitHub Pages 一條連結；舊 WorkBuddy 固定連結已停用，不要再發佈或轉貼。

---

## 8. 過期文件與矛盾清單（讀文件時要注意）

| 檔案 | 過期/矛盾處 |
|---|---|
| `README-Codex.md` | 說 verify 120/120（實際已增至約 133 tests）；`build.py` placeholder regex 含已移除的 `CLOUD`；tutorial key 寫 `bq_tut_v1`（原始碼是 `bq_tut_v3`） |
| `docs/AutoDeploy.md` | 說「手機未支援」但實際有 touch UI 與 390×844 測試；checklist 說 120/120；仍提舊 OneDrive 路徑 |
| `docs/Chemistry-Gameplay-Rebuild-Report.md` | 說 9/9 verify（1501 KB）、22/27/17 鍵分布、6 或 10 個 traps、OneDrive 路徑、TUT_KEY `bq_tut_v2`、王名 Giant Colossus/Alloy Chimera；多處與現況不符 |
| `docs/Debug-Report-2026-11-29.md` | 說 9 個化合物不可達、`boss count 3 vs 6`；後續重建報告已改為全部可達、6 隻王 |
| `docs/Cloud-Auth.md` | 標明 2026-12-12 已停用，內文 API/RLS 只是歷史 |
| `bond-quest-all-questions-complete.txt` | 89 個 node 的組成加總只有 87；化合物 66 個，與 67 集並存 |
| 靜態 `bond-quest-all-diagrams.html` | 標題 67 compounds / 14 glossary，與 `data.js` 的 48 COMPOUNDS / 13 GLOSSARY 口徑不同 |
| `godot/README-Godot-Migration.md` | 2026-11-27 的 P0 尚未完成；web export 在 headless 測試無法載入 |

---

## 9. 目前工作區狀態（2026-12-17 盤點當下）

- 本輪（2026-12-17）依使用者指示**刪除舊 git 提交**：新 repo `Spencer-F3D/Chem_game` 只有一個全新的初始提交（見 `git log -1`）；舊 repo 只作備份，不再是 `origin`。
- 先前未提交的 `_src/game.js`、`_src/story.js`、`_src/styles.css`、`_src/template.html`、`scripts/verify.mjs` 修改，已連同本輪文件／版本更新一起 `npm run build` + commit。
- 未追蹤：約 850 個項目，包含 332 個 `_qa-*.js`、86 個 `_dbg-*`、71 個 `_patch*.py`、22 個 `.tmp-*`、37 個 `recheck*.py`、18 個 `rend*.txt`、31 個根 PNG、6 個 `.chrome-probe*` 與 `QA/`、`QC/`、`godot/`、`logs/` 等。`.gitignore` 已明確把它們稱為 "QA / dev artefacts (never ship to git)" 與 "Debug 探針：一次性診斷腳本，不是產品碼"；**不要 `git add .`**，只 add 實際修改的檔案。
- 遠端：`origin` = `https://github.com/Spencer-F3D/Chem_game.git`（Pages 官方通道）；`backup` = 舊 repo（只作備份，不發佈）；`workbuddy` = 舊本機資料夾。

---

## 10. 快速索引

- 想改玩法/題目/UI → 只看 [`_src/`](_src/)；改完 `npm run build`。
- 想查操作規則 → [`AGENTS.md`](AGENTS.md)、[`AI_RULES.md`](AI_RULES.md)、[`.github/copilot-instructions.md`](.github/copilot-instructions.md)（後三者內容相同）。
- 想查需求/評分 → [`1st Term F4E Interdisciplinary Project Guidelines.docx`](1st Term F4E Interdisciplinary Project Guidelines.docx)、[`docs/BondRealm_Game_Requirements.md`](docs/BondRealm_Game_Requirements.md)。
- 想查部署 → [`docs/AutoDeploy.md`](docs/AutoDeploy.md)（注意過期處）、[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)。
- 想查除錯歷史 → [`docs/Debug-Report-2026-11-29.md`](docs/Debug-Report-2026-11-29.md)、[`logs/deploy.log`](logs/deploy.log)。
- 想重跑 QA → `npm run verify`，再用 `node scripts/qa-drive.mjs <probe.js> [w] [h]`。

---

## 11. 版本號規則（V主.次.修）

現行版本：**v1.0.1**（2026-12-17 遷移至 `Spencer-F3D/Chem_game` 時建立）。

唯一來源是 [`package.json`](package.json) 的 `version`。格式 `V主.次.修`（語義化版本）：

- **主版 Major**：玩法或資料格式不相容的改版（例如存檔格式破壞性變更）→ `x+1.0.0`
- **次版 Minor**：新增功能（向後相容）→ `x.y+1.0`
- **修訂 Patch**：修錯或規則微調 → `x.y.z+1`

每一次改動（不論大小）都必須遞增版本號，並同步所有顯示位置後才 commit + push：

| 顯示位置 | 來源／機制 |
|---|---|
| `package.json` | `version` 欄位（改這裡） |
| HTML `<head>` | `build.py` 注入 `<!-- build: … | ver: 1.0.1 -->` |
| `<meta name="application-version">` | `_src/template.html` 的 `__BQ_VERSION__`，由 `build.py` 取代 |
| 開始畫面 | `#appVersion`（`v1.0.1`，玩家可見） |
| `dist/version.json` / `site/version.json` | `npm run upload` 寫入 `appVersion` |
| `npm run status` | 印出 `專案版本 v1.0.1` |
| 本文件與 [`AGENTS.md`](AGENTS.md) | §0／§1 的版本行 |
