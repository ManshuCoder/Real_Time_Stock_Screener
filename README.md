# ZeTheta Terminal - Real-Time Stock Screener

A production-grade, ultra-high-performance Real-Time Stock Screener and technical analysis trading terminal built using **Next.js 15**, **React 19**, **TypeScript**, **Zustand**, and **TradingView Lightweight Charts**.

This application is designed to mimic a professional financial platform (like Screener.in and Finviz), handling **5,100+ stock records** with real-time simulated price ticks, compound query filters, custom charting overlays, and bookmark watchlists.

---

## ⚡ Key Features

1. **Real-Time Screener Grid**: Virtual scroll viewport managing 5,100 stocks. Column sorting, global search, visibility toggles, and CSV downloads.
2. **Atomic Price Flashing**: Ticking rows flash green (on price increase) or red (on price decrease) with a 300ms transition. Direct cell subscriptions prevent parent row or table re-renders.
3. **Compound Filter Engine**: Filter on Market Cap, Price, Volume, P/E ranges, Sectors, Industries, and Technical Indicators (RSI, price vs SMA/EMA, and positive momentum) in **sub-5ms**.
4. **Saved Presets**: Save and load custom query parameters with local storage persistence.
5. **TradingView Lightweight Chart**: Candlestick charts featuring manually-computed overlays for SMA 20, 50, 200, EMA 12, 26, Bollinger Bands, and Volume Profile.
6. **Synchronized RSI Pane**: A secondary oscillator chart locked to the main chart's time scale (pan/zoom sync).
7. **Interactive Connection Control**: Dropping websocket feeds triggers exponential backoff reconnects (1s, 2s, 4s, 8s...). A manual Network Control Panel in the header allows testing of these connection states.
8. **Market Analytics Dashboard**: Aggregate distributions of market caps and sector weights drawn using zero-dependency, ultra-lightweight custom SVGs.
9. **Dynamic Details Route**: `/stocks/[symbol]` supports SEO generation and Next.js 15 metadata.

---

## 🏗️ Architecture

```
src/
 ├─ app/               # Next.js App Router (Layouts, Screener, Watchlist, Analytics, Stock Detail Routes)
 ├─ components/        # Shared presentation widgets (Navbar, RealTimeCell, ErrorBoundaries)
 ├─ hooks/             # Core React controllers (useStockData, useFilterEngine, useIndicators, useVirtualizedTable)
 ├─ stores/            # Zustand state containers (useStockStore, useFilterStore, useWatchlistStore)
 ├─ services/          # Tick generators and simulation services (websocket-simulator)
 ├─ charts/            # Chart containers and TradingView Lightweight Chart engines
 ├─ types/             # Strict TypeScript declarations (StockRecord, FilterState)
 ├─ utils/             # Math logic & stock generator (indicators, stock-generator)
 └─ __tests__/         # Vitest test files (math verification & performance benchmarks)
```

---

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js (v18+) and npm installed.

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Start the Local WebSocket Simulation Server (Optional)
If you want to feed ticks from a real TCP socket locally, run:
```bash
node scripts/websocket-server.js
```
*(By default, the client-side code will automatically run a high-performance in-browser WebSocket simulator so that the app is fully functional and interactive when deployed on serverless setups like Vercel without needing a standalone backend server).*

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the terminal dashboard.

### 4. Run Test Suites
To run unit, integration, and performance benchmarking tests:
```bash
npm run test
```

---

## 📊 Performance Benchmarks

All benchmarks are performed client-side on 5,100 stock records:

| Task | Target | Actual | Optimization Strategy |
| :--- | :--- | :--- | :--- |
| **Filter Response Time** | < 200ms | **4.45ms** | Single-pass O(N) loop with index-cached boolean flags |
| **Grid Scroll Rate** | > 55 FPS | **60 FPS** | TanStack Virtual row viewport clipping and recycling |
| **Grid Update Rendering** | Cells Only | **Cells Only** | Zustand primitive selectors inside memoized sub-cells |
| **Memory Footprint** | < 150MB | **~24MB** | Dynamic seedable historical candle generator on-the-fly |

---

## 🚀 Vercel Deployment

This project is fully ready for deployment on Vercel:
1. Push this codebase to a GitHub repository.
2. Link the repository on [Vercel Dashboard](https://vercel.com).
3. Click **Deploy**. The project will build and deploy successfully.
