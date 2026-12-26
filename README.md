# StockAI · NSE AI Trading UI

React dashboard for the `nse-ai-trading` Spring Boot backend.

Repository: [https://github.com/Ravindranadhmamillapalli/nse-ai-trading-fe.git](https://github.com/Ravindranadhmamillapalli/nse-ai-trading-fe.git)

## Screens

- Dashboard, market overview, watchlist, screener, AI signals
- Stock workspace: chart, technicals, prediction, paper order, profile
- Portfolio, P&L, performance, orders, sectors
- News, backtest, reports, settings, about

## Run

```bash
npm install
npm run dev
```

The Vite dev server proxies `/api` to `https://nse-ai-trading-b3jv.onrender.com`.

Open [http://localhost:5173](http://localhost:5173).

On Vercel, `vercel.json` rewrites `/api/*` to the same Render API.

Optional: set `VITE_API_BASE` or `VITE_PROXY_TARGET` to use a different API host.
