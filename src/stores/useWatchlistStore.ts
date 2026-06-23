import { create } from 'zustand';

interface WatchlistStore {
  watchlistSymbols: string[];
  addToWatchlist: (symbol: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  toggleWatchlist: (symbol: string) => void;
  isWatchlisted: (symbol: string) => boolean;
}

export const useWatchlistStore = create<WatchlistStore>((set, get) => {
  // Safe localStorage loading
  const getSavedWatchlist = (): string[] => {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem('stock_screener_watchlist');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  };

  return {
    watchlistSymbols: getSavedWatchlist(),

    addToWatchlist: (symbol) => {
      set((state) => {
        if (state.watchlistSymbols.includes(symbol)) return {};
        const updated = [...state.watchlistSymbols, symbol];
        if (typeof window !== 'undefined') {
          localStorage.setItem('stock_screener_watchlist', JSON.stringify(updated));
        }
        return { watchlistSymbols: updated };
      });
    },

    removeFromWatchlist: (symbol) => {
      set((state) => {
        const updated = state.watchlistSymbols.filter((s) => s !== symbol);
        if (typeof window !== 'undefined') {
          localStorage.setItem('stock_screener_watchlist', JSON.stringify(updated));
        }
        return { watchlistSymbols: updated };
      });
    },

    toggleWatchlist: (symbol) => {
      if (get().watchlistSymbols.includes(symbol)) {
        get().removeFromWatchlist(symbol);
      } else {
        get().addToWatchlist(symbol);
      }
    },

    isWatchlisted: (symbol) => {
      return get().watchlistSymbols.includes(symbol);
    },
  };
});
