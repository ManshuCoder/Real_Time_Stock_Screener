import { create } from 'zustand';
import { StockRecord } from '@/types';
import { generateStockDataset } from '@/utils/stock-generator';

interface StockState {
  stocks: Record<string, StockRecord>;
  symbols: string[];
  isLoaded: boolean;
  initializeStocks: () => void;
  updateStockPrices: (
    ticks: { symbol: string; price: number; change: number; volumeUpdate: number }[]
  ) => void;
}

export const useStockStore = create<StockState>((set) => ({
  stocks: {},
  symbols: [],
  isLoaded: false,

  initializeStocks: () => {
    set((state) => {
      if (state.isLoaded) return {};
      
      const dataset = generateStockDataset(5100);
      const stocksMap: Record<string, StockRecord> = {};
      const symbolsList: string[] = [];

      dataset.forEach((stock) => {
        stocksMap[stock.symbol] = stock;
        symbolsList.push(stock.symbol);
      });

      return {
        stocks: stocksMap,
        symbols: symbolsList,
        isLoaded: true,
      };
    });
  },

  updateStockPrices: (ticks) => {
    set((state) => {
      const updatedStocks = { ...state.stocks };
      let hasUpdates = false;

      ticks.forEach(({ symbol, price, change, volumeUpdate }) => {
        const oldStock = updatedStocks[symbol];
        if (!oldStock) return;

        hasUpdates = true;
        const newPrice = Math.round(price * 100) / 100;
        const oldPrice = oldStock.price;

        // O(1) Incremental approximations for technical indicators
        // SMA 20, 50, 200 updates
        const sma20 = Math.round((oldStock.sma20 + (newPrice - oldStock.sma20) / 20) * 100) / 100;
        const sma50 = Math.round((oldStock.sma50 + (newPrice - oldStock.sma50) / 50) * 100) / 100;
        const sma200 = Math.round((oldStock.sma200 + (newPrice - oldStock.sma200) / 200) * 100) / 100;

        // EMA 12, 26 updates
        const k12 = 2 / 13;
        const k26 = 2 / 27;
        const ema12 = Math.round((newPrice * k12 + oldStock.ema12 * (1 - k12)) * 100) / 100;
        const ema26 = Math.round((newPrice * k26 + oldStock.ema26 * (1 - k26)) * 100) / 100;

        // Bollinger Bands standard deviation approximation
        const bbMiddleOld = oldStock.sma20;
        const bbMiddleNew = sma20;
        const bbUpperOld = oldStock.bollingerUpper;
        const sdOld = Math.max(0.01, (bbUpperOld - bbMiddleOld) / 2);
        // Slowly adapt standard deviation to current price dispersion
        const sdNew = sdOld + (Math.abs(newPrice - bbMiddleNew) - sdOld) * 0.05;
        const bollingerUpper = Math.round((bbMiddleNew + 2 * sdNew) * 100) / 100;
        const bollingerLower = Math.round((bbMiddleNew - 2 * sdNew) * 100) / 100;

        // RSI update based on price changes
        const changePercent = oldPrice > 0 ? (newPrice - oldPrice) / oldPrice : 0;
        const rsiDelta = changePercent * 100 * 2.5; // multiplier for sensitivity
        const rsi = Math.max(0, Math.min(100, Math.round((oldStock.rsi + rsiDelta) * 100) / 100));

        // Volume
        const volume = oldStock.volume + volumeUpdate;

        // 52-week high & low
        const high52Week = newPrice > oldStock.high52Week ? newPrice : oldStock.high52Week;
        const low52Week = newPrice < oldStock.low52Week ? newPrice : oldStock.low52Week;

        // Create the updated stock object
        updatedStocks[symbol] = {
          ...oldStock,
          price: newPrice,
          change: Math.round(change * 100) / 100,
          volume,
          sma20,
          sma50,
          sma200,
          ema12,
          ema26,
          bollingerUpper,
          bollingerLower,
          rsi,
          high52Week,
          low52Week,
        };
      });

      if (!hasUpdates) return {};
      return { stocks: updatedStocks };
    });
  },
}));
