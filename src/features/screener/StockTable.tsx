'use client';

import React, { useRef, useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useStockStore } from '@/stores/useStockStore';
import { useWatchlistStore } from '@/stores/useWatchlistStore';
import { useStockData } from '@/hooks/useStockData';
import { useFilterStore } from '@/stores/useFilterStore';
import { useVirtualizedTable } from '@/hooks/useVirtualizedTable';
import { RealTimeCell } from '@/components/RealTimeCell';
import {
  Bookmark,
  BookmarkCheck,
  Search,
  Download,
  Eye,
  SlidersHorizontal,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
} from 'lucide-react';

interface StockTableProps {
  watchlistOnly?: boolean;
}

export default function StockTable({ watchlistOnly = false }: StockTableProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Zustand States
  const stocks = useStockStore((state) => state.stocks);
  const { watchlistSymbols, toggleWatchlist, isWatchlisted } = useWatchlistStore();
  const { filters, setSearch } = useFilterStore();

  // Sorting & Column Visibility State
  const [sorting, setSorting] = useState<{ id: string; desc: boolean }[]>([
    { id: 'marketCap', desc: true }, // Default sort by Market Cap descending
  ]);
  
  // Default Column Visibilities: hide some indicators initially to keep table clean
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({
    select: true,
    symbol: true,
    name: true,
    sector: true,
    industry: false,
    marketCap: true,
    price: true,
    change: true,
    volume: true,
    peRatio: true,
    eps: false,
    dividendYield: true,
    roe: false,
    debtToEquity: false,
    high52Week: false,
    low52Week: false,
    rsi: true,
    sma20: false,
    sma50: false,
    sma200: false,
    ema12: false,
    ema26: false,
    bollingerUpper: false,
    bollingerLower: false,
  });

  const [visibilityOpen, setVisibilityOpen] = useState(false);

  // 1. Get filtered & sorted symbol array
  const allSortedSymbols = useStockData(sorting);

  // If watchlist page, filter out symbols that are not bookmarked
  const tableSymbols = useMemo(() => {
    if (watchlistOnly) {
      return allSortedSymbols.filter((symbol) => watchlistSymbols.includes(symbol));
    }
    return allSortedSymbols;
  }, [allSortedSymbols, watchlistOnly, watchlistSymbols]);

  // Formatter utilities
  const formatCap = useCallback((val: number) => {
    if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
    if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
    if (val >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
    return `$${val.toLocaleString()}`;
  }, []);

  const formatVol = useCallback((val: number) => {
    if (val >= 1e6) return `${(val / 1e6).toFixed(2)}M`;
    if (val >= 1e3) return `${(val / 1e3).toFixed(1)}K`;
    return val.toLocaleString();
  }, []);

  const formatPercent = useCallback((val: number) => {
    return `${val >= 0 ? '+' : ''}${val.toFixed(2)}%`;
  }, []);

  // Columns definition mapping (compatible with TanStack columns)
  const columns = useMemo(
    () => [
      { id: 'select', header: '' },
      { id: 'symbol', header: 'Ticker', accessorKey: 'symbol' },
      { id: 'name', header: 'Company Name', accessorKey: 'name' },
      { id: 'sector', header: 'Sector', accessorKey: 'sector' },
      { id: 'industry', header: 'Industry', accessorKey: 'industry' },
      { id: 'marketCap', header: 'Market Cap', accessorKey: 'marketCap' },
      { id: 'price', header: 'Price ($)', accessorKey: 'price' },
      { id: 'change', header: 'Change %', accessorKey: 'change' },
      { id: 'volume', header: 'Volume', accessorKey: 'volume' },
      { id: 'peRatio', header: 'P/E', accessorKey: 'peRatio' },
      { id: 'eps', header: 'EPS', accessorKey: 'eps' },
      { id: 'dividendYield', header: 'Div Yield %', accessorKey: 'dividendYield' },
      { id: 'roe', header: 'ROE %', accessorKey: 'roe' },
      { id: 'debtToEquity', header: 'D/E Ratio', accessorKey: 'debtToEquity' },
      { id: 'high52Week', header: '52W High', accessorKey: 'high52Week' },
      { id: 'low52Week', header: '52W Low', accessorKey: 'low52Week' },
      { id: 'rsi', header: 'RSI (14)', accessorKey: 'rsi' },
      { id: 'sma20', header: 'SMA 20', accessorKey: 'sma20' },
      { id: 'sma50', header: 'SMA 50', accessorKey: 'sma50' },
      { id: 'sma200', header: 'SMA 200', accessorKey: 'sma200' },
      { id: 'ema12', header: 'EMA 12', accessorKey: 'ema12' },
      { id: 'ema26', header: 'EMA 26', accessorKey: 'ema26' },
      { id: 'bollingerUpper', header: 'BB Upper', accessorKey: 'bollingerUpper' },
      { id: 'bollingerLower', header: 'BB Lower', accessorKey: 'bollingerLower' },
    ],
    []
  );

  // Active visible columns computed
  const visibleHeaders = useMemo(() => {
    return columns.filter((col) => columnVisibility[col.id]);
  }, [columns, columnVisibility]);

  // Integrate virtual table hook
  const { virtualItems, totalSize } = useVirtualizedTable({
    data: tableSymbols,
    columns,
    sorting,
    onSortingChange: setSorting,
    columnVisibility,
    onColumnVisibilityChange: setColumnVisibility,
    parentRef: containerRef,
    estimateRowHeight: 46,
  });

  // Handle CSV Export
  const handleExportCSV = () => {
    if (tableSymbols.length === 0) return;
    
    // Header rows
    const headersLine = visibleHeaders
      .filter((h) => h.id !== 'select')
      .map((h) => `"${h.header}"`)
      .join(',');

    // Record rows
    const rowsLines = tableSymbols.map((symbol) => {
      const stock = stocks[symbol];
      if (!stock) return '';

      return visibleHeaders
        .filter((h) => h.id !== 'select')
        .map((h) => {
          const val = stock[h.id as keyof typeof stock];
          if (val === null || val === undefined) return '""';
          if (typeof val === 'string') return `"${val.replace(/"/g, '""')}"`;
          return val;
        })
        .join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headersLine, ...rowsLines].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${watchlistOnly ? 'watchlist' : 'screener_export'}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Sort action trigger
  const handleSort = (columnId: string) => {
    if (columnId === 'select') return;
    
    setSorting((prev) => {
      const isCurrent = prev.length > 0 && prev[0].id === columnId;
      if (!isCurrent) {
        return [{ id: columnId, desc: true }]; // default desc on first click
      }
      if (prev[0].desc) {
        return [{ id: columnId, desc: false }]; // flip to asc
      }
      return []; // clear sort
    });
  };

  const getSortIcon = (columnId: string) => {
    const activeSort = sorting.find((s) => s.id === columnId);
    if (!activeSort) return <ArrowUpDown className="w-3 h-3 text-slate-650 opacity-40 hover:opacity-100" />;
    return activeSort.desc ? (
      <ChevronDown className="w-3.5 h-3.5 text-blue-500 font-bold" />
    ) : (
      <ChevronUp className="w-3.5 h-3.5 text-blue-500 font-bold" />
    );
  };

  return (
    <div className="flex flex-col gap-4 bg-slate-950 border border-slate-900 rounded-xl p-5 shadow-lg">
      
      {/* Search and Grid Tools Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900 pb-4">
        
        {/* Quick Search */}
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search symbol or company..."
            value={filters.search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
          />
        </div>

        {/* Visibility checklist & CSV Export buttons */}
        <div className="flex items-center gap-3">
          
          {/* Column Visibility Selector dropdown */}
          <div className="relative">
            <button
              onClick={() => setVisibilityOpen(!visibilityOpen)}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 font-semibold rounded-lg text-xs transition"
            >
              <Eye className="w-4 h-4 text-blue-500" /> Toggle Columns
            </button>

            {visibilityOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setVisibilityOpen(false)} />
                <div className="absolute right-0 mt-2 w-56 max-h-72 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950 p-2 shadow-2xl z-20">
                  <div className="px-2 py-1.5 border-b border-slate-900 mb-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                      Grid Column Config
                    </span>
                  </div>
                  {columns.map((col) => {
                    if (col.id === 'select' || col.id === 'symbol') return null;
                    return (
                      <label
                        key={col.id}
                        className="flex items-center gap-2.5 rounded-md px-2 py-1 text-xs text-slate-300 hover:bg-slate-900 cursor-pointer transition select-none"
                      >
                        <input
                          type="checkbox"
                          checked={columnVisibility[col.id]}
                          onChange={() =>
                            setColumnVisibility((prev) => ({
                              ...prev,
                              [col.id]: !prev[col.id],
                            }))
                          }
                          className="rounded border-slate-800 text-blue-600 focus:ring-blue-600 bg-slate-900 h-3.5 w-3.5"
                        />
                        {col.header}
                      </label>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Export CSV button */}
          <button
            onClick={handleExportCSV}
            disabled={tableSymbols.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 font-semibold rounded-lg text-xs transition disabled:opacity-40 disabled:pointer-events-none"
          >
            <Download className="w-4 h-4 text-emerald-500" /> Export CSV
          </button>
        </div>
      </div>

      {/* Virtual Table grid container */}
      <div className="relative w-full rounded-xl border border-slate-900 bg-slate-950 overflow-hidden">
        {tableSymbols.length === 0 ? (
          <div className="w-full py-20 flex flex-col items-center justify-center gap-2 text-center">
            <SlidersHorizontal className="w-8 h-8 text-slate-700" />
            <span className="text-slate-400 font-bold text-sm">No Stock Records Found</span>
            <span className="text-xs text-slate-500 max-w-xs">
              {watchlistOnly
                ? 'Your watchlist is currently empty. Bookmark tickers from the stock screener grid.'
                : 'Try adjusting your compound search filters or preset choices.'}
            </span>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="w-full max-h-[580px] overflow-auto"
            style={{ willChange: 'transform' }}
          >
            <table className="w-full border-collapse text-left text-xs text-slate-300">
              
              {/* Sticky Headers */}
              <thead className="sticky top-0 bg-[#080d19] border-b border-slate-900 z-10">
                <tr>
                  {visibleHeaders.map((col) => {
                    const isSortable = col.id !== 'select';
                    return (
                      <th
                        key={col.id}
                        onClick={() => isSortable && handleSort(col.id)}
                        className={`p-3 font-bold tracking-wider text-slate-400 uppercase select-none ${
                          isSortable ? 'cursor-pointer hover:bg-slate-900 hover:text-white' : ''
                        }`}
                        style={{
                          width: col.id === 'select' ? '40px' : col.id === 'name' ? '220px' : '110px',
                        }}
                      >
                        <div className="flex items-center gap-1.5 justify-start">
                          <span>{col.header}</span>
                          {isSortable && getSortIcon(col.id)}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              {/* Scrollable Virtual Body */}
              <tbody
                style={{
                  height: `${totalSize}px`,
                  position: 'relative',
                }}
              >
                {virtualItems.map((virtualRow) => {
                  const symbol = tableSymbols[virtualRow.index];
                  const stock = stocks[symbol];
                  if (!stock) return null;

                  return (
                    <tr
                      key={virtualRow.key}
                      className="absolute left-0 w-full border-b border-slate-900/60 row-hover hover:bg-slate-900/40"
                      style={{
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                    >
                      {visibleHeaders.map((col) => {
                        // Bookmark Toggle cell
                        if (col.id === 'select') {
                          const bookmarked = isWatchlisted(symbol);
                          return (
                            <td key={col.id} className="p-3 align-middle text-center w-[40px]">
                              <button
                                onClick={() => toggleWatchlist(symbol)}
                                className={`transition transform active:scale-95 ${
                                  bookmarked ? 'text-blue-500' : 'text-slate-600 hover:text-slate-400'
                                }`}
                                title={bookmarked ? 'Remove Watchlist' : 'Add Watchlist'}
                              >
                                {bookmarked ? (
                                  <BookmarkCheck className="w-4 h-4 fill-blue-500/20" />
                                ) : (
                                  <Bookmark className="w-4 h-4" />
                                )}
                              </button>
                            </td>
                          );
                        }

                        // Symbol Link cell
                        if (col.id === 'symbol') {
                          return (
                            <td key={col.id} className="p-3 align-middle font-bold text-blue-400 w-[110px]">
                              <Link href={`/stocks/${symbol}`} className="hover:underline hover:text-blue-300">
                                {symbol}
                              </Link>
                            </td>
                          );
                        }

                        // Company Name Cell
                        if (col.id === 'name') {
                          return (
                            <td key={col.id} className="p-3 align-middle text-slate-200 truncate w-[220px]">
                              {stock.name}
                            </td>
                          );
                        }

                        // Static fields
                        if (col.id === 'sector' || col.id === 'industry') {
                          return (
                            <td key={col.id} className="p-3 align-middle text-slate-400 truncate w-[110px]">
                              {stock[col.id]}
                            </td>
                          );
                        }

                        // Real-Time Price
                        if (col.id === 'price') {
                          return (
                            <td key={col.id} className="p-3 align-middle text-right font-mono w-[110px]">
                              <RealTimeCell
                                symbol={symbol}
                                field="price"
                                formatter={(v) => `$${v.toFixed(2)}`}
                              />
                            </td>
                          );
                        }

                        // Real-Time Change %
                        if (col.id === 'change') {
                          const val = stock.change;
                          return (
                            <td
                              key={col.id}
                              className={`p-3 align-middle text-right font-bold font-mono w-[110px] ${
                                val >= 0 ? 'text-emerald-500' : 'text-rose-500'
                              }`}
                            >
                              <RealTimeCell
                                symbol={symbol}
                                field="change"
                                formatter={formatPercent}
                              />
                            </td>
                          );
                        }

                        // Real-Time Volume
                        if (col.id === 'volume') {
                          return (
                            <td key={col.id} className="p-3 align-middle text-right font-mono w-[110px]">
                              <RealTimeCell
                                symbol={symbol}
                                field="volume"
                                formatter={formatVol}
                              />
                            </td>
                          );
                        }

                        // Market Cap
                        if (col.id === 'marketCap') {
                          return (
                            <td key={col.id} className="p-3 align-middle text-right font-mono w-[110px]">
                              {formatCap(stock.marketCap)}
                            </td>
                          );
                        }

                        // Other fields (dividend, pe, technicals)
                        const val = stock[col.id as keyof typeof stock];
                        let content = val?.toString() ?? '—';
                        if (col.id === 'dividendYield' && typeof val === 'number') {
                          content = `${val.toFixed(2)}%`;
                        } else if (col.id === 'roe' && typeof val === 'number') {
                          content = `${val.toFixed(2)}%`;
                        } else if (col.id === 'peRatio' && typeof val === 'number') {
                          content = val.toFixed(1);
                        } else if (typeof val === 'number') {
                          content = val.toFixed(2);
                        }

                        // Enable real-time updates for indicators that update dynamically on tick
                        const realTimeIndicators = ['rsi', 'sma20', 'sma50', 'sma200', 'ema12', 'ema26', 'bollingerUpper', 'bollingerLower'];
                        if (realTimeIndicators.includes(col.id)) {
                          return (
                            <td key={col.id} className="p-3 align-middle text-right font-mono w-[110px]">
                              <RealTimeCell
                                symbol={symbol}
                                field={col.id as 'price' | 'change' | 'volume' | 'rsi' | 'sma20' | 'sma50' | 'sma200' | 'ema12' | 'ema26' | 'bollingerUpper' | 'bollingerLower'}
                                formatter={(v) => (typeof v === 'number' ? v.toFixed(2) : '—')}
                              />
                            </td>
                          );
                        }

                        return (
                          <td key={col.id} className="p-3 align-middle text-right font-mono w-[110px]">
                            {content}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Grid footer record details */}
      <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-900 pt-3">
        <span>
          Showing {tableSymbols.length.toLocaleString()} of {allSortedSymbols.length.toLocaleString()} stocks
        </span>
        <span className="font-semibold text-slate-400">
          Double-click or select column headers to sort. Click Ticker symbol to open advanced charts.
        </span>
      </div>
    </div>
  );
}
