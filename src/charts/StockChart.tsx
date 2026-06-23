'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import {
  createChart,
  IChartApi,
  ISeriesApi,
  ColorType,
  UTCTimestamp,
  LineStyle,
  CandlestickSeries,
  LineSeries,
  HistogramSeries,
} from 'lightweight-charts';
import { useIndicators } from '@/hooks/useIndicators';
import { generateHistoricalCandles, Candle } from '@/utils/stock-generator';
import { useStockStore } from '@/stores/useStockStore';
import { Eye, EyeOff, BarChart2 } from 'lucide-react';

interface StockChartProps {
  symbol: string;
  initialPrice: number;
}

export default function StockChart({ symbol, initialPrice }: StockChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mainChartRef = useRef<HTMLDivElement>(null);
  const rsiChartRef = useRef<HTMLDivElement>(null);

  // States
  const [timeframe, setTimeframe] = useState<string>('1D');
  const [indicatorsToggle, setIndicatorsToggle] = useState({
    sma20: true,
    sma50: true,
    sma200: false,
    ema12: false,
    ema26: false,
    bollinger: false,
    rsi: true,
    volumeProfile: true,
  });

  // 1. Generate base historical candle data
  const baseCandles = useMemo(() => {
    return generateHistoricalCandles(symbol, timeframe, initialPrice);
  }, [symbol, timeframe, initialPrice]);

  // Keep track of the active candles in state so we can apply real-time updates
  const [candles, setCandles] = useState<Candle[]>([]);

  useEffect(() => {
    setCandles(baseCandles);
  }, [baseCandles]);

  // 2. Subscribe to real-time price ticks for this specific stock
  const currentStockPrice = useStockStore(
    (state) => state.stocks[symbol]?.price
  );
  const currentStockChange = useStockStore(
    (state) => state.stocks[symbol]?.change
  );

  // Update the last candle when a real-time price tick comes in
  useEffect(() => {
    if (!currentStockPrice) return;

    setCandles((prev) => {
      if (prev.length === 0) return prev;
      const next = [...prev];
      const lastIdx = next.length - 1;
      const lastCandle = next[lastIdx];

      // Update last candle close, high, low with the new tick
      const updatedCandle = {
        ...lastCandle,
        close: currentStockPrice,
        high: Math.max(lastCandle.high, currentStockPrice),
        low: Math.min(lastCandle.low, currentStockPrice),
      };

      next[lastIdx] = updatedCandle;
      return next;
    });
  }, [currentStockPrice]);

  // Calculate technical indicators
  const computedIndicators = useIndicators(candles);

  // SVG Coordinates state for Volume Profile overlay
  const [vpCoordinates, setVpCoordinates] = useState<
    { top: number; height: number; width: number }[]
  >([]);

  // Chart References
  const mainChartApiRef = useRef<IChartApi | null>(null);
  const rsiChartApiRef = useRef<IChartApi | null>(null);

  // Series References
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  
  const sma20SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const sma50SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const sma200SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const ema12SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const ema26SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbUpperSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbMiddleSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbLowerSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  
  const rsiSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);

  // Handle building and teardown of the TradingView Charts
  useEffect(() => {
    if (!mainChartRef.current || !rsiChartRef.current) return;

    const chartWidth = mainChartRef.current.clientWidth;

    // A. Create main candlestick chart
    const mainChart = createChart(mainChartRef.current, {
      width: chartWidth,
      height: 380,
      layout: {
        background: { type: ColorType.Solid, color: '#0b0f19' },
        textColor: '#9ca3af',
      },
      grid: {
        vertLines: { color: 'rgba(31, 41, 55, 0.4)' },
        horzLines: { color: 'rgba(31, 41, 55, 0.4)' },
      },
      crosshair: {
        mode: 1, // Magnet mode
        vertLine: { labelBackgroundColor: '#1f2937' },
        horzLine: { labelBackgroundColor: '#1f2937' },
      },
      timeScale: {
        borderColor: '#1f2937',
        timeVisible: true,
      },
    });

    mainChartApiRef.current = mainChart;

    const candleSeries = mainChart.addSeries(CandlestickSeries, {
      upColor: '#10b981',
      downColor: '#ef4444',
      borderUpColor: '#10b981',
      borderDownColor: '#ef4444',
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    });
    candleSeriesRef.current = candleSeries;

    const volumeSeries = mainChart.addSeries(HistogramSeries, {
      color: '#2563eb',
      priceFormat: { type: 'volume' },
      priceScaleId: '', // Overlay style
    });
    volumeSeriesRef.current = volumeSeries;

    // Configure volume overlay scale constraints
    mainChart.priceScale('').applyOptions({
      scaleMargins: {
        top: 0.75, // Volume bars are placed at the bottom 25% of chart
        bottom: 0,
      },
    });

    // Create Line Series for Indicators
    sma20SeriesRef.current = mainChart.addSeries(LineSeries, { color: '#2563eb', lineWidth: 2, title: 'SMA 20' });
    sma50SeriesRef.current = mainChart.addSeries(LineSeries, { color: '#eab308', lineWidth: 2, title: 'SMA 50' });
    sma200SeriesRef.current = mainChart.addSeries(LineSeries, { color: '#a855f7', lineWidth: 2, title: 'SMA 200' });
    ema12SeriesRef.current = mainChart.addSeries(LineSeries, { color: '#10b981', lineWidth: 2, title: 'EMA 12' });
    ema26SeriesRef.current = mainChart.addSeries(LineSeries, { color: '#f97316', lineWidth: 2, title: 'EMA 26' });

    bbUpperSeriesRef.current = mainChart.addSeries(LineSeries, { color: '#4b5563', lineWidth: 1, lineStyle: LineStyle.Dotted, title: 'BB Upper' });
    bbMiddleSeriesRef.current = mainChart.addSeries(LineSeries, { color: '#6b7280', lineWidth: 1, title: 'BB Middle' });
    bbLowerSeriesRef.current = mainChart.addSeries(LineSeries, { color: '#4b5563', lineWidth: 1, lineStyle: LineStyle.Dotted, title: 'BB Lower' });

    // B. Create RSI secondary chart
    const rsiChart = createChart(rsiChartRef.current, {
      width: chartWidth,
      height: 120,
      layout: {
        background: { type: ColorType.Solid, color: '#0b0f19' },
        textColor: '#9ca3af',
      },
      grid: {
        vertLines: { color: 'rgba(31, 41, 55, 0.4)' },
        horzLines: { color: 'rgba(31, 41, 55, 0.4)' },
      },
      crosshair: { mode: 1 },
      timeScale: {
        borderColor: '#1f2937',
        visible: false, // Hide times on the secondary chart to look clean
      },
    });
    rsiChartApiRef.current = rsiChart;

    const rsiSeries = rsiChart.addSeries(LineSeries, {
      color: '#f43f5e',
      lineWidth: 2,
      priceScaleId: 'right',
      autoscaleInfoProvider: () => ({
        priceRange: {
          minValue: 0,
          maxValue: 100,
        },
        margins: {
          above: 0,
          below: 0,
        },
      }),
    });
    rsiSeriesRef.current = rsiSeries;

    // RSI bounds reference lines (30, 70, and 50)
    rsiSeries.createPriceLine({ price: 70, color: '#ef4444', lineWidth: 1, lineStyle: LineStyle.Dashed, axisLabelVisible: true, title: 'Overbought' });
    rsiSeries.createPriceLine({ price: 30, color: '#10b981', lineWidth: 1, lineStyle: LineStyle.Dashed, axisLabelVisible: true, title: 'Oversold' });
    rsiSeries.createPriceLine({ price: 50, color: 'rgba(75, 85, 99, 0.5)', lineWidth: 1, lineStyle: LineStyle.Dotted, axisLabelVisible: false });

    // C. Synchronize scales of both charts (zooming/dragging main zooms/drags RSI)
    let isSyncing = false;
    mainChart.timeScale().subscribeVisibleTimeRangeChange((range) => {
      if (isSyncing || !range) return;
      isSyncing = true;
      rsiChart.timeScale().setVisibleRange(range);
      isSyncing = false;
    });

    rsiChart.timeScale().subscribeVisibleTimeRangeChange((range) => {
      if (isSyncing || !range) return;
      isSyncing = true;
      mainChart.timeScale().setVisibleRange(range);
      isSyncing = false;
    });

    // Handle resizing
    const handleResize = () => {
      if (!mainChartRef.current) return;
      const width = mainChartRef.current.clientWidth;
      mainChart.resize(width, 380);
      rsiChart.resize(width, 120);
    };

    window.addEventListener('resize', handleResize);

    // Initial render sizing
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      mainChart.remove();
      rsiChart.remove();
    };
  }, []);

  // Recalculate SVG positions for Volume Profile bins
  const updateVolumeProfileCoordinates = useCallback(() => {
    if (
      !mainChartApiRef.current ||
      !candleSeriesRef.current ||
      !indicatorsToggle.volumeProfile ||
      computedIndicators.volumeProfile.length === 0
    ) {
      setVpCoordinates([]);
      return;
    }

    const bins = computedIndicators.volumeProfile;

    // Find coordinate bounds
    const maxVolume = Math.max(...bins.map((b) => b.volume));

    // Convert bin prices to pixel y-coordinates using the chart helper API
    const coords = bins.map((bin) => {
      const yCoord = candleSeriesRef.current!.priceToCoordinate(bin.price);
      const top = yCoord !== null ? yCoord - 12 : 0;
      const height = 24;
      const pct = maxVolume > 0 ? bin.volume / maxVolume : 0;
      const width = pct * 240;
      return { top, height, width };
    });

    setVpCoordinates(coords);
  }, [indicatorsToggle.volumeProfile, computedIndicators.volumeProfile]);

  // Update chart data whenever price/indicator series changes
  useEffect(() => {
    if (candles.length === 0) return;

    // 1. Format candles for Lightweight Charts
    const formattedCandles = candles.map((c) => ({
      time: c.time as unknown as UTCTimestamp,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    const formattedVolume = candles.map((c, i) => {
      const color = i > 0 && c.close >= candles[i - 1].close ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)';
      return {
        time: c.time as unknown as UTCTimestamp,
        value: c.volume,
        color,
      };
    });

    if (candleSeriesRef.current) candleSeriesRef.current.setData(formattedCandles);
    if (volumeSeriesRef.current) volumeSeriesRef.current.setData(formattedVolume);

    // 2. Render SMA/EMA lines
    const mapLineData = (arr: number[]) => {
      return candles.map((c, i) => ({
        time: c.time as unknown as UTCTimestamp,
        value: arr[i] !== undefined ? arr[i] : c.close,
      }));
    };

    if (sma20SeriesRef.current) {
      if (indicatorsToggle.sma20) {
        sma20SeriesRef.current.setData(mapLineData(computedIndicators.sma20));
      } else {
        sma20SeriesRef.current.setData([]);
      }
    }

    if (sma50SeriesRef.current) {
      if (indicatorsToggle.sma50) {
        sma50SeriesRef.current.setData(mapLineData(computedIndicators.sma50));
      } else {
        sma50SeriesRef.current.setData([]);
      }
    }

    if (sma200SeriesRef.current) {
      if (indicatorsToggle.sma200) {
        sma200SeriesRef.current.setData(mapLineData(computedIndicators.sma200));
      } else {
        sma200SeriesRef.current.setData([]);
      }
    }

    if (ema12SeriesRef.current) {
      if (indicatorsToggle.ema12) {
        ema12SeriesRef.current.setData(mapLineData(computedIndicators.ema12));
      } else {
        ema12SeriesRef.current.setData([]);
      }
    }

    if (ema26SeriesRef.current) {
      if (indicatorsToggle.ema26) {
        ema26SeriesRef.current.setData(mapLineData(computedIndicators.ema26));
      } else {
        ema26SeriesRef.current.setData([]);
      }
    }

    // 3. Bollinger Bands
    if (bbUpperSeriesRef.current && bbMiddleSeriesRef.current && bbLowerSeriesRef.current) {
      if (indicatorsToggle.bollinger) {
        bbUpperSeriesRef.current.setData(mapLineData(computedIndicators.bollinger.upper));
        bbMiddleSeriesRef.current.setData(mapLineData(computedIndicators.bollinger.middle));
        bbLowerSeriesRef.current.setData(mapLineData(computedIndicators.bollinger.lower));
      } else {
        bbUpperSeriesRef.current.setData([]);
        bbMiddleSeriesRef.current.setData([]);
        bbLowerSeriesRef.current.setData([]);
      }
    }

    // 4. RSI Oscillator
    if (rsiSeriesRef.current) {
      const rsiData = candles.map((c, i) => ({
        time: c.time as unknown as UTCTimestamp,
        value: computedIndicators.rsi[i] !== undefined ? computedIndicators.rsi[i] : 50,
      }));
      rsiSeriesRef.current.setData(rsiData);
    }

    // Update Volume Profile layout coordinate mappings
    updateVolumeProfileCoordinates();
  }, [candles, indicatorsToggle, computedIndicators, updateVolumeProfileCoordinates]);

  const toggleIndicator = (key: keyof typeof indicatorsToggle) => {
    setIndicatorsToggle((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div ref={containerRef} className="flex flex-col gap-4 w-full h-full">
      {/* Timeframe & Indicators controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-900 border border-slate-800 rounded-lg">
        {/* Timeframe selectors */}
        <div className="flex items-center gap-1.5">
          {['1D', '1W', '1M', '3M', '1Y', '5Y'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1.5 text-xs font-semibold rounded transition ${
                timeframe === tf
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>

        {/* Technical indicators togglers */}
        <div className="flex flex-wrap items-center gap-2">
          {Object.keys(indicatorsToggle).map((ind) => {
            const key = ind as keyof typeof indicatorsToggle;
            const active = indicatorsToggle[key];
            
            // Format labels
            let label = ind.toUpperCase();
            if (ind === 'bollinger') label = 'Bollinger';
            if (ind === 'volumeProfile') label = 'Vol Profile';

            return (
              <button
                key={ind}
                onClick={() => toggleIndicator(key)}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded border transition ${
                  active
                    ? 'bg-slate-800 border-blue-500 text-blue-400'
                    : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-400 hover:border-slate-700'
                }`}
              >
                {active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Terminal Screen Area */}
      <div className="relative w-full bg-[#0b0f19] border border-slate-900 rounded-xl overflow-hidden shadow-2xl">
        {/* Main Chart Container */}
        <div ref={mainChartRef} className="w-full h-[380px] relative" />

        {/* RSI Oscillator Container */}
        <div className="w-full bg-[#070b13] border-t border-slate-900 flex items-center justify-center py-1">
          <span className="text-[10px] uppercase font-bold text-rose-500/70 tracking-widest flex items-center gap-1">
            <BarChart2 className="w-3 h-3" /> RSI Oscillator (14 Period)
          </span>
        </div>
        <div ref={rsiChartRef} className="w-full h-[120px]" />

        {/* Volume Profile Overlay Rendering */}
        {indicatorsToggle.volumeProfile && vpCoordinates.length > 0 && (
          <div className="absolute top-0 left-0 w-full h-[380px] pointer-events-none z-10">
            <svg className="w-full h-full opacity-60">
              {vpCoordinates.map((coord, idx) => {
                if (coord.width <= 0) return null;
                return (
                  <rect
                    key={idx}
                    x={2}
                    y={coord.top}
                    width={coord.width}
                    height={Math.max(4, coord.height - 4)}
                    fill="rgba(37, 99, 235, 0.15)"
                    stroke="rgba(37, 99, 235, 0.4)"
                    strokeWidth={1}
                    rx={2}
                  />
                );
              })}
            </svg>
          </div>
        )}

        {/* Live quote strip overlay */}
        <div className="absolute top-3 left-3 px-3 py-1.5 bg-slate-950/80 backdrop-blur-md border border-slate-800 rounded-lg text-slate-200 z-10 flex items-center gap-3">
          <span className="font-bold text-sm tracking-wide">{symbol}</span>
          <span className="font-semibold text-sm">${currentStockPrice?.toFixed(2)}</span>
          <span
            className={`font-bold text-xs ${
              currentStockChange !== undefined && currentStockChange >= 0
                ? 'text-emerald-500'
                : 'text-red-500'
            }`}
          >
            {currentStockChange !== undefined && currentStockChange >= 0 ? '+' : ''}
            {currentStockChange?.toFixed(2)}%
          </span>
        </div>
      </div>
    </div>
  );
}
