# Bond Quest V2 — 開新對話萬用提示詞（長期有效版）

> 設計原則：**不寫死版本號、檔案行數或一次性進度**。每次開新對話時，Agent 會即時讀取 `AGENTS.md`、`README.md`、`PLAN.md`、`package.json` 與最新 `git log`，因此經過無數次更新後仍可直接貼上使用。

---

## 標準版（推薦：日常開發／改版／除錯／接模型）

直接複製下方整段，只需改寫最底部的「本次任務」即可：

```text
請接手 Bond Quest V2 專案（工作區：C:\Users\user\Desktop\bond-quest_V2），以繁體中文溝通。

在動手前，請先唯讀盤點最新現況（不要憑舊記憶猜測）：
1. 閱讀根目錄 AGENTS.md、README.md、PLAN.md 與 package.json（以 package.json 的 version 為現行版本準據）。
2. 檢查 git status --short 與 git log -n 8 --oneline，掌握最新進度與未提交狀態。
3. 若本次任務涉及 3D 模型或地圖匯入，一併閱讀 docs/Asset-Pipeline.md 與 3D模型/AGENTS.md。

請全程遵守本專案長期核心規則（細節以 AGENTS.md 為準）：
- 發佈通道只有 GitHub（origin = Spencer-F3D/Chem_game，main 分支，線上站 https://Spencer-F3D.github.io/Chem_game/），禁用 WebBuddy，不手動編輯 site/ 產物。
- UI 外殼維持 EN / 繁中雙語切換，但所有化學題目、選項、迷思錯因解析與點叉圖回饋必須嚴格維持純英文且化學正確。
- 嚴守 3D模型/ 子工作區隔離：禁止改動其 6 個分類目錄或子 repo，禁止 git add . / git add -A / git clean -fd，僅在確認後以明確路徑複製個別 .glb 至 public/assets/models/。
- 改動前先說明計畫與影響範圍；實作後必跑 npm run build && npm run verify（涉及畫面／手感／UI 時另做實機瀏覽器驗證），全部通過後再同步版本號、README.md、AGENTS.md、PLAN.md，並以明確檔案清單 commit、push 至 origin/main 及確認 Pages 部署成功。

【本次任務】
（在這裡寫下你這次想做的功能、修復、調手感或匯入哪個 3D 模型；若只要先討論／給計畫不改檔，請在這裡註明「先不要改檔」。）
```

---

## 精簡版（快速微調／單一問題用）

```text
接手 C:\Users\user\Desktop\bond-quest_V2（Bond Quest V2，繁中溝通）。
先讀 AGENTS.md、README.md、PLAN.md、package.json，並跑 git status --short 與 git log -n 5 --oneline 確認現況（涉 3D 資產再讀 docs/Asset-Pipeline.md 與 3D模型/AGENTS.md）。
嚴守 AGENTS.md 全部紅線（純英文化學內容、3D模型/ 隔離、禁止 git add .、改完必跑 npm run build && npm run verify、同步文件／版本號後再 commit + push）。

【本次任務】
（填寫本次需求）
```
