# Bond Quest V2 — 3D 模型與地圖匯入規格書（`.glb`）

> 本文件定義之後製作「正式人物、敵人、NPC、建築與大世界地圖」時應採用的統一格式。所有模型統一輸出為 `.glb`；經使用者確認後，再從 `3D模型/` 複製個別 `.glb` 至 `public/assets/models/` 並掛載進遊戲。

---

## 1. 統一檔案格式

- **格式**：**`.glb`（glTF 2.0 二進位單檔）**
- **為何選 `.glb`**：材質、貼圖、骨架與動畫全部打包在單一二進位檔，Three.js `GLTFLoader` 原生支援、載入速度最快、不會遺失貼圖路徑。
- **座標系**：Y 軸朝上（`+Y Up`），模型正面朝 **`+Z`**（Blender 匯出時勾選 `+Y Up`；若原本朝 `-Y` 需旋轉對齊，否則攻擊與移動方向會反掉）。
- **比例與原點**：**1 單位 = 1 公尺（1 m）**；角色／敵人／NPC／建築原點 `(0, 0, 0)` 放在**底部中心**，地圖則放在地面基準 `y = 0`。
- **材質與效能**：標準 PBR 材質（Principled BSDF），單張貼圖建議 ≤ `2048×2048`，整份地圖 `.glb` 建議控制在 `15–30 MB` 以內以利 GitHub Pages 載入。

---

## 2. 各類模型與動畫規格

| 類型 | 遊戲目標檔名 | 建議尺寸（高 × 寬） | 建議動畫名稱（暫無動畫靜態檔亦可先掛載） |
|---|---|---|---|
| 主角 | `public/assets/models/player.glb` | 高 `1.65 m`、半徑約 `0.5 m` | `Idle`、`Run`、`Jump`、`Dash`、`Attack1`、`Attack2`、`Attack3`、`Hurt` |
| 一般敵人 | `public/assets/models/enemy.glb` | 高 `1.75 m`、半徑約 `0.55 m` | `Idle`、`Chase`、`Windup`、`Attack`、`Hurt`、`Die` |
| Boss 敵人 | `public/assets/models/boss.glb` | 高 `2.6 m`、半徑約 `0.9 m` | `Idle`、`Chase`、`Windup`、`Attack`、`Hurt`、`Die` |
| NPC／房子／道具 | `public/assets/models/<name>.glb` | 依實際比例（`1 單位 = 1 m`） | 底部原點、正面 `+Z`；需要碰撞的建築可內含 `COL_*` 網格 |

- Blender 匯出 `.glb` 建議設定：
  - `Include`：Selected Objects（單一資產）、Visible Objects
  - `Transform`：`+Y Up` 已勾選
  - `Data -> Mesh`：Apply Modifiers、UVs、Normals
  - `Animation`：Animation（若有動作）、Group by NLA Track

---

## 3. 大世界地圖規格（`world.glb`）

- **目標檔名**：`public/assets/models/world.glb`
- **碰撞盒命名規範**：
  - 凡是需要產生物理碰撞（牆壁、平台、箱子、柱子）的網格，在 3D 軟體裡把物件名稱取為 **`COL_`** 開頭（例如 `COL_Wall_01`、`COL_Platform_Ionic`）。
  - `AssetManager.extractCollidersFromGLTF()` 會自動隱藏 `COL_*` 網格並轉換成引擎的 AABB 碰撞盒，外觀網格與碰撞網格分開可提升幀率與防卡牆穩定度。

---

## 4. 從 `3D模型/` 匯入遊戲的標準流程

1. 在本機獨立子工作區 `3D模型/<分類>/<session>/deliverables/` 產出並透過 `<model>.html` 驗收 `<model>.glb`（細節見 [`3D模型/AGENTS.md`](../3D模型/AGENTS.md)）。
2. 由使用者明確指定要匯入的 `.glb` 路徑並確認後，將**該單一 `.glb`** 複製到 `public/assets/models/`（不得把子 repo 整包併入上層）。
3. 更新 `public/assets/models/manifest.json` 對應欄位（未填寫的項目維持 `null`，自動保留白盒幾何體）：

```json
{
  "player": "./assets/models/player.glb",
  "enemy": "./assets/models/enemy.glb",
  "boss": "./assets/models/boss.glb",
  "world": "./assets/models/world.glb"
}
```

4. 首次掛載正式 `.glb` 時，同步在 `src/main.js` 與相關實體類接上 `AssetManager.loadManifest()` / `loadOptionalGLB()`、`AnimationMixer` 與 `extractCollidersFromGLTF()`，並以 `npm run build && npm run verify` ＋實機瀏覽器截圖驗收。
