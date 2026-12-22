# Bond Quest V2 — 3D 模型與地圖匯入規格書（`.glb`）

> 本文件定義你之後製作「正式人物、敵人與大世界地圖」時應採用的統一格式。只要按這份規格匯出 `.glb`，放入 `public/assets/models/` 並在 `manifest.json` 填入路徑，即可直接替換目前的白盒方塊／圓柱／網格。

---

## 1. 統一檔案格式

- **格式**：**`.glb`（glTF 2.0 二進位單檔）**
- **為何選 `.glb`**：材質、貼圖、骨架與動畫全部打包在單一二進位檔，Three.js `GLTFLoader` 原生支援、載入速度最快、不會遺失貼圖路徑。
- **座標系**：Y 軸朝上（`+Y Up`），模型正面朝 **`+Z`**（Blender 匯出時勾選 `+Y Up`；若原本朝 `-Y` 需旋轉對齊，否則攻擊與移動方向會反掉）。
- **比例**：**1 單位 = 1 公尺（1 m）**，原點 `(0, 0, 0)` 放在**腳底中心**（地圖則放在地面基準 `y = 0`）。

---

## 2. 角色與敵人規格

| 類型 | 建議檔名 | 建議尺寸（高 × 寬） | 必備／建議動畫名稱（Animation Clips） |
|---|---|---|---|
| 主角 | `public/assets/models/player.glb` | 高 `1.65 m`、半徑約 `0.5 m` | `Idle`、`Run`、`Jump`、`Dash`、`Attack1`、`Attack2`、`Attack3`、`Hurt` |
| 一般敵人 | `public/assets/models/enemy.glb` | 高 `1.75 m`、半徑約 `0.55 m` | `Idle`、`Chase`、`Windup`、`Attack`、`Hurt`、`Die` |
| Boss 敵人 | `public/assets/models/boss.glb` | 高 `2.6 m`、半徑約 `0.9 m` | `Idle`、`Chase`、`Windup`、`Attack`、`Hurt`、`Die` |

- Blender 匯出 `.glb` 建議設定：
  - `Include`：Selected Objects（若只匯出單一角色）、Visible Objects
  - `Transform`：`+Y Up` 已勾選
  - `Data -> Mesh`：Apply Modifiers、UVs、Normals
  - `Animation`：Animation（若有動作）、Group by NLA Track

---

## 3. 大世界地圖規格（`world.glb`）

- **建議檔名**：`public/assets/models/world.glb`
- **碰撞盒命名規範**：
  - 凡是需要產生物理碰撞（牆壁、平台、箱子、柱子）的網格，在 Blender 裡把物件名稱取為 **`COL_`** 開頭（例如 `COL_Wall_01`、`COL_Platform_Ionic`）。
  - `AssetManager.extractCollidersFromGLTF()` 會自動隱藏 `COL_*` 網格並轉換成引擎的 AABB 碰撞盒，外觀網格與碰撞網格分開可大幅提升幀率與防卡牆穩定度。
- **建議面積與區域**：
  - 地面基準 `y = 0`，可先以半徑 `100 m × 100 m` 以內為單區基準，避免過度空曠。
  - 若使用大貼圖，建議單張貼圖 ≤ `2048×2048`（WebP/PNG 壓縮），總 `.glb` 體積建議控制在 `15–30 MB` 以內以利 GitHub Pages 載入。

---

## 4. 如何掛載進遊戲

1. 將 `.glb` 放入 `public/assets/models/`。
2. 編輯 `public/assets/models/manifest.json`：

```json
{
  "player": "./assets/models/player.glb",
  "enemy": "./assets/models/enemy.glb",
  "boss": "./assets/models/boss.glb",
  "world": "./assets/models/world.glb"
}
```

3. 未填寫（`null`）的項目會自動維持目前的白盒方塊／圓柱／網格，方便你逐一替換測試。
