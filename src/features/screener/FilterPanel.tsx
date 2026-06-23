'use client';

import React, { useState, useMemo } from 'react';
import { useStockStore } from '@/stores/useStockStore';
import { useFilterStore } from '@/stores/useFilterStore';
import { useFilterEngine } from '@/hooks/useFilterEngine';
import {
  SlidersHorizontal,
  X,
  Plus,
  Trash2,
  FolderOpen,
  Check,
  ChevronDown,
  TrendingUp,
} from 'lucide-react';

export default function FilterPanel() {
  const { stocks, isLoaded } = useStockStore();
  const { filters, activeChips, clearAllFilters } = useFilterEngine();
  const {
    presets,
    setNumericRange,
    toggleSector,
    toggleIndustry,
    toggleBooleanFilter,
    savePreset,
    loadPreset,
  } = useFilterStore();

  // Preset saving state
  const [newPresetName, setNewPresetName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [sectorOpen, setSectorOpen] = useState(false);
  const [industryOpen, setIndustryOpen] = useState(false);

  // Dynamically extract unique sectors and industries from the stocks database
  const { sectors, industries } = useMemo(() => {
    if (!isLoaded) return { sectors: [], industries: [] };
    const sectorSet = new Set<string>();
    const industrySet = new Set<string>();

    Object.values(stocks).forEach((s) => {
      if (s.sector) sectorSet.add(s.sector);
      if (s.industry) industrySet.add(s.industry);
    });

    return {
      sectors: Array.from(sectorSet).sort(),
      industries: Array.from(industrySet).sort(),
    };
  }, [stocks, isLoaded]);

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) return;
    savePreset(newPresetName.trim());
    setNewPresetName('');
    setShowSaveDialog(false);
  };

  const formatLargeNumber = (val: number | null) => {
    if (val === null) return '';
    return val.toString();
  };

  return (
    <div className="flex flex-col gap-4 p-5 bg-slate-950 border border-slate-900 rounded-xl shadow-lg">
      
      {/* Search and Preset Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900 pb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-blue-500" />
          <h2 className="text-base font-bold tracking-wide text-slate-100 uppercase">
            Compound Filter Engine
          </h2>
        </div>

        {/* Presets loader / saver */}
        <div className="flex items-center gap-3">
          {presets.length > 0 && (
            <div className="relative flex items-center">
              <span className="text-xs text-slate-500 mr-2 flex items-center gap-1 font-semibold">
                <FolderOpen className="w-3.5 h-3.5" /> Load Preset:
              </span>
              <select
                onChange={(e) => {
                  if (e.target.value) loadPreset(e.target.value);
                  e.target.value = ''; // Reset select
                }}
                className="bg-slate-900 border border-slate-800 text-slate-300 rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none focus:border-blue-500"
              >
                <option value="">-- Choose Preset --</option>
                {presets.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={() => setShowSaveDialog(!showSaveDialog)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600 border border-blue-500/30 hover:border-blue-500 text-blue-400 hover:text-white font-semibold rounded-lg text-xs transition"
          >
            <Plus className="w-3.5 h-3.5" /> Save Current Presets
          </button>
        </div>
      </div>

      {/* Preset Dialog Overlay */}
      {showSaveDialog && (
        <form onSubmit={handleSavePreset} className="flex items-center gap-2 p-3 bg-slate-900 border border-slate-800 rounded-lg animate-fadeIn">
          <input
            type="text"
            placeholder="Preset Name (e.g. Value Growth)"
            value={newPresetName}
            onChange={(e) => setNewPresetName(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500"
            required
            autoFocus
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-xs flex items-center gap-1 transition"
          >
            <Check className="w-3.5 h-3.5" /> Save
          </button>
          <button
            type="button"
            onClick={() => setShowSaveDialog(false)}
            className="p-1.5 text-slate-400 hover:bg-slate-800 rounded-lg transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </form>
      )}

      {/* Numeric and Dropdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Market Cap Range (in Millions/Billions represented as raw numbers) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-slate-400 font-bold tracking-wide uppercase">
            Market Cap ($)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min cap"
              value={formatLargeNumber(filters.marketCap.min)}
              onChange={(e) =>
                setNumericRange(
                  'marketCap',
                  e.target.value ? parseInt(e.target.value, 10) : null,
                  filters.marketCap.max
                )
              }
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
            <span className="text-slate-600 text-xs font-bold">—</span>
            <input
              type="number"
              placeholder="Max cap"
              value={formatLargeNumber(filters.marketCap.max)}
              onChange={(e) =>
                setNumericRange(
                  'marketCap',
                  filters.marketCap.min,
                  e.target.value ? parseInt(e.target.value, 10) : null
                )
              }
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Price Range */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-slate-400 font-bold tracking-wide uppercase">
            Price ($)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min price"
              value={formatLargeNumber(filters.price.min)}
              onChange={(e) =>
                setNumericRange(
                  'price',
                  e.target.value ? parseFloat(e.target.value) : null,
                  filters.price.max
                )
              }
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
            <span className="text-slate-600 text-xs font-bold">—</span>
            <input
              type="number"
              placeholder="Max price"
              value={formatLargeNumber(filters.price.max)}
              onChange={(e) =>
                setNumericRange(
                  'price',
                  filters.price.min,
                  e.target.value ? parseFloat(e.target.value) : null
                )
              }
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Volume Range */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-slate-400 font-bold tracking-wide uppercase">
            Volume (Shares)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min vol"
              value={formatLargeNumber(filters.volume.min)}
              onChange={(e) =>
                setNumericRange(
                  'volume',
                  e.target.value ? parseInt(e.target.value, 10) : null,
                  filters.volume.max
                )
              }
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
            <span className="text-slate-600 text-xs font-bold">—</span>
            <input
              type="number"
              placeholder="Max vol"
              value={formatLargeNumber(filters.volume.max)}
              onChange={(e) =>
                setNumericRange(
                  'volume',
                  filters.volume.min,
                  e.target.value ? parseInt(e.target.value, 10) : null
                )
              }
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* PE Ratio Range */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-slate-400 font-bold tracking-wide uppercase">
            P/E Ratio
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.1"
              placeholder="Min P/E"
              value={formatLargeNumber(filters.peRatio.min)}
              onChange={(e) =>
                setNumericRange(
                  'peRatio',
                  e.target.value ? parseFloat(e.target.value) : null,
                  filters.peRatio.max
                )
              }
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
            <span className="text-slate-600 text-xs font-bold">—</span>
            <input
              type="number"
              step="0.1"
              placeholder="Max P/E"
              value={formatLargeNumber(filters.peRatio.max)}
              onChange={(e) =>
                setNumericRange(
                  'peRatio',
                  filters.peRatio.min,
                  e.target.value ? parseFloat(e.target.value) : null
                )
              }
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Sector & Industry dropdown selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Sector Multi-select */}
        <div className="relative">
          <label className="text-xs text-slate-400 font-bold tracking-wide uppercase block mb-1.5">
            Sectors ({filters.sectors.length} selected)
          </label>
          <button
            type="button"
            onClick={() => setSectorOpen(!sectorOpen)}
            className="w-full flex items-center justify-between bg-slate-900 border border-slate-800 rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-300 focus:outline-none focus:border-blue-500"
          >
            <span>
              {filters.sectors.length === 0
                ? 'All Sectors'
                : filters.sectors.length === 1
                ? filters.sectors[0]
                : `${filters.sectors.length} SectorsSelected`}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>
          
          {sectorOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setSectorOpen(false)} />
              <div className="absolute left-0 mt-1 w-full max-h-56 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950 p-1 shadow-2xl z-20">
                {sectors.map((sec) => (
                  <label
                    key={sec}
                    className="flex items-center gap-2.5 rounded-md px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-900 cursor-pointer transition select-none"
                  >
                    <input
                      type="checkbox"
                      checked={filters.sectors.includes(sec)}
                      onChange={() => toggleSector(sec)}
                      className="rounded border-slate-800 text-blue-600 focus:ring-blue-600 bg-slate-900 h-3.5 w-3.5"
                    />
                    {sec}
                  </label>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Industry Multi-select */}
        <div className="relative">
          <label className="text-xs text-slate-400 font-bold tracking-wide uppercase block mb-1.5">
            Industries ({filters.industries.length} selected)
          </label>
          <button
            type="button"
            onClick={() => setIndustryOpen(!industryOpen)}
            className="w-full flex items-center justify-between bg-slate-900 border border-slate-800 rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-300 focus:outline-none focus:border-blue-500"
          >
            <span>
              {filters.industries.length === 0
                ? 'All Industries'
                : filters.industries.length === 1
                ? filters.industries[0]
                : `${filters.industries.length} IndustriesSelected`}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {industryOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setIndustryOpen(false)} />
              <div className="absolute left-0 mt-1 w-full max-h-56 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950 p-1 shadow-2xl z-20">
                {industries.map((ind) => (
                  <label
                    key={ind}
                    className="flex items-center gap-2.5 rounded-md px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-900 cursor-pointer transition select-none"
                  >
                    <input
                      type="checkbox"
                      checked={filters.industries.includes(ind)}
                      onChange={() => toggleIndustry(ind)}
                      className="rounded border-slate-800 text-blue-600 focus:ring-blue-600 bg-slate-900 h-3.5 w-3.5"
                    />
                    {ind}
                  </label>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Technical Boolean Switches */}
      <div className="flex flex-col gap-2 border-t border-slate-900 pt-3">
        <span className="text-xs text-slate-400 font-bold tracking-wide uppercase mb-1">
          Technical Analysis Indicators
        </span>
        <div className="flex flex-wrap gap-2.5">
          {[
            { key: 'rsiOver70', label: 'RSI > 70 (Overbought)' },
            { key: 'rsiUnder30', label: 'RSI < 30 (Oversold)' },
            { key: 'aboveSma50', label: 'Price > SMA50' },
            { key: 'aboveSma200', label: 'Price > SMA200' },
            { key: 'positiveMomentum', label: 'Positive Momentum' },
          ].map((item) => {
            const key = item.key as 'rsiOver70' | 'rsiUnder30' | 'aboveSma50' | 'aboveSma200' | 'positiveMomentum';
            const active = filters[key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleBooleanFilter(key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                  active
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-slate-905 border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Filter Chips and Reset Controls */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-900 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500 font-bold mr-1">Active Filters:</span>
            {activeChips.map((chip) => (
              <span
                key={chip.id}
                className="flex items-center gap-1 px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-300 rounded-full text-xs font-medium"
              >
                {chip.label}
                <button
                  onClick={chip.clear}
                  className="p-0.5 rounded-full hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition"
                  title="Remove filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <button
            onClick={clearAllFilters}
            className="flex items-center gap-1 text-xs text-rose-500 hover:text-rose-400 font-bold transition"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}
