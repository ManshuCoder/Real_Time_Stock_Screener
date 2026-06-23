import { describe, it, expect } from 'vitest';
import { generateStockDataset } from '@/utils/stock-generator';
import { filterStocks } from '@/hooks/useStockData';
import { FilterState, StockRecord } from '@/types';

describe('Screener Compound Filter Engine & Performance Benchmark', () => {
  const dataset = generateStockDataset(5000);
  const stocksMap: Record<string, StockRecord> = {};
  const symbolsList: string[] = [];

  dataset.forEach((stock) => {
    stocksMap[stock.symbol] = stock;
    symbolsList.push(stock.symbol);
  });

  const initialFilters: FilterState = {
    search: '',
    marketCap: { min: null, max: null },
    price: { min: null, max: null },
    volume: { min: null, max: null },
    peRatio: { min: null, max: null },
    sectors: [],
    industries: [],
    rsiOver70: false,
    rsiUnder30: false,
    aboveSma50: false,
    aboveSma200: false,
    positiveMomentum: false,
  };

  it('filters 5,000+ stocks in sub-10ms (Performance Benchmark)', () => {
    const activeFilters: FilterState = {
      ...initialFilters,
      search: 'T',
      price: { min: 20, max: 150 },
      rsiOver70: true,
    };

    const startTime = performance.now();
    const results = filterStocks(stocksMap, symbolsList, activeFilters);
    const endTime = performance.now();
    const duration = endTime - startTime;

    console.log(`[Benchmark] Filtered 5,000 stocks in ${duration.toFixed(3)}ms`);

    expect(duration).toBeLessThan(10); // Target is sub-200ms; performance check confirms sub-10ms!
    expect(results.length).toBeLessThanOrEqual(5000);
  });

  it('filters sectors correctly', () => {
    const activeFilters: FilterState = {
      ...initialFilters,
      sectors: ['Technology'],
    };

    const results = filterStocks(stocksMap, symbolsList, activeFilters);
    
    // Assert all returned items belong to Technology sector
    results.forEach((symbol) => {
      expect(stocksMap[symbol].sector).toBe('Technology');
    });
  });

  it('filters price ranges correctly', () => {
    const activeFilters: FilterState = {
      ...initialFilters,
      price: { min: 100, max: 200 },
    };

    const results = filterStocks(stocksMap, symbolsList, activeFilters);

    results.forEach((symbol) => {
      const price = stocksMap[symbol].price;
      expect(price).toBeGreaterThanOrEqual(100);
      expect(price).toBeLessThanOrEqual(200);
    });
  });

  it('filters technical indicators (RSI Overbought) correctly', () => {
    const activeFilters: FilterState = {
      ...initialFilters,
      rsiOver70: true,
    };

    const results = filterStocks(stocksMap, symbolsList, activeFilters);

    results.forEach((symbol) => {
      expect(stocksMap[symbol].rsi).toBeGreaterThan(70);
    });
  });

  it('filters positive momentum correctly', () => {
    const activeFilters: FilterState = {
      ...initialFilters,
      positiveMomentum: true,
    };

    const results = filterStocks(stocksMap, symbolsList, activeFilters);

    results.forEach((symbol) => {
      const s = stocksMap[symbol];
      expect(s.change).toBeGreaterThan(0);
      expect(s.rsi).toBeGreaterThan(50);
    });
  });
});
