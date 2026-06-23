export interface StockRecord {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  marketCap: number;
  price: number;
  change: number; // in percentage
  volume: number;
  peRatio: number | null;
  eps: number;
  dividendYield: number; // in percentage
  roe: number; // in percentage
  debtToEquity: number;
  high52Week: number;
  low52Week: number;
  rsi: number;
  sma20: number;
  sma50: number;
  sma200: number;
  ema12: number;
  ema26: number;
  bollingerUpper: number;
  bollingerLower: number;
}

export interface NumericRange {
  min: number | null;
  max: number | null;
}

export interface FilterState {
  search: string;
  marketCap: NumericRange;
  price: NumericRange;
  volume: NumericRange;
  peRatio: NumericRange;
  sectors: string[];
  industries: string[];
  rsiOver70: boolean;
  rsiUnder30: boolean;
  aboveSma50: boolean;
  aboveSma200: boolean;
  positiveMomentum: boolean;
}

export interface FilterPreset {
  id: string;
  name: string;
  filters: FilterState;
  createdAt: number;
}
