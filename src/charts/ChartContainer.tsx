'use client';

import dynamic from 'next/dynamic';
import React from 'react';

// Dynamically import the StockChart component with Server-Side Rendering disabled.
// This is critical since TradingView Lightweight Charts requires browser API (window, document, canvas).
const StockChart = dynamic(() => import('./StockChart'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[540px] bg-slate-950 border border-slate-900 rounded-xl animate-pulse flex flex-col items-center justify-center gap-4">
      {/* Loading Skeleton */}
      <div className="flex gap-2">
        <div className="w-12 h-6 bg-slate-800 rounded"></div>
        <div className="w-12 h-6 bg-slate-800 rounded"></div>
        <div className="w-12 h-6 bg-slate-800 rounded"></div>
      </div>
      <div className="w-[90%] h-[350px] bg-slate-900 rounded-lg flex items-end justify-between p-4">
        {/* Mock Chart Bars */}
        <div className="w-4 h-[40%] bg-slate-800 rounded-t"></div>
        <div className="w-4 h-[60%] bg-slate-800 rounded-t"></div>
        <div className="w-4 h-[30%] bg-slate-800 rounded-t"></div>
        <div className="w-4 h-[80%] bg-slate-800 rounded-t"></div>
        <div className="w-4 h-[50%] bg-slate-800 rounded-t"></div>
        <div className="w-4 h-[70%] bg-slate-800 rounded-t"></div>
        <div className="w-4 h-[45%] bg-slate-800 rounded-t"></div>
        <div className="w-4 h-[90%] bg-slate-800 rounded-t"></div>
      </div>
      <span className="text-slate-500 font-bold text-xs uppercase tracking-widest animate-bounce">
        Loading Trading Terminal Charts...
      </span>
    </div>
  ),
});

interface ChartContainerProps {
  symbol: string;
  initialPrice: number;
}

export default function ChartContainer({ symbol, initialPrice }: ChartContainerProps) {
  return (
    <div className="w-full min-h-[540px]">
      <StockChart symbol={symbol} initialPrice={initialPrice} />
    </div>
  );
}
