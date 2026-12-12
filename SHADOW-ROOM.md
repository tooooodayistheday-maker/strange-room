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
