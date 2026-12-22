# AGENTS.md — 鍵界 Bond Quest V2 代理操作守則

> 本專案現行版本：**v2.1.0**（Vite + Three.js 3D 白盒重建版）。舊版 v1（`v0.2.1`）已封存於 `legacy-v1` 分支與 `v0.2.1-legacy` tag。

---

## 1. 不可違反的核心規則

1. **發佈通道只有 GitHub**：`origin` = `https://github.com/Spencer-F3D/Chem_game.git`（分支 `main`），正式網址 `https://Spencer-F3D.github.io/Chem_game/`。禁用 WebBuddy。
2. **不手動編輯 `site/` 產物**：`site/` 由 `npm run build`（Vite + `scripts/postbuild.mjs`）產生，且已加入 `.gitignore`，部署由 `.github/workflows/deploy.yml` 在 CI 自動執行。
3. **純英文化學內容**：`src/config/i18n.js` 僅用於遊戲 UI 外殼（EN / 繁中切換）。`QuizEngine.js`、`DotCrossEngine.js` 及所有給玩家看的化學題目、選項、迷思解析與點叉圖提示**必須嚴格維持純英文**，不得混入中文。
4. **化學正確性優先**：任何玩法調整都不得破壞價數、電荷平衡、巨型結構判斷（`GIANT_IDS` 不問孤對／鍵對）與迷思錯因解釋。
5. **驗證通過才提交**：每次修改原始碼後必須執行 `npm run build && npm run verify`，全數通過才允許 `git commit` 與 `git push`。
6. **版本同步**：更新 `package.json` 的 `version` 時，須同步 `src/config/constants.js` 的 `APP_VERSION`、`index.html` 的 `<meta name="application-version">` 與標題版本標籤、`README.md` 及本文件。
7. **禁止 `git add .`**：只明確 `git add` 實際修改的檔案。
8. **`3D模型/` 子工作區隔離**：[`3D模型/AGENTS.md`](3D模型/AGENTS.md) 為 3D 建模補充規則（不取代本檔）。`3D模型/` 已加入上層 `.gitignore`，嚴禁改名／刪除其 6 個分類目錄（`BOSS/`、`NPC/`、`地圖/`、`房子/`、`敵人/`、`角色/`）或進入平行 `<session>` 獨立 Git 倉庫操作；嚴禁跨越 `3D模型/` 執行 `git add .`、`git add -A`、`git clean -fd` 或建立 submodule／gitlink。日後要將 3D 成果放進遊戲時，須先與使用者確認，再以明確路徑複製個別 `.glb` 至 `public/assets/models/`。

---

## 2. 常用指令

```bash
npm run dev        # 本機預覽
npm run build      # 建置 site/ 與 version.json
npm run verify     # 執行全部自動化檢查
```
