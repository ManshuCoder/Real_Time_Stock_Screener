import { useMemo } from 'react';
import { useStockStore } from '@/stores/useStockStore';
import { useFilterStore } from '@/stores/useFilterStore';
import { StockRecord, FilterState } from '@/types';

// Fast, single-pass filtering function
export function filterStocks(
  stocks: Record<string, StockRecord>,
  symbols: string[],
  filters: FilterState
): string[] {
  const result: string[] = [];
  const search = filters.search.toLowerCase().trim();

  const hasSectors = filters.sectors.length > 0;
  const hasIndustries = filters.industries.length > 0;

  for (let i = 0; i < symbols.length; i++) {
    const symbol = symbols[i];
    const stock = stocks[symbol];
    if (!stock) continue;

    // Search filter (Symbol or Name)
    if (
      search &&
      !stock.symbol.toLowerCase().includes(search) &&
      !stock.name.toLowerCase().includes(search)
    ) {
      continue;
    }

    // Sector & Industry
    if (hasSectors && !filters.sectors.includes(stock.sector)) {
      continue;
    }
    if (hasIndustries && !filters.industries.includes(stock.industry)) {
      continue;
    }

    // Numeric ranges
    // Market Cap
    if (filters.marketCap.min !== null && stock.marketCap < filters.marketCap.min) continue;
    if (filters.marketCap.max !== null && stock.marketCap > filters.marketCap.max) continue;

    // Price
    if (filters.price.min !== null && stock.price < filters.price.min) continue;
    if (filters.price.max !== null && stock.price > filters.price.max) continue;

    // Volume
    if (filters.volume.min !== null && stock.volume < filters.volume.min) continue;
    if (filters.volume.max !== null && stock.volume > filters.volume.max) continue;

    // PE Ratio
    if (filters.peRatio.min !== null) {
      if (stock.peRatio === null || stock.peRatio < filters.peRatio.min) continue;
    }
    if (filters.peRatio.max !== null) {
      if (stock.peRatio === null || stock.peRatio > filters.peRatio.max) continue;
    }

    // Boolean Technical Filters
    if (filters.rsiOver70 && stock.rsi <= 70) continue;
    if (filters.rsiUnder30 && stock.rsi >= 30) continue;
    if (filters.aboveSma50 && stock.price <= stock.sma50) continue;
    if (filters.aboveSma200 && stock.price <= stock.sma200) continue;
    if (filters.positiveMomentum && (stock.change <= 0 || stock.rsi <= 50)) continue;

    result.push(symbol);
  }

  return result;
}

export function useStockData(sorting: { id: string; desc: boolean }[]) {
  const stocks = useStockStore((state) => state.stocks);
  const symbols = useStockStore((state) => state.symbols);
  const filters = useFilterStore((state) => state.filters);

  // Memoize the filtered symbols array
  const filteredSymbols = useMemo(() => {
    return filterStocks(stocks, symbols, filters);
  }, [stocks, symbols, filters]);

  // Memoize the sorted symbols array
  const sortedSymbols = useMemo(() => {
    if (sorting.length === 0) return filteredSymbols;
    
    const { id, desc } = sorting[0];
    
    return [...filteredSymbols].sort((a, b) => {
      const stockA = stocks[a];
      const stockB = stocks[b];
      if (!stockA || !stockB) return 0;

      const valA = stockA[id as keyof StockRecord];
      const valB = stockB[id as keyof StockRecord];

      if (valA === null || valA === undefined) return desc ? 1 : -1;
      if (valB === null || valB === undefined) return desc ? -1 : 1;

      if (typeof valA === 'string' && typeof valB === 'string') {
        return desc ? valB.localeCompare(valA) : valA.localeCompare(valB);
      }

      // Numeric comparisons
      return desc
        ? (valB as number) - (valA as number)
        : (valA as number) - (valB as number);
    });
  }, [filteredSymbols, stocks, sorting]);

  return sortedSymbols;
}
