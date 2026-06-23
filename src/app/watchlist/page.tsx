'use client';

import React from 'react';
import StockTable from '@/features/screener/StockTable';
import { GridErrorBoundary } from '@/components/ErrorBoundaries';
import { Bookmark } from 'lucide-react';

export default function WatchlistPage() {
  return (
    <div className="flex flex-col gap-6">
      
      {/* Page Header */}
      <div className="flex items-center gap-2 border-b border-slate-900 pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/10 text-blue-400 border border-blue-500/20">
          <Bookmark className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-black text-slate-100 tracking-wide uppercase">
            Personal Watchlist
          </h1>
          <p className="text-xs text-slate-500 font-semibold mt-0.5">
            Monitor prices, indicators, and metrics for your bookmarked stocks in real-time.
          </p>
        </div>
      </div>

      {/* Watchlist Virtual Table */}
      <GridErrorBoundary>
        <StockTable watchlistOnly={true} />
      </GridErrorBoundary>

    </div>
  );
}
