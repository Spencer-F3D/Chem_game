# 2026-12-18 歷史檔清理與保留結論

> 依使用者明確指示清理 `dev/` 全部歷史工作痕跡（約 6 GiB）。本文保存清理前確認仍有參考價值的結论；原始暫存檔已刪除，日後查證以本文為準。

## 1. 清理範圍

刪除整個 `dev/`：`artifacts/`（QA 1.3 GiB、logs 155 MiB、QC 149 MiB、screenshots 94 MiB 等）、`godot/`（3.8 GiB）、`scratch/`（571 MiB，含 chrome profile）、`patches/`、`debug/`、`content-drafts/`、`backup/`。

保留：tracked 原始碼、設定、文件、`dist/`、`site/`、`index.html`、`.git`。`.gitignore` 仍保留 `/dev/` 規則作為防呆，避免再次把一次性檔案送進版控。

## 2. 化學資料（摘錄自已刪除的 `dev/debug/recheck_formulas.py`）

權威價數表（元素 → 常見價數）：

```
Na:1  K:1  Mg:2  Ca:2  Al:3  N:3  O:2  F:1  Cl:1  Br:1
I:1   S:2  H:1   B:3   C:4   Si:4  P:3   Li:1
```

離子電荷表：

```
陽離子: Na⁺ +1, K⁺ +1, Li⁺ +1, Mg²⁺ +2, Ca²⁺ +2, Al³⁺ +3, NH₄⁺ +1, H₃O⁺ +1
陰離子: Cl⁻ −1, F⁻ −1, Br⁻ −1, I⁻ −1, O²⁻ −2, S²⁻ −2, N³⁻ −3, OH⁻ −1
```

腳本檢查的 18 個離子化合物（NaCl、Na₂O、Na₂S、Mg₃N₂、MgCl₂、MgO、CaCl₂、CaF₂、CaBr₂、CaI₂、CaO、K₂O、K₂S、KCl、NH₄Cl、AlCl₃、Al₂O₃、Li₂O）電荷平衡結果為 `ionic mismatches: 0`。

注意：同腳本的共價 `exceed-valence` 檢查是把「原子個數」拿去比「價數」，因此會對 H₂、C₂H₄、B₂H₆、C₆₀ 等產生假陽性；它不是化學錯誤判定，請勿直接沿用該啟發式。

## 3. 桌面 bug 與真實流程量測（摘錄自已刪除的 `dev/scratch/tmp/`）

歷史交接清單的 8 個桌面問題：①點叉圖 SVG 被 flex 壓到約 17px 而看不見；②問答第四選項在 667px 高需捲動、雙.scrollbar、故事裁切；③開場 intro 底部三項 badge 被 Start 按鈕遮住；④第一章同時出現 Chapter I 與 Chapter II；⑤`FULLY BONDED → PRESSED → LAST BOND` 狀態詞錯誤與 HP 大小寫混亂；⑥Help 按鈕排列雜亂且會疊在點叉圖底下；⑦Summary 顯示 `0 / 9` 與 `1 mastered` 矛盾、`0/0 → 0%` 誤導、時間訊息三種寫法；⑧教學禁用 G 傳送、重複 E 提示、`4 lone · 0 shared` 簡寫、icon-only 按鈕無文字、左鍵/J 攻擊描述不一致、Metallic chip 出界。以上為历史需求，現行版本已收斂；若重現才重新開案。

真實流程量測（非 QA hook）：`WORLD.teleportTo(-40, -48.3)` 實際落在約 `(-40, -42.9)`，顯示 `Press E to open Salt Chest`，再呼叫真實 `interact()` 打開點叉圖。修復後 NaCl ionic SVG 可視高度 187px、容器 266px（修改前 17px），covalent H₂ SVG 227px。 verify 通過數演進：124 → 132 → 133（目前 baseline 133/133，以每次實際輸出為準）。

## 4. Godot 移植（已刪除，勿宣稱可玩）

`dev/godot/godot/README-Godot-Migration.md` 記錄的是並行原型：Godot 4 WebGL canvas + HTML/CSS overlay，透過 `JavaScriptBridge.eval()`（Godot → JS）與 `create_callback()`（JS → Godot）雙向通訊；P0 未完成。headless web export 啟動失敗：`Corrupted header in binary project.binary (not ECFG)` / `error code 16`。引擎、export templates、專案檔與文件已隨本次清理一併刪除；若要重啟移植須從頭建立。

## 5. 删除後狀態

專案只剩可重建的原始碼、設定、文件與小型建置產物；`git status` 乾淨，Deploy 只上傳 `site/`。版本號與清理結果見 `README.md` 與 `AGENTS.md`。
