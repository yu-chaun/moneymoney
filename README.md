# 定期定額 vs 單筆投入回測儀表板（Cloudflare Workers 版）

```
.
├── wrangler.jsonc     # Cloudflare 設定（name 要和專案名稱一致）
├── src/worker.js      # /api/price：代理 Yahoo Finance
└── public/
    ├── dca.html
    └── _headers
```

Cloudflare 專案設定：Build command 留空，Deploy command 用預設的 `npx wrangler deploy`。
部署後開 `https://<專案名>.<帳號>.workers.dev/dca.html`。
本機測試：`npx wrangler dev`。
