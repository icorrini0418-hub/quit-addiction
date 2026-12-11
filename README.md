# 癮退散 Quit Addiction

以 HTML、CSS 與原生 JavaScript 建置的健康習慣管理 App，提供戒菸、戒酒與戒毒三個核心模組。使用者資料儲存在目前瀏覽器的 LocalStorage，不需要後端或付費 API。

## 本機使用

直接以瀏覽器開啟 `index.html`，或在專案資料夾執行：

```bash
python3 -m http.server 8000
```

接著開啟 `http://localhost:8000`。進度頁優先使用 Chart.js；無法載入 CDN 時會改以內建 SVG 圖表呈現。

## 部署到 GitHub Pages

1. 將 `index.html`、`style.css`、`script.js` 與本說明檔放在 GitHub Repository 根目錄。
2. 在 Repository 開啟 **Settings → Pages**。
3. 在 **Build and deployment** 選擇 **Deploy from a branch**。
4. 選擇要部署的分支（例如 `main`）及資料夾 **/(root)**，按 **Save**。
5. 等待 GitHub Pages 部署完成，使用 Pages 設定頁顯示的網址開啟 App。

網站不需要建置步驟。Chart.js 從 jsDelivr 載入；即使 CDN 無法連線，進度圖表仍會以本地 SVG 顯示。Google 字型不是必要依賴。

## 資料與健康提醒

- 目標、打卡、積分、夢想基金、支持者與紀錄保存在單一瀏覽器的 LocalStorage。
- 戒菸、戒酒及戒毒為三個核心追蹤模組；飲酒上限是個人追蹤提醒，並非安全飲酒保證。
- 清除瀏覽器網站資料或使用其他裝置，不會同步這些資料。
- 酒精或藥物依賴者請勿自行突然停用，應先由醫療人員評估；急症請撥 119。
- 健康知識僅供一般參考，不取代專業醫療建議。
