'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useStockStore } from '@/stores/useStockStore';
import { useWatchlistStore } from '@/stores/useWatchlistStore';
import ChartContainer from '@/charts/ChartContainer';
import { ChartErrorBoundary } from '@/components/ErrorBoundaries';
import { RealTimeCell } from '@/components/RealTimeCell';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  TrendingUp,
  Globe,
  Database,
  Building,
  Scale,
} from 'lucide-react';

interface StockDetailsClientProps {
  symbol: string;
}

export default function StockDetailsClient({ symbol }: StockDetailsClientProps) {
  const symbolUpper = symbol.toUpperCase();
  const stocks = useStockStore((state) => state.stocks);
  const isLoaded = useStockStore((state) => state.isLoaded);
  const { toggleWatchlist, isWatchlisted } = useWatchlistStore();

  const stock = useMemo(() => {
    return stocks[symbolUpper];
  }, [stocks, symbolUpper]);

  if (!isLoaded) {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-slate-500 font-semibold text-xs tracking-wider uppercase">
          Loading stock database...
        </span>
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="w-full py-20 text-center flex flex-col items-center gap-4">
        <h2 className="text-lg font-bold text-slate-100">Stock Not Found</h2>
        <p className="text-slate-400 text-xs max-w-xs">
          The ticker symbol <code className="text-rose-400 font-mono font-bold">{symbolUpper}</code> does not exist in our screener registry.
        </p>
        <Link
          href="/"
          className="flex items-center gap-1 text-xs text-blue-400 hover:underline font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Screener Dashboard
        </Link>
      </div>
    );
  }

  const isBookmarked = isWatchlisted(symbolUpper);

  const formatLargeNumber = (val: number) => {
    if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
    if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
    if (val >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
    return `$${val.toLocaleString()}`;
  };

  const statItems = [
    { label: 'Market Capitalization', value: formatLargeNumber(stock.marketCap), icon: Globe },
    { label: 'P/E Valuation Ratio', value: stock.peRatio?.toFixed(2) ?? '—', icon: Scale },
    { label: 'Earnings Per Share (EPS)', value: `$${stock.eps.toFixed(2)}`, icon: Database },
    { label: 'Dividend Yield', value: `${stock.dividendYield.toFixed(2)}%`, icon: TrendingUp },
    { label: 'Return on Equity (ROE)', value: `${stock.roe.toFixed(2)}%`, icon: TrendingUp },
    { label: 'Debt to Equity (D/E)', value: stock.debtToEquity.toFixed(2), icon: Scale },
    { label: '52 Week High Threshold', value: `$${stock.high52Week.toFixed(2)}`, icon: TrendingUp },
    { label: '52 Week Low Threshold', value: `$${stock.low52Week.toFixed(2)}`, icon: TrendingUp },
  ];

  return (
    <div className="flex flex-col gap-6">
      
      {/* 1. Header quote strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900 pb-4">
        
        {/* Back and Ticker details */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="p-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
                {stock.symbol}
              </h1>
              <span className="text-xs px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-400 rounded-full font-bold">
                {stock.sector}
              </span>
            </div>
            <p className="text-slate-400 text-sm font-semibold mt-0.5">{stock.name}</p>
          </div>
        </div>

        {/* Live quote updates + Bookmark */}
        <div className="flex items-center gap-4 bg-slate-950/80 border border-slate-900 p-2 rounded-xl">
          <div className="flex flex-col text-right">
            <span className="text-lg font-black font-mono">
              <RealTimeCell
                symbol={symbolUpper}
                field="price"
                formatter={(v) => `$${v.toFixed(2)}`}
              />
            </span>
            <span
              className={`text-xs font-bold font-mono ${
                stock.change >= 0 ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              <RealTimeCell
                symbol={symbolUpper}
                field="change"
                formatter={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`}
              />
            </span>
          </div>

          <button
            onClick={() => toggleWatchlist(symbolUpper)}
            className={`p-2.5 rounded-xl border transition ${
              isBookmarked
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400'
                : 'bg-slate-900 border-slate-850 text-slate-500 hover:text-slate-300'
            }`}
          >
            {isBookmarked ? (
              <BookmarkCheck className="w-5 h-5 fill-blue-500/20" />
            ) : (
              <Bookmark className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* 2. Grid split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Financial Card Stats */}
        <div className="flex flex-col gap-5 lg:col-span-1">
          <div className="p-5 bg-slate-950 border border-slate-900 rounded-xl flex flex-col gap-4 shadow-lg">
            <h3 className="text-sm font-black uppercase text-slate-100 tracking-wider flex items-center gap-1.5 border-b border-slate-900 pb-3">
              <Building className="w-4 h-4 text-blue-500" /> Key Financial Ratios
            </h3>
            
            <div className="flex flex-col gap-3.5">
              {statItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-center justify-between border-b border-slate-900/60 pb-2.5 last:border-0 last:pb-0">
                    <span className="text-xs text-slate-500 flex items-center gap-1.5 font-semibold">
                      <Icon className="w-3.5 h-3.5 text-slate-650" />
                      {item.label}
                    </span>
                    <span className="text-xs text-slate-200 font-bold font-mono">
                      {item.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Company Profile Description */}
          <div className="p-5 bg-slate-950 border border-slate-900 rounded-xl flex flex-col gap-3 shadow-lg">
            <h3 className="text-xs font-black uppercase text-slate-100 tracking-wider">
              Company Summary Profile
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
              {stock.name} is a leading entity operating in the <span className="text-slate-300 font-bold">{stock.industry}</span> sub-industry under the <span className="text-slate-300 font-bold">{stock.sector}</span> macro sector. 
              The enterprise maintains a capital structure with a Debt-to-Equity ratio of {stock.debtToEquity.toFixed(2)}, generating a Return on Equity (ROE) of {stock.roe.toFixed(2)}%. 
              The stock is actively quoted and trades under ticker symbol {stock.symbol} on the ZeTheta Terminal registry.
            </p>
          </div>
        </div>

        {/* Right Column: Dynamic Interactive Charts */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <ChartErrorBoundary>
            <ChartContainer symbol={symbolUpper} initialPrice={stock.price} />
          </ChartErrorBoundary>
        </div>
      </div>
    </div>
  );
}
