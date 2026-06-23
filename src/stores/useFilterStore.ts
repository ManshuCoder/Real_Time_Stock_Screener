import { create } from 'zustand';
import { FilterState, FilterPreset } from '@/types';

interface FilterStore {
  filters: FilterState;
  presets: FilterPreset[];
  setSearch: (search: string) => void;
  setNumericRange: (
    key: 'marketCap' | 'price' | 'volume' | 'peRatio',
    min: number | null,
    max: number | null
  ) => void;
  toggleSector: (sector: string) => void;
  toggleIndustry: (industry: string) => void;
  toggleBooleanFilter: (
    key: 'rsiOver70' | 'rsiUnder30' | 'aboveSma50' | 'aboveSma200' | 'positiveMomentum'
  ) => void;
  clearAllFilters: () => void;
  savePreset: (name: string) => void;
  loadPreset: (presetId: string) => void;
  deletePreset: (presetId: string) => void;
}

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

export const useFilterStore = create<FilterStore>((set, get) => {
  // Safe localStorage loading
  const getSavedPresets = (): FilterPreset[] => {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem('stock_screener_presets');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  };

  return {
    filters: initialFilters,
    presets: getSavedPresets(),

    setSearch: (search) =>
      set((state) => ({
        filters: { ...state.filters, search },
      })),

    setNumericRange: (key, min, max) =>
      set((state) => ({
        filters: {
          ...state.filters,
          [key]: { min, max },
        },
      })),

    toggleSector: (sector) =>
      set((state) => {
        const sectors = state.filters.sectors.includes(sector)
          ? state.filters.sectors.filter((s) => s !== sector)
          : [...state.filters.sectors, sector];
        return {
          filters: { ...state.filters, sectors },
        };
      }),

    toggleIndustry: (industry) =>
      set((state) => {
        const industries = state.filters.industries.includes(industry)
          ? state.filters.industries.filter((i) => i !== industry)
          : [...state.filters.industries, industry];
        return {
          filters: { ...state.filters, industries },
        };
      }),

    toggleBooleanFilter: (key) =>
      set((state) => ({
        filters: {
          ...state.filters,
          [key]: !state.filters[key],
        },
      })),

    clearAllFilters: () =>
      set(() => ({
        filters: initialFilters,
      })),

    savePreset: (name) => {
      const presetId = Math.random().toString(36).substring(2, 9);
      const newPreset: FilterPreset = {
        id: presetId,
        name,
        filters: { ...get().filters },
        createdAt: Date.now(),
      };
      
      set((state) => {
        const updated = [...state.presets, newPreset];
        if (typeof window !== 'undefined') {
          localStorage.setItem('stock_screener_presets', JSON.stringify(updated));
        }
        return { presets: updated };
      });
    },

    loadPreset: (presetId) => {
      const preset = get().presets.find((p) => p.id === presetId);
      if (preset) {
        set(() => ({
          filters: preset.filters,
        }));
      }
    },

    deletePreset: (presetId) => {
      set((state) => {
        const updated = state.presets.filter((p) => p.id !== presetId);
        if (typeof window !== 'undefined') {
          localStorage.setItem('stock_screener_presets', JSON.stringify(updated));
        }
        return { presets: updated };
      });
    },
  };
});
