'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useStockStore } from '@/stores/useStockStore';

interface RealTimeCellProps {
  symbol: string;
  field: 'price' | 'change' | 'volume' | 'rsi' | 'sma20' | 'sma50' | 'sma200' | 'ema12' | 'ema26' | 'bollingerUpper' | 'bollingerLower';
  formatter?: (val: number) => string;
}

export const RealTimeCell = React.memo(({ symbol, field, formatter }: RealTimeCellProps) => {
  // Direct primitive selector: This component will ONLY rerender when this specific primitive changes!
  const value = useStockStore(
    useCallback((state) => state.stocks[symbol]?.[field], [symbol, field])
  );
  
  const prevValueRef = useRef<number | null>(null);
  const [flashClass, setFlashClass] = useState<string>('');

  useEffect(() => {
    if (value === undefined || value === null) return;
    
    // Convert to number for comparison
    const numValue = typeof value === 'number' ? value : parseFloat(value);
    if (isNaN(numValue)) return;

    const prev = prevValueRef.current;
    if (prev === null) {
      prevValueRef.current = numValue;
      return;
    }

    if (numValue > prev) {
      setFlashClass('bg-emerald-950/40 text-emerald-400 border border-emerald-500/40 scale-[1.03] font-semibold');
      const timer = setTimeout(() => setFlashClass(''), 300);
      prevValueRef.current = numValue;
      return () => clearTimeout(timer);
    } else if (numValue < prev) {
      setFlashClass('bg-rose-950/40 text-rose-400 border border-rose-500/40 scale-[1.03] font-semibold');
      const timer = setTimeout(() => setFlashClass(''), 300);
      prevValueRef.current = numValue;
      return () => clearTimeout(timer);
    }
  }, [value]);

  const displayVal = formatter ? formatter(value) : value;

  return (
    <span
      className={`inline-block px-1.5 py-0.5 rounded border border-transparent transition-all duration-300 ${flashClass}`}
    >
      {displayVal ?? '—'}
    </span>
  );
});

RealTimeCell.displayName = 'RealTimeCell';
export default RealTimeCell;
