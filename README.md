# 鍵界 Bond Quest — 專案總覽（完整版）

> 本文件是 2026-12-20 對整個工作區（`C:\Users\user\Desktop\bond-quest`）逐檔完整閱讀後重寫的人類讀者導覽。
> 原有 [`README-Codex.md`](README-Codex.md) 保留為「工程師快速上手」舊版；本文補足學術背景、內容真相、檔案地圖、架構、建置/部署、QA 與已知的過期文件。
> AI 代理請先讀 [`AGENTS.md`](AGENTS.md)，那裡是操作規則；本文是「這是什麼、東西在哪裡、怎麼跑起來」。
> 兩份文件刻意互相交叉引用，並且對核心真相重複記載：受眾不同不應造成資訊遺漏；若某件事是否該寫入有争议，就寫進去。

---

## 0. 一頁速覽

| 項目 | 內容 |
|---|---|
| 專案名 | 鍵界 Bond Quest（`package.json`: `bond-quest` **v0.2.1**, private, ESM, Node ≥18） |
| 版本號 | **v0.2.1**（`V主.次.修`；每次改動都遞增，規則見 §13） |
| 類型 | 單檔、離線、靜態網頁 3D 化學學習遊戲（Three.js r128 + WebGL，Genshin 式動作/獎勵循環） |
| 學科 | 化學鍵：離子鍵 / 共價鍵 / 金屬鍵、點與叉（dot-and-cross）圖、迷思概念 |
| 語言 | 玩家可見文字**全英文**（`data.js` 的 `{en, zh}` 只是資料，render 層只讀 `.en`） |
| 正式上線網址 | **https://Spencer-F3D.github.io/Chem_game/**（唯一對外網址） |
| Repo | https://github.com/Spencer-F3D/Chem_game ，分支 `main` |
| 建置產物 | `index.html`（約 2.1 MB）與 `site/index.html`，由 `build.py` 從 `_src/` 組裝；**不進 git** |
| 唯一可編輯原始碼 | `_src/`（13 檔），加上 `_vendor/`（第三方庫，需入版控） |
| 守門檢查 | `node scripts/tests/verify.mjs`（靜態 + 模擬 DOM；目前原始碼內 about 133 個 `test(...)`，以實際執行輸出為準） |
| 存檔 | 只用 `localStorage`，沒有帳號/雲端/網路：`bq_guest_v1`、`bq_combat_v1`、`bq_tut_v3`、`bq_mute` 等 |
| 工作區檔案 | `git ls-files` = **148** 個 tracked；逐檔盤點共 **159** 個可見檔案（排除 `.git` sidecar），`git status` 乾淨 |
| 目前 git 狀態 | `Spencer-F3D/Chem_game` 的全新初始提交（舊提交已刪除；見 §11）；一次性工作痕跡已於 2026-12-18 清除（結論見 `docs/Cleanup-Notes-2026-12-18.md`） |

**一句話定位**：這是一個香港 F.4E 跨學科專案的「化學鍵複習工具」——不是寫程式比賽作品；化學正確性與教學迴圈優先於戰鬥與美術。

---

## 1. 快速開始（人為讀者）

```bash
# 1. 取得原始碼（GitHub 是唯一通道）
git clone https://github.com/Spencer-F3D/Chem_game.git
cd Chem_game

# 2. 建置（Python 3.12+ / Node ≥18）
npm run build          # python build.py && node scripts/tests/verify.mjs

# 3. 本機玩
# 直接以瀏覽器開啟 index.html；或起任何靜態伺服器後造訪 /
python -m http.server 8000

# 4. 只想跑守門 / 只重新建置
npm run verify
npm run build

# 5. 更新版本並上線（詳見 §13）
# 改 package.json version → 同步本文件與 AGENTS.md 版本行 → npm run upload → npm run ship "訊息"
npm run status         # 看 Pages / CI / 線上戳記是否跟上本機
```

- 正式網址只有 <https://Spencer-F3D.github.io/Chem_game/>；不要使用 WebBuddy 或舊 `lukaslau0123-ux/bond-quest` 連結。
- `index.html` / `site/index.html` / `dist/` 都是**產物**，不要手動編輯；改 `_src/` 後重新 `npm run build`。
- `npm run verify` 會 spawn 瀏覽器探針，可能幾分鐘沒有輸出；不要當掉就中斷。

---

## 2. 學術背景與評分依據

權威來源：`1st Term F4E Interdisciplinary Project Guidelines.docx`（1,276,902 B，134 行萃取 / 94 段 / 4 個評分量表；純文字摘錄 `guidelines-extract.txt` 被 `.gitignore` 排除）。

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

## 3. 遊戲內容與機制

### 3.1 世界與故事

- 4 個區域：Ionic Plains、Covalent Forest、Metallic Mountains、Crystal Cavern。開場小鎮 `TOWN = {left:-29, right:29, front:-3, back:-46, elevation:0.6}`（`_src/world.js:65`）；世界座標範圍 ±200，行走上限 190（`_src/world.js:256`）。
- 主線 10 章（`_src/story.js`，205 行）：`prologue → salt → gas → forge → water → acid → air → methane → unraveller → crystal`，標題 "THE BOND AWAKENS"；反派 "The Unraveller"；9 個 bond fragment。
- 9 個主線 node（n1 Ion Sage/NaCl → n2 Salt Chest/dc-nacl → n3 Gas Spirit/H₂ → n4 Forge Keeper/Fe → n5 Water Nymph/H₂O → n6 Acid Chest/dc-hcl → n7 Air Wanderer/CO₂ → n8 Methane Chest/dc-ch4 → n9 Crystal Scholar/BF₃ vs diamond）；`data.js` 另有支線 NPC/寶箱/水晶節點與 7 個 waypoint。
- 6 隻世界王：Rift Tyrant、Ionic Golem、Covalent Hydra、Lattice Warden、Delocalised Chimera、Molecular Colossus；`BOSS_ARENAS` 定義於 `_src/world.js:40`。文件的王名與座標有版本差異（見 §10）。

### 3.2 學習迴圈

1. 對話問答：`comp`（元素組成）、`eb`（電子行為）、`bond`（鍵類型）、`pairs`（孤對/鍵對）、`structure`（結構）；答錯會點名錯在哪。
2. 15 個可互動點叉寶箱：`dc-nacl, dc-mgo, dc-h2, dc-cl2, dc-hcl, dc-h2o, dc-nh3, dc-ch4, dc-na2o, dc-cacl2, dc-mg3n2, dc-n2, dc-co2, dc-c2h4, dc-so2`（`data.js:412` 的 `DOTCROSS`）。第 4 步（pairs）只對 `c.pairs && c.bond===2 && !GIANT[c.id]` 觸發。
3. 熟練度索引 `INDEX_RULES`（`data.js:986`）用 5 個 bit 記錄 comp/ebeh/bond/pairs/structure；`masteredAll:false`。
4. 錯題本 / 複習佇列 `REVIEW_RULES`（`data.js:1029`）；每日 3 題（離子/共價/金屬各一，tier ≤2，日期種子，2× 獎勵，`game.js:9346`）。
5. 迷思診療：15 則「錯誤想法 / 為什麼不成立」；指南要求至少 3 則且要點名。
6. 術語表：`data.js:558` 的 `GLOSSARY` 實際 **14** 項（離子鍵、共價鍵、金屬鍵、離域電子、陽離子、陰離子、孤對、鍵對、八隅體、靜電吸引、巨大離子晶格、簡單分子、巨大共價結構、點叉圖）—靜態圖庫標題說 14，與原始碼一致。舊盤點曾誤算成 13。
7. Bond Trial：60 秒限時，三種鍵管線；3 位決鬥守護者 Ionic Warden / Covalent Wisp / Metallic Tide；規則在 `DUEL_RULES` / `DUEL_GUARDIANS`（`data.js:944/997`）。
8. 結尾有學習目標總結 modal（`summaryModal`），顯示正確率、用時、waypoint 與化合物索引進度。

### 3.3 動作 / 經濟系統

- 戰鬥：4 段連擊、蓄力重擊、技能、大招、閃避（CD 1.5 s）、相機震動、打擊停幀（`dt×0.08`）；`COMBAT_RULES`（`data.js:1037`）：`perfectMul:1.2`、`sloppyMul:0.6`、`healPct:0.05`、`defeatXp:12`、`defeatGold:8`、`phaseAt:[0.67,0.34]`；設計上沒有 finisherAt。
- 武器、角色（1–8 切換 / C 循環）、造型、商店四頁（gear/skins/characters/supplies）、抽卡（`GACHA_RULES`: pity 10、每次 2 題挑戰、權重 3★68 / 4★27 / 5★5）、隊伍（最多 5 人、2 隊各 4 人、AI 自動攻擊）。
- `ULT_RULES`：`max:100`、`skillGain:34`、`castLock:1.0` — 剛好 3 次 K 填滿大招。
- 音效：WebAudio 程序化合成（`_src/game.js:109-185`），沒有音訊檔；靜音鍵 `bq_mute`。
- 觸控：virtual stick + 動作/跳躍/攻擊/技能/大招/換人/閃避/商店按鈕；以 `pointer:coarse && !pointer:fine` 雙媒体查詢判定（`_src/world.js:3387`），`?touch=1` 可強制預覽。`maxTouchPoints` / `ontouchstart` 不可靠，不要用。

### 3.4 操作與主要 UI（以 `#helpModal` 與 `_src/template.html` 為準）

WASD/方向鍵移動；滑鼠視角（Pointer Lock）；左鍵攻擊（**只有 `document.pointerLockElement === canvas` 時才觸發**，避免選單誤擊）；J 保留為攻擊備援；F 蓄力；K 技能；R 大招；Shift 閃避；E 互動；B 商店；Q 換隊；G 「帶我去」；H 操作說明；M 靜音。

UI 結構：`#scene` canvas、`#hud`（z5）、`#scrim`（z33）、`#topbar`（只讀狀態 pills + lab/map/help/more）、`#bigHint`（5 步驟教學横幅 + 進度條 `#bhFill`）、`#questPanel`（280px，含 `#qpGoBtn`）、`#minimap`（360×360，玩家居中，`MM_VIEW=130`）、`#meterStack`（dodge/hp/ult/skill）、`#bossHud`、`#trialHud`、`#touchUI`、`#toastWrap`、`#chapterCard`、`#zoneCard`、`#startScreen`，以及 15+ modal（help/mis/map/dialog/dotcross/vocab/summary/guild/shop/char/gacha/daily/beacon/waypoint/review/index/record）。CSS z-index 階梯與斷點（1360/900/899/860/801/760/720/683/620/560）寫在 `_src/styles.css` 檔案註解中。

### 3.5 存檔格式（全部在 localStorage）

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

## 4. 內容數字真相（多份匯出彼此矛盾，別再引用單一數字）

| 項目 | 權威/原始碼 | 其他檔案的說法 | 結論 |
|---|---|---|---|
| 化合物 | `_src/data.js:48-383` 的 `COMPOUNDS` 有 **67** 筆（逐塊計數），`bond:` 分布 23/27/17；圖庫說「67 compounds / 317 question steps」 | 舊問答匯出與重建報告曾說 66（原始檔已清除，差異見清理紀錄） | **原始碼的 67 是現況**；66 集是較早快照，差一筆 SiO₂（67 集有，標 giantcov；NH₄Cl 兩集都有） |
| 66 vs 67 | 67 集：`extracted_questions.md`、`verify-full.txt`、`baseline-verify-now.txt`、`summary-en.txt` | 66 集：上述兩個 txt 與重建報告 | 舊文件引用 66 時要標註日期；新文件一律用 67 |
| 鍵類型分布 | 原始碼 67 筆＝**23 離子 / 27 共價 / 17 金屬** | 66 集 23/26/17；重建報告 22/27/17 | 以原始碼為準；報告的離子清單漏了 NH₄Cl，並少算 SiO₂ |
| 點叉圖 | `DOTCROSS` **15** 個（`data.js:412`） | 圖庫說 15，一致 | 一致 |
| 術語表 | `GLOSSARY` **14**（`data.js:558-604`） | 圖庫標題說 14；舊盤點曾說 13 | 原始碼與圖庫一致為 14 |
| 迷思概念 | 匯出 clinic **15** 則 | 重建報告 §3.4 說 6、§1.6 說 10；指南要求 ≥3 | 15 則滿足要求，但報告數字過期 |
| 節點 | `_src/data.js:610-727` 的 `NODES` 有 **89** 筆（9 主線） | 重建報告：89 = 66 NPC + 15 寶箱 + 6 水晶 + 1 公會 + 1 商店；問答匯出：89 = 9+60+12+6（合計 87） | 原始碼 89 無誤；兩份文字匯出的組成加總都對不上，是文件錯不是資料錯 |
| 驗證守門 | `scripts/tests/verify.mjs` 3,866 行、約 **133** 個 top-level `test(...)` | README-Codex/AutoDeploy 說 120；重建報告說 9/9；log 有 111、116、126、128 | 以當次 `npm run verify` 實際輸出為準，不要寫死數字 |

代表性答案重點（問答匯出）：NaCl 的 Cl 有 4 對孤對、0 對鍵對＝8 e⁻，離子鍵、巨大晶格；H₂O 在 O 周圍 2 孤 + 2 鍵（鍵對只算一次）＝8；HCl 在 Cl 上有 3 對孤對，純 HCl 是分子氣體不導電，溶水後才導電；NH₄Cl 全由非金屬組成但仍是離子鍵（NH₄⁺ 內共價，NH₄⁺···Cl⁻ 晶格）；BF₃ 的 B 只有 3 對鍵對＝6 e⁻、沒有孤對（缺電子）；N₂ 是三鍵且每個 N 各 1 對孤對；CO₂ 是兩個雙鍵、電子定位不導電；C₆₀ 是分子固體不是巨大共價；鑽石/石墨才是巨大共價，石墨層內導電。15 則迷思包含「NaCl 因是小分子所以共價」、「相同原子間轉移電子」、「鍵必須兩種不同原子」、「雙鍵等於兩個單鍵」、「每個鍵算兩次」等。

完整問答/圖表靜態產物已隨 `dev/` 清除；現況口徑以 `_src/data.js` 為準，歷史差異見 `docs/Cleanup-Notes-2026-12-18.md`。

---

## 5. 架構概覽

### 5.1 執行期資料流

```
_src/template.html  ─┐
_src/styles.css     ─┤
_vendor/three.min.js┤
_vendor/anime.min.js┤
_src/data.js        ─┤
_src/story.js       ─┤
_src/local.js       ─┤
_src/models-*.js    ─┤  build.py（13 個佔位符）  →  index.html / site/index.html
_src/ambient.js     ─┤
_src/motion.js      ─┤
_src/world.js       ─┤
_src/game.js        ─┘
```

- `build.py` 用 regex `r'/\*__(CSS|THREE|DATA|STORY|LOCAL|MODELS|VARIANTS|STYLEB|AMBIENT|ANIME|WORLD|MOTION|GAME)__\*/'` 替換 13 個 key；**沒有 `CLOUD`**。
- stamp = `sha256(CSS+DATA+WORLD+MOTION+GAME+STYLEB)` 前 12 碼，寫進 `<head>`；`npm run status` 比對本機與線上。
- `BQ_OUT=<dir>` 可把 `index.html` / `site/index.html` 改寫到暫存目錄，供並行 agent 使用。
- 任何 part 含 `</script` 會被拒絕；不要在 JS 字串裡提前閉合 `<script>`。
- 玩家可見文字只讀 `.en`；verify 有 "interface is fully English" 守門。中文只能在註解、文件、`.zh` 欄位。

### 5.2 模組職責

| 模組 | 行數 | 職責 / 全域出口 |
|---|---:|---|
| `_src/template.html` | 810 | HTML 骨架、modals/HUD、13 個 build 佔位符 |
| `_src/styles.css` | 4,189 | append-only 樣式；z-index 階梯、字級下限、touch 44px、mo-* 動畫 |
| `_src/data.js` | 1,049 | 67 化合物、15 點叉、14 術語、89 節點、7 waypoints、6 王、所有數值表 |
| `_src/story.js` | 205 | 10 章故事、9 個主線 node 的 `STORY` / `Story` API |
| `_src/local.js` | 119 | localStorage 存檔（900 ms debounce），`bq_guest_v1` / legacy key |
| `_src/world.js` | 7,435 | Three.js 世界、地形、NPC、玩家、相機、戰鬥、小地圖，`window.WORLD` |
| `_src/game.js` | 10,799 | 狀態機、題目/對話、點叉、決鬥、商店/抽卡/每日/複習、HUD、音效、`window.__bq` |
| `_src/motion.js` | 291 | HUD/panel 微動畫，`window.Motion` |
| `_src/ambient.js` | 146 | 電子微粒、花粉、水波、天空漂移、旗幟/披風擺動，`window.Ambient` |
| `_src/models-preview.js` | 347 | 程序化角色/敵人/學院模型，`PreviewModels` |
| `_src/models-variants.js` | 508 | 結構母題 v2/v3 變體，`PreviewVariants` |
| `_src/models-enemy-b.js` | 620 | Style B「Obsidian Lattice」敵人，`EnemyStyleB`（opt-in） |
| `_src/swords-preview.js` | 104 | 三種粒子劍預覽，`SwordModels` |

第三方庫：Three.js **r128**（`_vendor/three.min.js`, 603,445 B）與 anime.js **v3.2.1**（`_vendor/anime.min.js`, 17,741 B），都必須入版控。

### 5.3 3D / 輸入關鍵約束

- 玩家模型面向 local **+z**；世界前進方向 `(sin rotY, cos rotY)`；攻擊命中判定依賴這個符號，不要翻。
- 角色高度 3.26（含 ahoge），torso pivot `y=1.70` 被動畫硬編碼；改模型時超過 3.24–3.28 或移動 pivot 會破壞動作。
- `applyAttackPose()` 在 `movePlayer()` **之後**執行並覆蓋四肢；調整攻擊動作要看這個順序。
- 觸控偵測只用 `matchMedia('(pointer:coarse) and (not (pointer:fine))')`（`_src/world.js:3387`）；不要用 `maxTouchPoints` / `ontouchstart` / UA。預覽用 `?touch=1`。
- Headless Chrome 拿不到 Pointer Lock；QA 要偽造 `document.pointerLockElement`。左鍵攻擊只在 `pointerLockElement === canvas` 時觸發，這是避免選單誤擊的設計。
- `teleportTo(x,z)` 實際落點約 `z+5.8`（`_src/world.js:3980`）；碰撞分離要 3 回迭代 + degenerate centre 逃脫向量，否則 `NaN` 會把玩家永久卡住；相機避障半徑閾值要低於最小遮蔽碰撞體（1.2 → 0.45）；boss 擊退上限 0.55 m，否則後續揮擊會落空。敵人移動必須走 `moveMob()`；`BOSS_ARENAS` 要放進 `reserve()`。

---

## 6. 完整檔案地圖（逐檔盤點 159 個檔案）

`git ls-files` 目前有 148 個 tracked；下表按用途分組，列出每個檔案與行數／位元組（二進位檔標大小）。

### 6.1 核心原始碼與第三方庫（15 檔）

```
_src/template.html        810 行 / 42,415 B    HTML 骨架、13 個 build 佔位符
_src/styles.css         4,189 行 / 280,403 B   append-only 樣式表
_src/data.js            1,049 行 / 100,571 B   化學內容與數值表
_src/story.js             205 行 / 19,405 B    10 章故事
_src/local.js             119 行 / 3,571 B     localStorage 存檔
_src/world.js           7,435 行 / 395,601 B   Three.js 世界與戰鬥
_src/game.js           10,799 行 / 616,612 B   遊戲狀態與 UI 邏輯
_src/motion.js            291 行 / 10,633 B    微動畫
_src/ambient.js           146 行 / 6,244 B     環境動畫
_src/models-preview.js    347 行 / 17,241 B    程序化模型
_src/models-variants.js   508 行 / 26,632 B    模型變體
_src/models-enemy-b.js    620 行 / 27,528 B    Style B 敵人
_src/swords-preview.js    104 行 / 5,598 B     粒子劍預覽
_vendor/three.min.js      603,445 B            Three.js r128
_vendor/anime.min.js       17,741 B            anime.js v3.2.1
```

### 6.2 建置、維運、CI（13 檔）

```
build.py                    78 行 / 3,477 B    13-key 組裝器
package.json                20 行 / 617 B      npm scripts + version（唯一版本來源）
.github/workflows/deploy.yml 83 行 / 2,202 B  Pages CI
.gitignore                  69 行 / 1,189 B    忽略產物與一次性檔案
.gitattributes              14 行 / 291 B
scripts/connect-github.mjs  97 行 / 4,010 B    GitHub-only origin 設定
scripts/lib.mjs            161 行 / 5,822 B    build/verify/commit/push/rollback 共用函式
scripts/make-report-docx.py 222 行 / 7,959 B   報告 DOCX 產生器
scripts/notify.mjs          34 行 / 1,160 B    CI 失敗 webhook
scripts/portrait.mjs        90 行 / 3,632 B    截圖拚圖（ImageMagick）
scripts/pre-start.mjs       31 行 / 1,274 B    啟動前檢查
scripts/ship.mjs            28 行 / 975 B      build + verify + commit + push
scripts/status.mjs          73 行 / 2,975 B    比對 Pages/CI/本機
scripts/upload.mjs          84 行 / 3,147 B    產生 dist/ 上傳包
scripts/watch.mjs          124 行 / 3,948 B    _src/ 監看（500 ms debounce）
```

### 6.3 正式測試與 QA（97 檔，全部在 `scripts/tests/`）

- 核心：`verify.mjs`（3,866 行 / 251,721 B，約 133 tests）、`qa-drive.mjs`（203 行）、`qa-shot.mjs`（126 行）、`qa-clip.mjs`（108 行）、`screenshot.mjs`（90 行）、`reload-drive.mjs`（130 行）、`compare-live.cjs`（44 行，指向舊 repo，已過期）、`en-audit.js`（262 行）、`zh-audit.js`（165 行，仍提已移除的語言切換）、`audit-font.py`（30 行）、`font-scale.py`（162 行）。
-  shot 工具：`shot-landscape.mjs`、`shot-new.mjs`、`shot-step.mjs`、`shot-step-zh.mjs`。
- 82 個 `probe-*.mjs` 正式 regression 探針（部分舊註解仍提 CLOUD / 語言切換，但程式本身仍可跑）：
  `probe-all-compounds`, `probe-all-steps`, `probe-banner-parts`, `probe-beginner-audit`, `probe-chapter-defer`, `probe-chem-all`, `probe-chem-audit`, `probe-chem-coverage`, `probe-chem-lang`, `probe-combat-kills`, `probe-core-loop`, `probe-core-two`, `probe-dc-geometry`, `probe-dc-ionic`, `probe-dc-zh`, `probe-dialog-dom`, `probe-dialog-reach`, `probe-dialog-steps`, `probe-dialog`, `probe-duel-finisher`, `probe-duel-pacing`, `probe-duel-shot`, `probe-duel`, `probe-element-cards`, `probe-en-intact`, `probe-en-only`, `probe-first-timer`, `probe-focus-regress`, `probe-focus`, `probe-font`, `probe-gaps`, `probe-hint`, `probe-index-fit`, `probe-index-shot`, `probe-index`, `probe-item2`, `probe-item3`, `probe-keys-audit`, `probe-landscape`, `probe-layout`, `probe-loop`, `probe-main-traps`, `probe-map-view`, `probe-mobile-fit`, `probe-new-traps`, `probe-newplayer`, `probe-objective-go`, `probe-offscreen`, `probe-pairs-diagram`, `probe-pairs-shot`, `probe-pairs-typing`, `probe-phone`, `probe-pick-type`, `probe-quest-panel`, `probe-quest-types`, `probe-r2r3r5`, `probe-recap-fit`, `probe-record`, `probe-regression`, `probe-reload`, `probe-review-drill`, `probe-review-keys`, `probe-review-shot`, `probe-review-single`, `probe-review`, `probe-toast-bracket`, `probe-topbar`, `probe-touch-boxes`, `probe-trap-reach`, `probe-tut-cramped-overflow`, `probe-tut-cramped`, `probe-tut-escape`, `probe-tut-fit-bilingual`, `probe-tut-inventory`, `probe-zh-coverage`, `probe-zh-panels`, `probe-zh-parity`, `probe-zone-audio`, `probe-zone-fit`, `probe-zone-shot`, `probe-zone-wide`, `probe-zone`.
- 常用 QA 指令：
  ```
  node scripts/tests/probe-chem-all.mjs [--zh]
  node scripts/tests/qa-drive.mjs scripts/tests/probe-dc-geometry.mjs 1440 900
  node scripts/tests/probe-en-only.mjs [w] [h]
  node scripts/tests/qa-shot.mjs <url> <out.png> <w> <h> --jsfile=scripts/tests/probe-r2r3r5.mjs
  node scripts/tests/probe-zh-parity.mjs [w] [h]
  node scripts/tests/qa-clip.mjs <url> <dir> [ms]
  python scripts/tests/audit-font.py
  python scripts/tests/font-scale.py --preset stretch3 [--dry-run]
  ```

### 6.4 文件與規則（15 檔）

```
README.md                                             280 行 / 27,152 B  本文件（人類導覽）
AGENTS.md                                             187 行 / 15,613 B  Agent 操作手冊
README-Codex.md                                       109 行 / 5,476 B   舊版快速上手（多處過期）
AI_RULES.md / .clinerules / .cursorrules /
.github/copilot-instructions.md                         11 行 / 1,149 B   四份內容完全相同
docs/AutoDeploy.md                                    350 行 / 15,268 B  部署說明（部分過期）
docs/BondRealm_Game_Requirements.md                   452 行 / 32,741 B  77 項功能規格
docs/Chemistry-Gameplay-Rebuild-Report.md             867 行 / 52,455 B  重建報告（歷史數字過期）
docs/Cleanup-Notes-2026-12-18.md                       43 行 / 3,619 B   清理結論
docs/Cloud-Auth.md                                    148 行 / 7,828 B   已退役雲端層（歷史）
docs/Debug-Report-2026-11-29.md                        86 行 / 4,814 B   舊 debug 報告（過期）
docs/角色规格-v1.md                                   709 行 / 39,792 B   角色規格 v1.1 勘誤
docs/Bond Quest 化學玩法重建報告.docx            2,535,534 B  重建報告原檔
docs/Bond Quest 化學玩法重建報告.pdf            3,725,674 B  重建報告 PDF（30 頁）
1st Term F4E Interdisciplinary Project Guidelines.docx 1,276,902 B  評分權威來源
```

### 6.5 素材、預覽頁、產物（約 19 檔）

```
maps/minimap_minecraft_1536.png        647,032 B   1536² RGBA 小地圖
maps/Upscale_and_redraw_this_minima_2026-11-20T16-01-31.png 515,431 B  1024² RGB 重繪圖
preview.html                             8,447 B   模型預覽頁
swords.html                              5,236 B   粒子劍預覽頁
index.html / site/index.html         2,186,670 B   build.py 產物（不進 git）
.last-good.html                      2,186,670 B   watch rollback 快照
site/_probe-attack.html                  4,069 B   攻擊 QA harness
dist/index.html / version.json / 404.html / _headers / .nojekyll  npm run upload 產生
site/_headers / site/version.json        Pages 上傳包附檔
```

`index.html`、`.last-good.html`、`site/index.html` 三位元組相同（SHA256 `70a48da6…318a`）；`dist/index.html` 只差第 4 行 build 時間戳；`dist/version.json` 與 `site/version.json` 相同。

---

## 7. 建置、驗證與部署

### 7.1 指令總表

```
npm run build          # python build.py && node scripts/tests/verify.mjs
npm run verify         # 只跑 verify（會 spawn 瀏覽器探針，可能數分鐘）
npm run watch          # 監看 _src/，500 ms debounce，建置+驗證
npm run watch:push    # 同上，但成功後自動 commit + push
npm run ship "訊息"  # build + verify + commit + push（CI 負責 Pages）
npm run upload         # build + verify + dist/ 上傳包 + 版本戳
npm run connect -- <user>   # 初次設定 origin / main / 首次推送
npm run status         # 比對 Pages / CI / 線上戳記與本機版本
python build.py        # 只組裝 index.html / site/index.html
node scripts/tests/verify.mjs   # 只跑守門
```

`verify.mjs` 會 `spawnSync` 多个瀏覽器探針（部分 timeout 300 s），所以 **可能跑很久且一開始沒有輸出**；不要誤以為當掉就中斷。失敗時 `watch` 模式會把 `.last-good.html` 還原到本機產物並中止推送。

### 7.2 CI / 部署

`.github/workflows/deploy.yml`：push 到 `main`（忽略 `docs/**`、`**/*.md`）或手動觸發 → checkout@v4 → Python 3.12 → Node 20 → `python build.py` → `node scripts/tests/verify.mjs` → `touch site/.nojekyll` → `upload-pages-artifact@v3`（上傳 `site`）→ `deploy-pages@v4`。權限 `contents:read / pages:write / id-token:write`；concurrency group `pages`，`cancel-in-progress: true`；失敗時若設了 `secrets.DEPLOY_WEBHOOK` 會 POST 通知。`deploy` job `needs: build`，所以建置失敗不可能上線，最壞只是線上停在上一版。

---

## 8. QA 與測試

- **主力守門**：`scripts/tests/verify.mjs`（3,866 行 / 248 KB，約 133 個 top-level `test(...)`）：檢查產物體積 ≥600 KB、無殘留 `/*__...__*/` 佔位符、`<script>` 平衡、關鍵 UI node、JS `node --check`、英文 UI gate、雙語資料非空、字級下限（17px+）、CSS 括號/字串、教學 5 步、每化合物題目、決鬥算術、4 区域、recap/waypoint/summary 一致性、Escape 關閉與 focus restore、44px 觸控目標、手機 HUD 不重疊、點叉括号按鈕與電子數審計、迷思 ≥3 且 bilingual、C₆₀/NH₄Cl/離子定義 edge case、gacha pool、中文拼字與 typo 檢查等。
- **歷史驗證數字**：`verify-full.txt` 116/116（1943 KB）、`baseline-verify.txt` 111/111（1831 KB）、`baseline-verify-now.txt` 128/128（2113 KB）、歷史的 115/116 失敗快照（已清除，結論見清理紀錄）。`README-Codex.md` 的「120/120」已落後。以實際執行輸出為準。
- **瀏覽器探針**：`scripts/tests/qa-drive.mjs <probe.js> [w] [h]` 透過 CDP 在真實頁面注入 JS；`qa-shot.mjs`、`qa-clip.mjs`、`screenshot.mjs`、`reload-drive.mjs`、`shot-*.mjs` 為截圖/錄影工具；82 個 tracked `probe-*.mjs` 是正式 regression 探針，一次性版本已清除。
- **舊 Python 測試**：pygame 測試已隨 `dev/` 清除；它與目前 Three.js 遊戲無關，也不在 `npm run build` 內。
- **QC 量測**：原始 JSON/PNG 已清除；桌面 1280×667 的真實流程量測結論見 `docs/Cleanup-Notes-2026-12-18.md`。
- **Godot 移植**：原型與文件已清除；P0 未完成、web export 無法啟動，**不要宣稱 Godot 版已可玩**，詳情見清理紀錄。

---

## 9. 已知陷阱與負面禁區（改程式前必讀）

1. **只用 GitHub。** 所有版本控制、更新、部署只能走 GitHub；正式網址只有 <https://Spencer-F3D.github.io/Chem_game/>。
2. **禁用 WebBuddy。** 不得用 WebBuddy 上傳、部署、預覽，不得產生或轉貼 WebBuddy 連結。`workbuddy` remote 只是舊的本機備份，不是發佈通道。
3. **每次修改後立即部署。** 完成任何修改（程式、檔案、設定）後，必須立刻 `git add` → `git commit` → `git push`，不等使用者再要求；文件類修改也不例外。
4. **只改原始碼，不改產物。** 唯一可手動編輯的原始碼目錄是 `_src/`（底線 + src），第三方庫在 `_vendor/`。永不直接改 `index.html`、`site/index.html`、`dist/`、`.last-good.html`。
5. **改完必建置 + 驗證。** `npm run build` 必須通過才允許 commit；驗證失敗就停下來修，不要跳過、不要手動改產物去「補」。
6. **玩家可見文字只允許英文。** `data.js` 的 `{en, zh}` 是雙語資料，但 render 層只讀 `.en`；verify 有 "interface is fully English" 守門。中文只能出現在註解、文件、`.zh` 欄位。
7. **化學正確性優先。** 任何玩法/美術取捨都不能破壞電子數、電荷平衡、離子/共價/金屬定義、巨大 vs 簡單結構。錯答必須解釋「為什麼錯」。
8. **沒有雲端/帳號。** 雲端層已於 2026-12-12 移除；`docs/Cloud-Auth.md` 只是歷史。不要把進度寫到伺服器、不要引入登入流程。
9. **不要清理使用者的暫存檔，除非明確要求。** 2026-12-18 已依明確指示清除整个 `dev/`；日後若再有工作痕跡，先得到明確指示並先摘錄結論。
10. **不要信任過期文件。** `README-Codex.md` 的 verify 120/120、`build.py` 的 `CLOUD` placeholder、`bq_tut_v1`、重建報告的 66 化合物/9 verify/22-27-17 分布、Debug 報告的「9 個不可達」都已過期。以原始碼與本次 verify 輸出為準。
11. **版本號每次改動都遞增。** 見 §13。
12. `build.py` 的 placeholder regex 是 13 個 key：`CSS|THREE|DATA|STORY|LOCAL|MODELS|VARIANTS|STYLEB|AMBIENT|ANIME|WORLD|MOTION|GAME`（不是舊文件的 `(CSS|THREE|DATA|CLOUD|WORLD|GAME)`；`CLOUD` 已移除）。新增 `_src` 檔要同步改 `build.py` 與 `verify.mjs`。
13. 玩家模型朝向 local `+z`，世界前方 `(sin rotY, cos rotY)`；命中判定依賴這個符號，不要翻轉。角色高度 3.26（含 ahoge），torso pivot `y=1.70` 被動畫寫死。模型半徑規則：外掛件半徑 > 被覆蓋半徑 + 0.015；`CylinderGeometry` θ=0 是 `+z`（不要加 π/2）。見 `docs/角色规格-v1.md` 的 v1.1 權威勘誤。
14. `styles.css` 是 append-only 修補（到 ~69 塊），有大量重複/覆蓋選擇子；`verify.mjs` 會讀 literal `.modal{z-index:N}` / `#chapterCard{z-index:N}`，改成 `var()` 會讓守門失敗。
15. Headless Chrome 拿不到 Pointer Lock；測試用假 `document.pointerLockElement` 觸發攻擊路徑。Headless render 約 1 FPS，超時探針會說謊。
16. `teleportTo(x, z)` 實際落點約 `z+5.8`（`_src/world.js:3980`）；碰撞分離需要 3 次迭代 + degenerate-center escape vector，否則 `NaN` 會把玩家永久卡住。
17. 字串 `</script` 不能出現在任何要內嵌的原始碼中（`build.py` 會拒絕）。
18. `npm run ship` 可能在推送成功後才印 sandbox warning；用 `git rev-list --count @{u}..HEAD` 驗證是否真的已推送（應為 0）。
19. **不要 `git add .`**。只 add 實際修改的檔案，否則會把產物與暫存送進 commit。
20. 不要手動改 `dist/version.json` 或 HTML 版本戳；改 `package.json` 後用 `npm run build` / `npm run upload` 自動同步。

---

## 10. 過期文件與矛盾清單（讀文件時要注意）

| 檔案 | 過期/矛盾處 |
|---|---|
| `README-Codex.md` | 說 verify 120/120（實際已增至約 133 tests）；`build.py` placeholder regex 含已移除的 `CLOUD`；tutorial key 寫 `bq_tut_v1`（原始碼是 `bq_tut_v3`） |
| `docs/AutoDeploy.md` | 說「手機未支援」但實際有 touch UI 與 390×844 測試；checklist 說 120/120；仍提舊 OneDrive 路徑 |
| `docs/Chemistry-Gameplay-Rebuild-Report.md` | 說 9/9 verify（1501 KB）、22/27/17 鍵分布、6 或 10 個 traps、OneDrive 路徑、TUT_KEY `bq_tut_v2`、王名 Giant Colossus/Alloy Chimera；多處與現況不符 |
| `docs/Debug-Report-2026-11-29.md` | 說 9 個化合物不可達、`boss count 3 vs 6`；後續重建報告已改為全部可達、6 隻王 |
| `docs/Cloud-Auth.md` | 標明 2026-12-12 已停用，內文 API/RLS 只是歷史 |
| `scripts/tests/compare-live.cjs` | 仍比較舊 repo `lukaslau0123-ux/bond-quest` 網址 |
| `scripts/tests/reload-drive.mjs` 等少數探針註解 | 仍提已移除的 `CLOUD.init` / 語言切換；程式本身仍可跑 |
| `docs/Bond Quest 化學玩法重建報告.docx/.pdf` | 9 個 quiz 問題、6 則迷思、`bq_tut_v2`、8 個相機/碰撞缺陷、12/12 驗收、9/9 build — 全為歷史快照 |

---

## 11. 目前工作區狀態（2026-12-20 整理後）

- 本輪（2026-12-17）依使用者指示**刪除舊 git 提交**：新 repo `Spencer-F3D/Chem_game` 只有一個全新的初始提交（見 `git log -1`）；舊 repo 只作備份，不再是 `origin`。
- 先前未提交的 `_src/game.js`、`_src/story.js`、`_src/styles.css`、`_src/template.html`、`scripts/tests/verify.mjs` 修改，已連同本輪整理／文件／版本更新一起 `npm run build` + commit。
- 2026-12-18 依用途整理工作區：97 個正式測試檔集中到 `scripts/tests/`（相對路徑已修正，`npm run build` 為 133/133），約 850 個一次性項目已於同日清除。`git status` 目前沒有未追蹤項目；**不要 `git add .`**，只 add 實際修改的檔案。
- 遠端：`origin` = `https://github.com/Spencer-F3D/Chem_game.git`（Pages 官方通道）；`backup` = 舊 repo（只作備份，不發佈）；`workbuddy` = 舊本機資料夾。
- 2026-12-20 已完成 159 個檔案逐檔完整閱讀，並把結論寫入本文與 `AGENTS.md`。

---

## 12. 快速索引

- 想改玩法/題目/UI → 只看 [`_src/`](_src/)；改完 `npm run build`。
- 想查操作規則 → [`AGENTS.md`](AGENTS.md)、[`AI_RULES.md`](AI_RULES.md)、[`.github/copilot-instructions.md`](.github/copilot-instructions.md)（後三者內容相同）。
- 想查需求/評分 → [`1st Term F4E Interdisciplinary Project Guidelines.docx`](1st Term F4E Interdisciplinary Project Guidelines.docx)、[`docs/BondRealm_Game_Requirements.md`](docs/BondRealm_Game_Requirements.md)。
- 想查部署 → [`docs/AutoDeploy.md`](docs/AutoDeploy.md)（注意過期處）、[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)。
- 想查除錯歷史 → [`docs/Debug-Report-2026-11-29.md`](docs/Debug-Report-2026-11-29.md)、[`docs/Cleanup-Notes-2026-12-18.md`](docs/Cleanup-Notes-2026-12-18.md)。
- 想重跑 QA → `npm run verify`，再用 `node scripts/tests/qa-drive.mjs <probe.js> [w] [h]`。

---

## 13. 版本號規則（V主.次.修）

現行版本：**v0.2.1**（2026-12-20 逐檔完整閱讀後重寫 README.md / AGENTS.md；v0.2.0 新增平原／森林草地地毯，地面只見草不見裸露綠地，森林草高為平原的 2–3 倍隨機，保留不規則山脊地形與逐株差異化風擺；v1.0.5 清除全部 `dev/` 歷史工作痕跡，v1.0.3 補齊零散 Python 草稿，v1.0.2 首次工作區整理，v1.0.1 為遷移版本）。

唯一來源是 [`package.json`](package.json) 的 `version`。格式 `V主.次.修`（語義化版本）：

- **主版 Major**：玩法或資料格式不相容的改版（例如存檔格式破壞性變更）→ `x+1.0.0`
- **次版 Minor**：新增功能（向後相容）→ `x.y+1.0`
- **修訂 Patch**：修錯或規則微調 → `x.y.z+1`

每一次改動（不論大小）都必須遞增版本號，並同步所有顯示位置後才 commit + push：

| 顯示位置 | 來源／機制 |
|---|---|
| `package.json` | `version` 欄位（改這裡） |
| HTML `<head>` | `build.py` 注入 `<!-- build: … | ver: 0.2.1 -->` |
| `<meta name="application-version">` | `_src/template.html` 的 `__BQ_VERSION__`，由 `build.py` 取代 |
| 開始畫面 | `#appVersion`（`v0.2.1`，玩家可見） |
| `dist/version.json` / `site/version.json` | `npm run upload` 寫入 `appVersion` |
| `npm run status` | 印出 `專案版本 v0.2.1` |
| 本文件與 [`AGENTS.md`](AGENTS.md) | §0／§1 的版本行 |
