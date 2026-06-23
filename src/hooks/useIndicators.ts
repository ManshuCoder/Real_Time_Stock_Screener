import { useMemo } from 'react';
import {
  calculateSMA,
  calculateEMA,
  calculateRSI,
  calculateBollingerBands,
  calculateVolumeProfile,
  BollingerBandsResult,
  VolumeProfileBin,
} from '@/utils/indicators';

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export function useIndicators(candles: Candle[]) {
  const closePrices = useMemo(() => candles.map((c) => c.close), [candles]);

  const indicators = useMemo(() => {
    if (candles.length === 0) {
      return {
        sma20: [],
        sma50: [],
        sma200: [],
        ema12: [],
        ema26: [],
        bollinger: { upper: [], middle: [], lower: [] } as BollingerBandsResult,
        rsi: [],
        volumeProfile: [] as VolumeProfileBin[],
      };
    }

    const sma20 = calculateSMA(closePrices, 20);
    const sma50 = calculateSMA(closePrices, 50);
    const sma200 = calculateSMA(closePrices, 200);

    const ema12 = calculateEMA(closePrices, 12);
    const ema26 = calculateEMA(closePrices, 26);

    const bollinger = calculateBollingerBands(closePrices, 20, 2);
    const rsi = calculateRSI(closePrices, 14);

    const volumeProfile = calculateVolumeProfile(candles, 12);

    return {
      sma20,
      sma50,
      sma200,
      ema12,
      ema26,
      bollinger,
      rsi,
      volumeProfile,
    };
  }, [candles, closePrices]);

  return indicators;
}
