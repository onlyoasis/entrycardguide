---
title: "越南電子簽照片尺寸（4×6 cm）與上傳報錯修復工具"
description: "檢查和裁切越南電子簽用的 4×6 cm JPEG，在瀏覽器中排查上傳錯誤並重新編碼去除元資料。"
kicker: "檢查和裁切越南電子簽用的 4×6 cm JPEG，在瀏覽器中排查上傳錯誤並重新編碼去除元資料。"
eyebrow: "照片工具 · 瀏覽器內運行"
layout: tool
date: 2026-12-09
faq:
  - q: "越南電子簽照片的尺寸是多少？"
    a: "官網要求 4×6 cm 人像照，JPG 或 JPEG，小於 2 MB。"
  - q: "怎麼處理照片含 script tag 的報錯？"
    a: "將原圖重新編碼為 JPEG，去掉嵌入的照片元資料和文本。如果官方仍拒收，請重新拍攝並使用相機原圖。"
  - q: "縮放能修復模糊照片嗎？"
    a: "縮放只改變像素尺寸。原圖模糊或官網提示畫質低時，應重新拍攝清晰照片。"
  - q: "還需要上傳護照嗎？"
    a: "需要。在單獨的上傳欄傳一張清晰的護照資料頁圖片，並核對系統讀取的欄位。"
lastmod: 2026-12-09
---

{{< photo-tool preset="vietnam-evisa-face-upload" >}}

## 越南電子簽照片要求

[越南電子簽官網](https://evisa.gov.vn/)要求上傳近期 **4×6 cm** 人像照，JPG 或 JPEG 格式，**小於 2 MB**。用白色背景，正對鏡頭，穿正裝，不戴帽子或眼鏡。護照資料頁另有上傳欄，只傳一張清晰圖片。

## 越南電子簽上傳報錯

| 提示 | 怎麼處理 |
| --- | --- |
| `photo has script tag` | 文件中的文本或元資料可能觸發攔截。先檢測原圖，再用**用下方工具裁切並純淨重編碼 →**導出新的 JPEG。 |
| `Image quality is too low` | 換清晰的相機原圖。原圖太小或失焦時，重新拍攝。 |
| `low match rate` 或 `match percentage` | 使用同一申請人的近期人像照和清晰的護照資料頁，檢查面部是否有遮擋或反光。 |
| `captured from another source` | 使用相機原圖，避免截圖或翻拍屏幕、紙質照片。 |

## 相關指南

- [越南指南](/zh-hant/vietnam/)
- [越南電子簽指南](/zh-hant/vietnam/evisa/)
- [越南電子簽填寫指南](/zh-hant/vietnam/how-to-fill/)
