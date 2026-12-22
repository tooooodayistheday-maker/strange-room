# 這個房間，有點不對。

神祕房門走廊與房間主題的「大家來找碴」遊戲。純 HTML、CSS、JavaScript，部署至 GitHub Pages。

## 玩法

左右滑動走廊，選擇房門進入。比較兩張圖片，找出五處差異。第一次點圖開始計時；點錯五次重設本關，重複點已找到位置不扣次。可以開關音效、使用文字提示、查看答案與重玩。查看答案不計完成成績。

## 關卡

1. P 人出發前一晚的房間：生活奇想插畫。
2. 高中生放學後的房間：寫實日常。
3. 收藏家的房間：床與櫃子擠滿絨毛娃娃的密集關卡。

圖片由 AI 生成並局部修改；網頁僅顯示五個修改區域，其餘沿用原始圖片，以避免非預期差異。字體透過 Google Fonts 載入，失敗時使用系統字體。

## 執行與驗證

直接開啟 index.html，或在本目錄執行 `python -m http.server 8000`。

```sh
node test-hallway.cjs
node test-game.cjs
node test-game.cjs --level2
node test-game.cjs --level3
```

遊戲及輪播的隔離邏輯測試涵蓋計時、失誤重設、提示、答案、音效觸發、靜音、拖曳與點擊區分、鍵盤、返回頁面與減少動態效果。這些測試不能取代實際瀏覽器視覺或音訊驗證。

目前不包含共享排行榜、不儲存玩家個資、不自動發文。音效偏好僅保存在玩家的瀏覽器。

正式網域規劃： https://room.tooooodayistheday.com/

## 網站分析

全站HTML已安裝 Google Tag Manager 容器 `GTM-W5NCLMT8`，載入於head且每頁只載入一次。GA4量測與觸發條件由容器的已發布設定管理；網站程式不另加入重複的GA4 config。

## 第四關：同步旋轉的立體房間

`level-004.html` 使用真實3D模型，拖曳任一畫面同步旋轉、滾輪/雙指縮放。桌機左右、手機上下。旋轉和拖曳不會扣失誤；拖曳或點選起算時間，點錯5次重設進度與時間。可從視角控制列左右轉動、縮放、重設視角，亦可用鍵盤WASD移動準星、Enter點選。

Three.js程式與MIT授權包含在 `vendor/`，不依賴外部CDN。沿用既有四季小鎮的Three.js與Canvas相容渲染方式，但不改動原網站。WebGL無法使用時改用Canvas投影同一組3D幾何。僅互動或調整尺寸時重繪，像素比例上限1.4、陰影512，以減少手機負擔。

封面為AI生成的概念圖，實際關卡使用程式建立的可旋轉模型。使用本機HTTP服務測試ES modules；單純file網址可能無法執行立體關卡。

```sh
node --test test-room-3d.mjs
```


## 公開關卡 API

串接文件：https://room.tooooodayistheday.com/api-docs.html

執行 `python website_seo.py .` 會同步呼叫 `build_api.py`，從走廊的已發布關卡匯出 `api/v1/rooms.json`、單關 JSON、latest 與分類。僅匯出公開介紹與規則，不含答案或玩家資料。獨立重建：`python build_api.py`；驗證：`python test-api.py`。靜態版無金鑰、分頁與即時查詢。
