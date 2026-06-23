import { describe, it, expect } from 'vitest';
import {
  calculateSMA,
  calculateEMA,
  calculateRSI,
  calculateBollingerBands,
  calculateVolumeProfile,
} from '@/utils/indicators';

describe('Technical Indicators Math Engine', () => {
  const samplePrices = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

  it('calculates Simple Moving Average (SMA) correctly', () => {
    const period = 3;
    const result = calculateSMA(samplePrices, period);

    expect(result).toHaveLength(samplePrices.length);
    // Index 0: Running average [10] => 10
    expect(result[0]).toBe(10);
    // Index 1: Running average [10, 11] => 10.5
    expect(result[1]).toBe(10.5);
    // Index 2: Full average [10, 11, 12] => 11
    expect(result[2]).toBe(11);
    // Index 3: Full average [11, 12, 13] => 12
    expect(result[3]).toBe(12);
    // Last Index: [18, 19, 20] => 19
    expect(result[result.length - 1]).toBe(19);
  });

  it('calculates Exponential Moving Average (EMA) correctly', () => {
    const period = 3;
    const result = calculateEMA(samplePrices, period);

    expect(result).toHaveLength(samplePrices.length);
    expect(result[0]).toBe(samplePrices[0]); // first element initialized to price
    
    // EMA Multiplier k = 2 / (3 + 1) = 0.5
    // EMA_1 = 11 * 0.5 + 10 * 0.5 = 10.5
    expect(result[1]).toBe(10.5);
    // EMA_2 = 12 * 0.5 + 10.5 * 0.5 = 11.25
    expect(result[2]).toBe(11.25);
  });

  it('calculates Bollinger Bands correctly', () => {
    const period = 5;
    const result = calculateBollingerBands(samplePrices, period, 2);

    expect(result.upper).toHaveLength(samplePrices.length);
    expect(result.middle).toHaveLength(samplePrices.length);
    expect(result.lower).toHaveLength(samplePrices.length);

    // Verify upper >= middle >= lower
    for (let i = 0; i < samplePrices.length; i++) {
      expect(result.upper[i]).toBeGreaterThanOrEqual(result.middle[i]);
      expect(result.middle[i]).toBeGreaterThanOrEqual(result.lower[i]);
    }
  });

  it('calculates RSI values between 0 and 100', () => {
    // Upward trend: RSI should be high
    const upPrices = [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38];
    const rsiUp = calculateRSI(upPrices, 5);

    expect(rsiUp).toHaveLength(upPrices.length);
    expect(rsiUp[rsiUp.length - 1]).toBeGreaterThan(70);

    // Downward trend: RSI should be low
    const downPrices = [38, 36, 34, 32, 30, 28, 26, 24, 22, 20, 18, 16, 14, 12, 10];
    const rsiDown = calculateRSI(downPrices, 5);

    expect(rsiDown[rsiDown.length - 1]).toBeLessThan(30);
  });

  it('calculates Volume Profile distribution correctly', () => {
    const mockCandles = [
      { close: 10, volume: 100 },
      { close: 20, volume: 200 },
      { close: 30, volume: 300 },
      { close: 40, volume: 400 },
    ];

    const result = calculateVolumeProfile(mockCandles, 2); // 2 bins
    expect(result).toHaveLength(2);
    
    // Bin 0 (price ~15) should capture close prices 10 & 20 => volume 100 + 200 = 300
    // Bin 1 (price ~35) should capture close prices 30 & 40 => volume 300 + 400 = 700
    expect(result[0].volume).toBe(300);
    expect(result[1].volume).toBe(700);
  });
});
