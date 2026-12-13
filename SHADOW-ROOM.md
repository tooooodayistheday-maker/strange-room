# 第五關：影子兒童房

以「玩具與影子之間的想像落差」創作原創兒童房，沒有重製書頁、角色或圖像。

- `assets/shadow-room-base.png`：內建 imagegen 生成的原創房間底圖。
- `assets/shadow-room-a.svg`、`shadow-room-b.svg`：嵌入同一底圖，加入五組自行繪製的影子；B 版僅增加五處影子細節。
- `build-shadow-room.py`：可重新產生兩張圖與 `level-005.js` 的座標資料。
- `game.js`：沿用計時、音效、提示、答案、重玩與五次失誤規則。
- `shadow-room.js`：第五關通關對話框、鍵盤準星。
- `brand.css`：上下兩層字標，宋體主標與輕微錯位的「有點不對」，下方小字「大家來找碴」。

本關是兩張圖片的影子找碴，第四關仍為可旋轉立體模型。

## 圖像生成提示

Original landscape 3:2 child's bedroom at night; handcrafted paper theatre with fine charcoal outlines and textured cream paper; muted lavender and sage furniture, warm golden light. Straight-on view, broad empty cream back wall reserved for separately authored silhouettes. Child's bed at far left, toy shelf at far right. Small rabbit, house, tree, sailboat and bird toys along the bottom of the wall. Rich illustrated edges, no people, text, interface or split view. Warm, curious, children-friendly. No copying an existing book illustration.

工具：內建 imagegen。最終圖像在本專案 `assets`，未引用參考書籍的圖片。

## 2026-12-13 光影修訂（目前使用）

以 `shadow-charcoal-a.png` 取代先前的房間加幾何影子組合；房間、玩具、光源和連續投影由內建 imagegen 一起生成。左下方單一燈光，影子沿右上方向連到玩具。採暖紙色留白、柔軟炭筆顆粒、少量鼠尾草綠和赭黃，不指定或複製任何特定畫家的畫風。

`shadow-charcoal-b.png` 使用同一生成圖編輯，僅要求兔耳、煙囪、果實、船旗、尾羽五個影子細節。遊戲仍以 A 為底，只在人工檢查的五個矩形內顯示 B，避免其他地方產生多餘差異。`build-charcoal-room.py` 輸出目前的熱區與提示資料。舊圖與 `build-shadow-room.py` 僅保留歷史版本，不再被頁面引用。

生成提示：Original children's bedroom in charcoal, graphite and torn-paper textures; extensive ivory negative space; restrained sage and ochre; a single low lamp at bottom left casting connected, elongated shadows to upper right from rabbit, house, tree, sailboat and bird toys; coherent light direction and softened grainy edges. No floating icons, no people, no text, no UI. Original composition, no named-artist style.

編輯提示：Preserve room, real toys, lighting, framing and paper texture. Only add one rabbit shadow ear, house-shadow chimney, tree-shadow fruit, sailboat-shadow pennant and bird-shadow tail feather. Match the surrounding soft charcoal texture. No edits to physical objects.
