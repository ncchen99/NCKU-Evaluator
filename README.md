<div align="center">

<img src="assets/images/icons/app128.png" width="88" alt="NCKU Evaluator 圖示">

# NCKU Evaluator

在成大選課系統的課程列表上，直接顯示 NCKU Hub 的課程評價和 UR School 的老師評分。

[![最新版本](https://img.shields.io/github/v/release/ncchen99/NCKU-Evaluator?label=%E6%9C%80%E6%96%B0%E7%89%88%E6%9C%AC&color=2ea44f)](https://github.com/ncchen99/NCKU-Evaluator/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
![Chrome Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)

[安裝](#安裝) · [畫面說明](#畫面說明) · [資料來源](#資料來源) · [參與開發](#參與開發) · [致謝](#致謝)

</div>

<br>

![裝好之後的成大課程列表，每門課下方有收穫、涼度、甜度，老師名字旁邊有評分](docs/images/demo-course-list.png)

## 安裝

擴充功能還沒上架 Chrome 線上應用程式商店，要用「載入未封裝項目」的方式安裝，整個過程大約一分鐘。

### 1. 下載最新版

到 [Releases 頁面](https://github.com/ncchen99/NCKU-Evaluator/releases/latest)，在 Assets 底下下載 `NCKU-Evaluator-v*.zip`。

![Releases 頁面的 Assets 區塊，框起來的是要下載的 zip 檔](docs/images/install-1-download.png)

### 2. 解壓縮

解壓縮後會得到一個 `NCKU-Evaluator` 資料夾，裡面有 `manifest.json`。把資料夾放在不會被清掉的地方（例如「文件」），Chrome 之後每次啟動都會從這個資料夾讀取，刪掉就不能用了。

### 3. 開啟開發人員模式

在網址列輸入 `chrome://extensions` 後按 Enter（GitHub 上的 `chrome://` 連結點了不會開，要自己貼到網址列）。打開右上角的「開發人員模式」，左上角就會出現「載入未封裝項目」。

![擴充功能頁面，標示 1 是開發人員模式開關，標示 2 是載入未封裝項目按鈕](docs/images/install-3-developer-mode.png)

### 4. 載入資料夾

按「載入未封裝項目」，選第 2 步解壓縮出來的 `NCKU-Evaluator` 資料夾。要選的是裡面有 `manifest.json` 的那一層。

### 5. 確認安裝完成

擴充功能列表出現 NCKU Evaluator 就裝好了。

![擴充功能列表裡出現 NCKU Evaluator 1.2 的卡片](docs/images/install-5-loaded.png)

接著打開 [成大課程查詢](https://course.ncku.edu.tw/index.php?c=qry_all)，選一個系所，課程列表上就會出現評價。

點瀏覽器右上角的擴充功能圖示，會看到簡短的使用說明，按「前往成大課程查詢」就能直接開啟選課系統。

<img src="docs/images/popup-guide.png" width="340" alt="擴充功能的彈出視窗：使用說明、前往成大課程查詢按鈕，以及分數標籤的圖例">

### 更新到新版本

下載新版 zip，用新的 `NCKU-Evaluator` 資料夾取代舊的，再到 `chrome://extensions` 按 NCKU Evaluator 卡片上的重新載入按鈕（↻）。資料不用手動更新，擴充功能會自己抓最新版。

<details>
<summary><b>常見問題</b></summary>

<br>

**課程列表沒有出現評價**

先重新整理頁面，再到 `chrome://extensions` 確認 NCKU Evaluator 是開啟的。評價只會加在有「教師姓名」欄位的課程列表上，例如系所課程查詢的結果頁。

**某門課顯示「NCKU Hub 找不到資料」**

NCKU Hub 上沒有這門課的評分，或是課程名稱和 NCKU Hub 的紀錄對不上。為了避免把別門課的分數套錯，課名不同就不顯示。

**老師名牌只有外框、沒有分數**

UR School 沒有這位老師的資料。UR School 已經停止服務，新進老師不會有評分。

**可以用在 Edge、Brave 或其他瀏覽器嗎？**

以 Chromium 為基礎的瀏覽器大多可以，到各自的擴充功能頁面開啟開發人員模式，同樣載入 `NCKU-Evaluator` 資料夾即可。Firefox 和 Safari 目前不支援。

</details>

## 畫面說明

### 課程評價（NCKU Hub）

每門課的課名下方會顯示三個分數：

- **收穫**：修完覺得學到多少
- **涼度**：作業和考試的負擔，越高越輕鬆
- **甜度**：給分甜不甜

顏色從紅、橘、黃到綠，分數越高越綠。滑鼠移到分數上，會看到評分人數、平均和標準差，以及大家的意見是「一致」「有分歧」還是「兩極」。評分少於 5 人時會另外提醒僅供參考。

### 老師評分（UR School）

教師姓名欄裡每位老師一個名牌，旁邊的數字是 UR School 的「私心推薦」分數（滿分 5）。主負責老師排在最前面並加粗，沒有資料的老師只有外框。一門課超過 4 位老師時會收合成「+N 位」，點一下就能展開。

滑鼠移到名牌上會跳出完整評價，包括學到東西、口條好、課業壓力、給分甜度和平均成績。

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/images/demo-nckuhub-tooltip.png" alt="滑鼠移到 NCKU Hub 分數上，顯示評分人數、平均和標準差"></td>
    <td align="center" width="50%"><img src="docs/images/demo-teacher-card.png" alt="滑鼠移到老師名牌上，顯示 UR School 的完整評價"></td>
  </tr>
  <tr>
    <td align="center">NCKU Hub 評分的人數與分散程度</td>
    <td align="center">UR School 老師評價卡片</td>
  </tr>
</table>

## 資料來源

| 來源 | 內容 | 更新狀態（2026-11） |
| --- | --- | --- |
| [NCKU Hub](https://nckuhub.com) | 課程的收穫、涼度、甜度 | 由 [ncku-evaluation](https://github.com/ncchen99/ncku-evaluation/tree/data) 的爬蟲每月 1 日自動抓取當學期資料，目前是 115 學年度第 1 學期 |
| UR School | 老師的推薦度、口條、課業壓力等 | urschool.org 已在 2026 年初停止服務，資料停在 2025-06 最後一次抓到的版本，不會再更新 |

擴充功能每次開啟課程列表時會先比對資料的 SHA-256，有變動才重新下載，平常直接用瀏覽器裡的快取。

## 參與開發

歡迎開 issue 回報問題，也歡迎直接發 PR。

```bash
git clone https://github.com/ncchen99/NCKU-Evaluator.git
```

clone 下來之後照上面的[安裝步驟](#3-開啟開發人員模式)載入這個資料夾。改完程式到 `chrome://extensions` 按重新載入，再重新整理選課頁面就能看到結果。

| 檔案 | 用途 |
| --- | --- |
| `manifest.json` | 擴充功能設定，只在 `course.ncku.edu.tw` 上執行 |
| `background.js` | 下載並快取 NCKU Hub 和 UR School 的資料 |
| `content.js` | 把評分插進課程列表、處理滑鼠移上去的提示 |
| `assets/css/custom.css` | 名牌、分數標籤和提示框的樣式 |

## 致謝

謝謝兩位協助開發的貢獻者：

<table>
  <tr>
    <td align="center" width="160">
      <a href="https://github.com/wilicw">
        <img src="https://github.com/wilicw.png?size=160" width="80" alt="William Chang"><br>
        <b>William Chang</b>
      </a><br>
      <sub>@wilicw</sub>
    </td>
    <td>
      在 <a href="https://github.com/ncchen99/NCKU-Evaluator/pull/2">#2</a> 改用 JavaScript Proxy 取代 setTimeout，修好資料載入時序造成的重新整理問題。也換掉資料網域解決 CORS，並重新整理了程式碼的格式與結構。
    </td>
  </tr>
  <tr>
    <td align="center" width="160">
      <a href="https://github.com/eri24816">
        <img src="https://github.com/eri24816.png?size=160" width="80" alt="品弈 Ping-Yi Chen"><br>
        <b>品弈</b>
      </a><br>
      <sub>@eri24816</sub>
    </td>
    <td>
      在 <a href="https://github.com/ncchen99/NCKU-Evaluator/pull/1">#1</a> 最早做出一門課多位老師的支援，現在的老師名牌就是從這裡延伸出來的。
    </td>
  </tr>
</table>

也謝謝 NCKU Hub 和 UR School 的同學們長期累積的課程與老師評價，這個擴充功能只是把它們搬到選課的地方。

## 授權

以 [MIT License](LICENSE) 釋出。
