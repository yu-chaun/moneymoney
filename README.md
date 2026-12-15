# 定期定額 vs 單筆投入回測儀表板（Cloudflare Workers 版）

輸入股票或 ETF 代號，用 Yahoo Finance 的月調整收盤價，比較同樣總投入金額下「每月定期定額」與「第一天單筆投入」的年化報酬與資產走勢。

## 功能

- 定期定額與單筆投入回測：期末資產、年化報酬（定期定額以 IRR 計算）、滾動視窗勝率
- 資產價值走勢圖（可查看每月數字）
- 未來預測：蒙地卡羅模擬 2,000 條路徑（歷史重抽樣或自訂年化報酬）
- 熱門標的排行榜：同一期間與金額下各標的的定期定額年化報酬
- 下載 CSV（價格與每月資產），可在 Excel 驗算
- 分享連結（設定會寫進網址參數）、多種佈景主題

## 專案結構

```
.
├── wrangler.jsonc     # Cloudflare 設定（name 要和 Worker 專案名稱一致）
├── worker.js          # /api/price：代理 Yahoo Finance 並快取
└── public/
    ├── index.html     # 儀表板頁面（HTML/CSS/JS 單檔）
    └── _headers       # 安全標頭
```

## 部署

Cloudflare 專案設定：Build command 留空，Deploy command 用預設的 `npx wrangler deploy`。

部署後開啟 `https://<專案名>.<帳號>.workers.dev/` 即可使用（首頁就是儀表板，不需要加檔名）。

注意：`wrangler.jsonc` 裡的 `name` 目前是 `dca-dashboard`，要和 Cloudflare 上實際的 Worker 專案名稱一致，不一樣就改成專案實際名稱。

## 本機測試

```bash
npx wrangler dev
```

直接用瀏覽器開啟 `public/index.html` 也可以看版面，但沒有 `/api/price` 時會改用隨機產生的示範資料，畫面上會有提示。

## 資料說明

股價來自 Yahoo Finance 非官方介面（月調整收盤價，含股息再投入），可能延遲或缺漏；未計手續費、稅與匯率。過去績效不代表未來，本工具為課程專案，不是投資建議。
