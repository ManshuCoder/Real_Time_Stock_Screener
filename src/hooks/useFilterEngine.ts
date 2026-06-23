import { useMemo, useCallback } from 'react';
import { useFilterStore } from '@/stores/useFilterStore';
import { FilterState } from '@/types';

export interface FilterChip {
  id: string;
  label: string;
  category: string;
  clear: () => void;
}

export function useFilterEngine() {
  const { filters, setNumericRange, toggleSector, toggleIndustry, toggleBooleanFilter, clearAllFilters } =
    useFilterStore();

  const activeChips = useMemo(() => {
    const chips: FilterChip[] = [];

    // Search query
    if (filters.search) {
      chips.push({
        id: 'search',
        label: `Search: "${filters.search}"`,
        category: 'search',
        clear: () => useFilterStore.getState().setSearch(''),
      });
    }

    // Sectors
    filters.sectors.forEach((sector) => {
      chips.push({
        id: `sector-${sector}`,
        label: `Sector: ${sector}`,
        category: 'sector',
        clear: () => toggleSector(sector),
      });
    });

    // Industries
    filters.industries.forEach((industry) => {
      chips.push({
        id: `industry-${industry}`,
        label: `Industry: ${industry}`,
        category: 'industry',
        clear: () => toggleIndustry(industry),
      });
    });

    // Price
    if (filters.price.min !== null || filters.price.max !== null) {
      const minStr = filters.price.min !== null ? `$${filters.price.min}` : '0';
      const maxStr = filters.price.max !== null ? `$${filters.price.max}` : '∞';
      chips.push({
        id: 'price',
        label: `Price: ${minStr} - ${maxStr}`,
        category: 'price',
        clear: () => setNumericRange('price', null, null),
      });
    }

    // Market Cap
    if (filters.marketCap.min !== null || filters.marketCap.max !== null) {
      const formatCap = (val: number | null) => {
        if (val === null) return '';
        if (val >= 1e9) return `$${(val / 1e9).toFixed(1)}B`;
        if (val >= 1e6) return `$${(val / 1e6).toFixed(1)}M`;
        return `$${val}`;
      };
      const minStr = filters.marketCap.min !== null ? formatCap(filters.marketCap.min) : '0';
      const maxStr = filters.marketCap.max !== null ? formatCap(filters.marketCap.max) : '∞';
      chips.push({
        id: 'marketCap',
        label: `Mkt Cap: ${minStr} - ${maxStr}`,
        category: 'marketCap',
        clear: () => setNumericRange('marketCap', null, null),
      });
    }

    // Volume
    if (filters.volume.min !== null || filters.volume.max !== null) {
      const formatVol = (val: number | null) => {
        if (val === null) return '';
        if (val >= 1e6) return `${(val / 1e6).toFixed(1)}M`;
        if (val >= 1e3) return `${(val / 1e3).toFixed(1)}K`;
        return `${val}`;
      };
      const minStr = filters.volume.min !== null ? formatVol(filters.volume.min) : '0';
      const maxStr = filters.volume.max !== null ? formatVol(filters.volume.max) : '∞';
      chips.push({
        id: 'volume',
        label: `Vol: ${minStr} - ${maxStr}`,
        category: 'volume',
        clear: () => setNumericRange('volume', null, null),
      });
    }

    // PE Ratio
    if (filters.peRatio.min !== null || filters.peRatio.max !== null) {
      const minStr = filters.peRatio.min !== null ? filters.peRatio.min.toString() : '0';
      const maxStr = filters.peRatio.max !== null ? filters.peRatio.max.toString() : '∞';
      chips.push({
        id: 'peRatio',
        label: `P/E: ${minStr} - ${maxStr}`,
        category: 'peRatio',
        clear: () => setNumericRange('peRatio', null, null),
      });
    }

    // Technical Booleans
    if (filters.rsiOver70) {
      chips.push({
        id: 'rsiOver70',
        label: 'RSI > 70 (Overbought)',
        category: 'technical',
        clear: () => toggleBooleanFilter('rsiOver70'),
      });
    }
    if (filters.rsiUnder30) {
      chips.push({
        id: 'rsiUnder30',
        label: 'RSI < 30 (Oversold)',
        category: 'technical',
        clear: () => toggleBooleanFilter('rsiUnder30'),
      });
    }
    if (filters.aboveSma50) {
      chips.push({
        id: 'aboveSma50',
        label: 'Price > SMA50',
        category: 'technical',
        clear: () => toggleBooleanFilter('aboveSma50'),
      });
    }
    if (filters.aboveSma200) {
      chips.push({
        id: 'aboveSma200',
        label: 'Price > SMA200',
        category: 'technical',
        clear: () => toggleBooleanFilter('aboveSma200'),
      });
    }
    if (filters.positiveMomentum) {
      chips.push({
        id: 'positiveMomentum',
        label: 'Momentum (+Change & RSI > 50)',
        category: 'technical',
        clear: () => toggleBooleanFilter('positiveMomentum'),
      });
    }

    return chips;
  }, [filters, setNumericRange, toggleSector, toggleIndustry, toggleBooleanFilter]);

  const clearFilterField = useCallback((key: keyof FilterState) => {
    if (key === 'search') {
      useFilterStore.getState().setSearch('');
    } else if (key === 'marketCap' || key === 'price' || key === 'volume' || key === 'peRatio') {
      useFilterStore.getState().setNumericRange(key, null, null);
    } else if (key === 'sectors') {
      useFilterStore.setState((state) => ({ filters: { ...state.filters, sectors: [] } }));
    } else if (key === 'industries') {
      useFilterStore.setState((state) => ({ filters: { ...state.filters, industries: [] } }));
    } else {
      useFilterStore.setState((state) => ({ filters: { ...state.filters, [key]: false } }));
    }
  }, []);

  return {
    filters,
    activeChips,
    clearAllFilters,
    clearFilterField,
  };
}
