'use client';

import React, { useMemo } from 'react';
import { useStockStore } from '@/stores/useStockStore';
import { motion } from 'framer-motion';
import {
  Activity,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Percent,
  Gauge,
} from 'lucide-react';

export default function SummaryCards() {
  const { stocks, isLoaded } = useStockStore();

  const metrics = useMemo(() => {
    if (!isLoaded) {
      return {
        total: 0,
        gainers: 0,
        losers: 0,
        avgVolume: 0,
        avgPe: 0,
        breadth: 0,
      };
    }

    const stockList = Object.values(stocks);
    const total = stockList.length;

    let gainers = 0;
    let losers = 0;
    let totalVol = 0;
    let totalPe = 0;
    let peCount = 0;

    stockList.forEach((s) => {
      if (s.change > 0) gainers++;
      if (s.change < 0) losers++;
      totalVol += s.volume;
      if (s.peRatio !== null) {
        totalPe += s.peRatio;
        peCount++;
      }
    });

    const avgVolume = total > 0 ? totalVol / total : 0;
    const avgPe = peCount > 0 ? totalPe / peCount : 0;
    const breadth = gainers + losers > 0 ? (gainers / (gainers + losers)) * 100 : 50;

    return {
      total,
      gainers,
      losers,
      avgVolume,
      avgPe,
      breadth,
    };
  }, [stocks, isLoaded]);

  const cards = [
    {
      title: 'Total Stocks tracked',
      value: metrics.total.toLocaleString(),
      icon: Activity,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10 border-blue-500/20 shadow-blue-500/5',
      desc: 'Active market records',
    },
    {
      title: 'Daily Gainers',
      value: metrics.gainers.toLocaleString(),
      icon: TrendingUp,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/20 shadow-emerald-500/5',
      desc: `+${((metrics.gainers / (metrics.total || 1)) * 100).toFixed(1)}% of market`,
    },
    {
      title: 'Daily Losers',
      value: metrics.losers.toLocaleString(),
      icon: TrendingDown,
      color: 'text-rose-400',
      bgColor: 'bg-rose-500/10 border-rose-500/20 shadow-rose-500/5',
      desc: `-${((metrics.losers / (metrics.total || 1)) * 100).toFixed(1)}% of market`,
    },
    {
      title: 'Avg Trading Volume',
      value: metrics.avgVolume >= 1e6 ? `${(metrics.avgVolume / 1e6).toFixed(2)}M` : metrics.avgVolume.toLocaleString(),
      icon: BarChart3,
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10 border-cyan-500/20 shadow-cyan-500/5',
      desc: 'Shares traded per ticker',
    },
    {
      title: 'Avg Market P/E',
      value: metrics.avgPe.toFixed(2),
      icon: Percent,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20 shadow-amber-500/5',
      desc: 'Price-to-Earnings average',
    },
    {
      title: 'Market Breadth',
      value: `${metrics.breadth.toFixed(1)}%`,
      icon: Gauge,
      color: metrics.breadth >= 50 ? 'text-emerald-400' : 'text-rose-400',
      bgColor: metrics.breadth >= 50 
        ? 'bg-emerald-500/10 border-emerald-500/20 shadow-emerald-500/5' 
        : 'bg-rose-500/10 border-rose-500/20 shadow-rose-500/5',
      desc: metrics.breadth >= 50 ? 'Advancing momentum' : 'Declining momentum',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className={`flex flex-col justify-between p-4 rounded-xl border backdrop-blur-md shadow-md ${card.bgColor}`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">
                {card.title}
              </span>
              <Icon className={`w-4 h-4 ${card.color}`} />
            </div>
            <div className="flex flex-col">
              <span className="text-lg sm:text-2xl font-black text-slate-100 tracking-tight">
                {card.value}
              </span>
              <span className="text-[9px] sm:text-xs text-slate-500 mt-1 font-semibold">
                {card.desc}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
