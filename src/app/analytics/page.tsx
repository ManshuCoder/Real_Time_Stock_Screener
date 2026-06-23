'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useStockStore } from '@/stores/useStockStore';
import SummaryCards from '@/features/analytics/SummaryCards';
import { RealTimeCell } from '@/components/RealTimeCell';
import { StockRecord } from '@/types';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  PieChart,
  Grid3X3,
} from 'lucide-react';

export default function AnalyticsPage() {
  const { stocks, isLoaded } = useStockStore();

  // 1. Group and calculate statistics
  const analyticsData = useMemo(() => {
    if (!isLoaded) {
      return {
        sectorCounts: {} as Record<string, number>,
        capCounts: {
          mega: 0,  // >= 200B
          large: 0, // 10B - 200B
          mid: 0,   // 2B - 10B
          small: 0, // 300M - 2B
          micro: 0, // < 300M
        },
        topGainers: [],
        topLosers: [],
      };
    }

    const list = Object.values(stocks);

    // A. Sector counts
    const sectorCounts: Record<string, number> = {};
    
    // B. Market Cap categorization
    const capCounts = { mega: 0, large: 0, mid: 0, small: 0, micro: 0 };

    list.forEach((s) => {
      // sector
      sectorCounts[s.sector] = (sectorCounts[s.sector] || 0) + 1;

      // market cap
      if (s.marketCap >= 200e9) capCounts.mega++;
      else if (s.marketCap >= 10e9) capCounts.large++;
      else if (s.marketCap >= 2e9) capCounts.mid++;
      else if (s.marketCap >= 300e6) capCounts.small++;
      else capCounts.micro++;
    });

    // C. Top Gainers & Losers (sort full list)
    const sortedByChange = [...list].sort((a, b) => b.change - a.change);
    const topGainers = sortedByChange.slice(0, 10);
    const topLosers = sortedByChange.slice(-10).reverse(); // reverse so worst is first

    return {
      sectorCounts,
      capCounts,
      topGainers,
      topLosers,
    };
  }, [stocks, isLoaded]);

  // Sector distribution array for drawing SVG chart
  const sectorChartData = useMemo(() => {
    const entries = Object.entries(analyticsData.sectorCounts);
    const total = entries.reduce((acc, [, count]) => acc + count, 0);
    
    return entries
      .map(([name, count]) => ({
        name,
        count,
        percent: total > 0 ? (count / total) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [analyticsData]);

  // Max count for scaling sector chart
  const maxSectorCount = useMemo(() => {
    if (sectorChartData.length === 0) return 0;
    return Math.max(...sectorChartData.map((d) => d.count));
  }, [sectorChartData]);

  // Market Cap chart data array
  const capChartData = useMemo(() => {
    const c = analyticsData.capCounts;
    const total = c.mega + c.large + c.mid + c.small + c.micro;
    const items = [
      { name: 'Mega Cap (>= $200B)', count: c.mega },
      { name: 'Large Cap ($10B-$200B)', count: c.large },
      { name: 'Mid Cap ($2B-$10B)', count: c.mid },
      { name: 'Small Cap ($300M-$2B)', count: c.small },
      { name: 'Micro Cap (< $300M)', count: c.micro },
    ];
    return items.map((item) => ({
      ...item,
      percent: total > 0 ? (item.count / total) * 100 : 0,
    }));
  }, [analyticsData]);

  // Max count for scaling cap chart
  const maxCapCount = useMemo(() => {
    return Math.max(...capChartData.map((d) => d.count), 1);
  }, [capChartData]);

  if (!isLoaded) {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-slate-500 font-semibold text-xs tracking-wider uppercase">
          Loading Analytics Dashboard...
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Page Header */}
      <div className="flex items-center gap-2 border-b border-slate-900 pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/10 text-blue-400 border border-blue-500/20">
          <PieChart className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-black text-slate-100 tracking-wide uppercase">
            Market Analytics Terminal
          </h1>
          <p className="text-xs text-slate-500 font-semibold mt-0.5">
            Aggregated sector breakdowns, valuation profiles, and top intraday listing movements.
          </p>
        </div>
      </div>

      {/* 1. Real-Time Stats summary cards */}
      <SummaryCards />

      {/* 2. Distributions visual grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Sector Distribution (Custom SVG Bar Chart) */}
        <div className="p-5 bg-slate-950 border border-slate-900 rounded-xl shadow-lg flex flex-col gap-4">
          <h3 className="text-sm font-black uppercase text-slate-100 tracking-wider flex items-center gap-1.5 border-b border-slate-900 pb-3">
            <Grid3X3 className="w-4.5 h-4.5 text-blue-500" /> Sector Weight Distribution
          </h3>
          
          <div className="flex flex-col gap-3 py-2">
            {sectorChartData.map((d) => {
              const widthPct = maxSectorCount > 0 ? (d.count / maxSectorCount) * 100 : 0;
              return (
                <div key={d.name} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{d.name}</span>
                    <span className="text-slate-400 font-mono">
                      {d.count} ({d.percent.toFixed(1)}%)
                    </span>
                  </div>
                  {/* SVG Bar representation */}
                  <div className="w-full h-3 bg-slate-900/60 rounded-full overflow-hidden border border-slate-900">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${widthPct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 glow-blue"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Market Cap Distribution (Custom SVG Vertical Chart) */}
        <div className="p-5 bg-slate-950 border border-slate-900 rounded-xl shadow-lg flex flex-col gap-4">
          <h3 className="text-sm font-black uppercase text-slate-100 tracking-wider flex items-center gap-1.5 border-b border-slate-900 pb-3">
            <PieChart className="w-4.5 h-4.5 text-blue-500" /> Capitalization Categorization
          </h3>

          <div className="flex h-72 items-end justify-between gap-3 pt-6 pb-2 px-4">
            {capChartData.map((d) => {
              const heightPct = (d.count / maxCapCount) * 100;
              return (
                <div key={d.name} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  {/* Tooltip on Hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition absolute bg-slate-900 border border-slate-800 rounded-md p-1.5 text-[10px] font-mono font-bold text-slate-200 shadow-xl mb-32 z-10 translate-y-[-40px]">
                    {d.count} stocks ({d.percent.toFixed(1)}%)
                  </div>
                  
                  {/* Vertical bar */}
                  <div className="w-full bg-slate-900 border border-slate-900 rounded-t-lg overflow-hidden h-full flex items-end">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="w-full rounded-t-lg bg-gradient-to-t from-indigo-600 via-blue-500 to-blue-400 shadow-lg"
                    />
                  </div>
                  
                  {/* Label */}
                  <span className="text-[10px] text-slate-500 text-center font-bold truncate max-w-[80px] tracking-tight">
                    {d.name.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="text-[10px] text-slate-500 text-center font-semibold mt-1">
            Categorized by capitalization brackets (Mega: $200B+, Large: $10B-$200B, Mid: $2B-$10B, Small: $300M-$2B, Micro: &lt;$300M)
          </div>
        </div>
      </div>

      {/* 3. Top Gainers & Losers Live Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top 10 Gainers */}
        <div className="p-5 bg-slate-950 border border-slate-900 rounded-xl shadow-lg flex flex-col gap-4">
          <h3 className="text-sm font-black uppercase text-emerald-400 tracking-wider flex items-center gap-1.5 border-b border-slate-900 pb-3">
            <TrendingUp className="w-4.5 h-4.5" /> Live Top 10 Gainers
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-300">
              <thead className="text-[10px] text-slate-500 uppercase font-bold border-b border-slate-900">
                <tr>
                  <th className="py-2.5 px-3">Ticker</th>
                  <th className="py-2.5 px-3">Company Name</th>
                  <th className="py-2.5 px-3 text-right">Price ($)</th>
                  <th className="py-2.5 px-3 text-right">Change %</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.topGainers.map((s: StockRecord) => (
                  <tr key={s.symbol} className="border-b border-slate-900/40 hover:bg-slate-900/30">
                    <td className="py-2 px-3 font-bold text-blue-400">
                      <Link href={`/stocks/${s.symbol}`} className="hover:underline">
                        {s.symbol}
                      </Link>
                    </td>
                    <td className="py-2 px-3 text-slate-350 truncate max-w-[140px]">{s.name}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold">
                      <RealTimeCell symbol={s.symbol} field="price" formatter={(v) => `$${v.toFixed(2)}`} />
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-emerald-500">
                      <RealTimeCell symbol={s.symbol} field="change" formatter={(v) => `+${v.toFixed(2)}%`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top 10 Losers */}
        <div className="p-5 bg-slate-950 border border-slate-900 rounded-xl shadow-lg flex flex-col gap-4">
          <h3 className="text-sm font-black uppercase text-rose-400 tracking-wider flex items-center gap-1.5 border-b border-slate-900 pb-3">
            <TrendingDown className="w-4.5 h-4.5" /> Live Top 10 Losers
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-300">
              <thead className="text-[10px] text-slate-500 uppercase font-bold border-b border-slate-900">
                <tr>
                  <th className="py-2.5 px-3">Ticker</th>
                  <th className="py-2.5 px-3">Company Name</th>
                  <th className="py-2.5 px-3 text-right">Price ($)</th>
                  <th className="py-2.5 px-3 text-right">Change %</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.topLosers.map((s: StockRecord) => (
                  <tr key={s.symbol} className="border-b border-slate-900/40 hover:bg-slate-900/30">
                    <td className="py-2 px-3 font-bold text-blue-400">
                      <Link href={`/stocks/${s.symbol}`} className="hover:underline">
                        {s.symbol}
                      </Link>
                    </td>
                    <td className="py-2 px-3 text-slate-350 truncate max-w-[140px]">{s.name}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold">
                      <RealTimeCell symbol={s.symbol} field="price" formatter={(v) => `$${v.toFixed(2)}`} />
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-rose-500">
                      <RealTimeCell symbol={s.symbol} field="change" formatter={(v) => `${v.toFixed(2)}%`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
