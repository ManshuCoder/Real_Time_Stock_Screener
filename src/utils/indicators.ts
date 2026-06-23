/**
 * Custom math engine for calculating stock technical indicators.
 * Written from scratch in strict TypeScript.
 */

// Simple Moving Average (SMA)
export function calculateSMA(prices: number[], period: number): number[] {
  const sma: number[] = [];
  if (prices.length === 0 || period <= 0) return sma;

  let sum = 0;
  for (let i = 0; i < prices.length; i++) {
    sum += prices[i];
    if (i >= period) {
      sum -= prices[i - period];
    }
    
    if (i < period - 1) {
      // Not enough data yet; use current running average
      sma.push(sum / (i + 1));
    } else {
      sma.push(sum / period);
    }
  }
  return sma;
}

// Exponential Moving Average (EMA)
export function calculateEMA(prices: number[], period: number): number[] {
  const ema: number[] = [];
  if (prices.length === 0 || period <= 0) return ema;

  const k = 2 / (period + 1);
  let currentEma = prices[0];
  ema.push(currentEma);

  for (let i = 1; i < prices.length; i++) {
    currentEma = prices[i] * k + currentEma * (1 - k);
    ema.push(currentEma);
  }
  return ema;
}

// Bollinger Bands
export interface BollingerBandsResult {
  upper: number[];
  middle: number[];
  lower: number[];
}

export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  multiplier: number = 2
): BollingerBandsResult {
  const middle = calculateSMA(prices, period);
  const upper: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < prices.length; i++) {
    const startIdx = Math.max(0, i - period + 1);
    const count = i - startIdx + 1;
    
    // Calculate variance
    let sumSqDiff = 0;
    const midVal = middle[i];
    for (let j = startIdx; j <= i; j++) {
      sumSqDiff += Math.pow(prices[j] - midVal, 2);
    }
    const standardDeviation = Math.sqrt(sumSqDiff / count);

    upper.push(midVal + multiplier * standardDeviation);
    lower.push(midVal - multiplier * standardDeviation);
  }

  return { upper, middle, lower };
}

// Relative Strength Index (RSI)
export function calculateRSI(prices: number[], period: number = 14): number[] {
  const rsi: number[] = [];
  if (prices.length === 0) return rsi;

  // Initialize rsi list with 50 (neutral) for elements before the period
  rsi.push(50);

  let avgGain = 0;
  let avgLoss = 0;

  // Calculate first change & gain/loss
  for (let i = 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;

    if (i <= period) {
      avgGain += gain;
      avgLoss += loss;

      if (i === period) {
        avgGain /= period;
        avgLoss /= period;
        const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        rsi.push(100 - 100 / (1 + rs));
      } else {
        rsi.push(50); // placeholder until we reach the period
      }
    } else {
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
      
      if (avgLoss === 0) {
        rsi.push(100);
      } else {
        const rs = avgGain / avgLoss;
        rsi.push(100 - 100 / (1 + rs));
      }
    }
  }

  return rsi;
}

// Volume Profile (Price-by-Volume Profile)
export interface VolumeProfileBin {
  price: number;
  volume: number;
}

export function calculateVolumeProfile(
  candles: { close: number; volume: number }[],
  binsCount: number = 12
): VolumeProfileBin[] {
  if (candles.length === 0) return [];

  let minPrice = Infinity;
  let maxPrice = -Infinity;

  for (const candle of candles) {
    if (candle.close < minPrice) minPrice = candle.close;
    if (candle.close > maxPrice) maxPrice = candle.close;
  }

  const range = maxPrice - minPrice;
  if (range === 0) {
    return [{ price: minPrice, volume: candles.reduce((acc, c) => acc + c.volume, 0) }];
  }

  const binWidth = range / binsCount;
  const bins: VolumeProfileBin[] = Array.from({ length: binsCount }, (_, idx) => ({
    price: minPrice + binWidth * (idx + 0.5), // Center of the bin
    volume: 0,
  }));

  for (const candle of candles) {
    let binIdx = Math.floor((candle.close - minPrice) / binWidth);
    if (binIdx >= binsCount) binIdx = binsCount - 1;
    if (binIdx < 0) binIdx = 0;
    bins[binIdx].volume += candle.volume;
  }

  return bins;
}
