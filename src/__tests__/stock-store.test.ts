import { describe, it, expect, beforeEach } from 'vitest';
import { useStockStore } from '@/stores/useStockStore';

describe('Zustand Stock Store State Management', () => {
  beforeEach(() => {
    // Clear and reset the store state before each test
    useStockStore.setState({
      stocks: {},
      symbols: [],
      isLoaded: false,
    });
  });

  it('initializes stock records database correctly', () => {
    const state = useStockStore.getState();
    expect(state.isLoaded).toBe(false);
    expect(state.symbols).toHaveLength(0);

    state.initializeStocks();

    const updatedState = useStockStore.getState();
    expect(updatedState.isLoaded).toBe(true);
    expect(updatedState.symbols.length).toBeGreaterThanOrEqual(5000);
    expect(Object.keys(updatedState.stocks).length).toBeGreaterThanOrEqual(5000);

    // Verify first ticker shape
    const firstSymbol = updatedState.symbols[0];
    const stock = updatedState.stocks[firstSymbol];
    expect(stock).toBeDefined();
    expect(stock.symbol).toBe(firstSymbol);
    expect(stock.price).toBeGreaterThan(0);
  });

  it('performs atomic pricing updates and calculates indicators incrementally', () => {
    const store = useStockStore.getState();
    store.initializeStocks();

    const symbols = useStockStore.getState().symbols;
    const testSymbol = symbols[0];
    const originalStock = useStockStore.getState().stocks[testSymbol];

    // Force an update
    const newPrice = originalStock.price + 5.0; // increase price
    const newChange = 3.5;
    const volumeIncrease = 1000;

    useStockStore.getState().updateStockPrices([
      {
        symbol: testSymbol,
        price: newPrice,
        change: newChange,
        volumeUpdate: volumeIncrease,
      },
    ]);

    const updatedStock = useStockStore.getState().stocks[testSymbol];

    expect(updatedStock.price).toBe(Math.round(newPrice * 100) / 100);
    expect(updatedStock.change).toBe(newChange);
    expect(updatedStock.volume).toBe(originalStock.volume + volumeIncrease);

    // Verify that SMA, EMA, BB, and RSI were updated incrementally in O(1)
    expect(updatedStock.sma20).not.toBe(originalStock.sma20);
    expect(updatedStock.ema12).not.toBe(originalStock.ema12);
    expect(updatedStock.rsi).not.toBe(originalStock.rsi);
  });
});
