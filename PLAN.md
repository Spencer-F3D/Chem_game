# Bond Quest V2 (`v2.0.0`) — 實作計畫

## 目標
於 `C:\Users\user\Desktop\bond-quest_V2` 重建 3D 化學鍵學習遊戲「鍵界 Bond Quest V2」，沿用 `Spencer-F3D/Chem_game` 的 Git 與 GitHub Pages 發佈管線，舊版 `v0.2.1` 已保存於 `legacy-v1` 分支與 `v0.2.1-legacy` tag。

## 里程碑
1. **專案初始化**：Vite + Three.js (`GLTFLoader`)、抽取 67 化合物與 15 點叉圖資料至 `src/data/chemistry.js`。
2. **3D 白盒與物理引擎**：方塊主角、網格地面、跳躍平台、紅色圓柱敵人（含 Boss）、能量屏障、碰撞分離與鏡頭避障。
3. **動作手感與核心循環**：Pointer Lock 第三人稱鏡頭（右鍵拖曳備援）、Coyote Time / Jump Buffer、Dash 無敵幀、3 段近戰連擊、計分與一鍵重開。
4. **雙軌化學關卡與雙語 UI**：3 關新手教程（離子分類 → 共價點叉圖 → 金屬分類＋Boss 寶箱）→ 開放世界沙盒（67 題分類控制台＋15 題點叉圖控制台＋重生訓練怪）；UI 外殼支援 EN / 繁中切換，所有化學題目與錯因解析維持純英文。
5. **自動化驗證與瀏覽器 QA**：`npm run build` + `npm run verify` + 無頭瀏覽器截圖檢查 → 推送 `origin/main` 並確認 GitHub Pages 上線。
