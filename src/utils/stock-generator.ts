import { calculateSMA, calculateEMA, calculateRSI, calculateBollingerBands } from './indicators';

// Seedable random number generator for determinism
export function createPRNG(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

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

const SECTOR_METADATA = [
  {
    name: 'Technology',
    code: 'TC',
    industries: ['Software—Application', 'Software—Infrastructure', 'Semiconductors', 'Consumer Electronics', 'Computer Hardware'],
    companyPrefixes: ['Apex', 'Vertex', 'Nova', 'Quantum', 'Cloud', 'Byte', 'Logic', 'Cyber', 'Neural', 'Silicon'],
    companySuffixes: ['Systems', 'Technologies', 'Software', 'Computing', 'Networks', 'Devices', 'Labs', 'Solutions', 'Global', 'AI'],
    basePriceRange: [50, 600],
    basePeRange: [20, 80],
    baseDividendRange: [0, 1.5],
    baseDebtRange: [0.1, 0.8],
  },
  {
    name: 'Financial Services',
    code: 'FI',
    industries: ['Banks—Diversified', 'Banks—Regional', 'Credit Services', 'Insurance—Diversified', 'Asset Management'],
    companyPrefixes: ['Alliance', 'Beacon', 'Capital', 'Summit', 'Fidelity', 'Meridian', 'Vanguard', 'Heritage', 'Prudential', 'Sterling'],
    companySuffixes: ['Bancorp', 'Financial', 'Trust', 'Holdings', 'Insurance', 'Capital', 'Advisors', 'Group', 'Securities', 'Credit'],
    basePriceRange: [20, 300],
    basePeRange: [8, 20],
    baseDividendRange: [1.5, 5.0],
    baseDebtRange: [1.0, 3.5],
  },
  {
    name: 'Healthcare',
    code: 'HC',
    industries: ['Drug Manufacturers—General', 'Biotechnology', 'Medical Devices', 'Diagnostics & Research', 'Healthcare Plans'],
    companyPrefixes: ['Astra', 'Bio', 'Thera', 'Medi', 'Cure', 'Helix', 'Pharma', 'Gen', 'Immuno', 'Synapse'],
    companySuffixes: ['Therapeutics', 'Biosciences', 'Pharmaceuticals', 'Health', 'Medical', 'Diagnostics', 'Life Sciences', 'Genetics', 'Care', 'Biotech'],
    basePriceRange: [10, 450],
    basePeRange: [-15, 60], // BioTech can have negative PE
    baseDividendRange: [0, 2.5],
    baseDebtRange: [0.2, 1.2],
  },
  {
    name: 'Consumer Cyclical',
    code: 'CC',
    industries: ['Auto Manufacturers', 'Internet Retail', 'Specialty Retail', 'Restaurants', 'Lodging'],
    companyPrefixes: ['Velocity', 'Echo', 'Horizon', 'Voyager', 'Infinity', 'Epic', 'Pinnacle', 'Stellar', 'Aero', 'Volt'],
    companySuffixes: ['Motors', 'Retail', 'Brands', 'Enterprises', 'Ventures', 'Leisure', 'Stores', 'Direct', 'Boutique', 'Automotive'],
    basePriceRange: [15, 800],
    basePeRange: [12, 45],
    baseDividendRange: [0, 2.0],
    baseDebtRange: [0.5, 2.0],
  },
  {
    name: 'Consumer Defensive',
    code: 'CD',
    industries: ['Discount Stores', 'Beverages—Non-Alcoholic', 'Packaged Foods', 'Household & Personal Products', 'Grocery Stores'],
    companyPrefixes: ['Nature', 'Choice', 'Pure', 'Fresh', 'Prime', 'Green', 'Daily', 'Safe', 'Value', 'Whole'],
    companySuffixes: ['Foods', 'Beverages', 'Consumer', 'Products', 'Organics', 'Markets', 'Distribution', 'Mart', 'Essentials', 'Select'],
    basePriceRange: [30, 250],
    basePeRange: [15, 30],
    baseDividendRange: [2.0, 4.5],
    baseDebtRange: [0.6, 2.2],
  },
  {
    name: 'Energy',
    code: 'EN',
    industries: ['Oil & Gas Integrated', 'Oil & Gas E&P', 'Solar', 'Clean Energy', 'Oil & Gas Equipment & Services'],
    companyPrefixes: ['Terra', 'Solar', 'Geo', 'Petro', 'Wind', 'Fusion', 'Eco', 'Hydro', 'Vector', 'Nexus'],
    companySuffixes: ['Energy', 'Petroleum', 'Resources', 'Solar', 'Power', 'Exploration', 'Utilities', 'Fuels', 'Refining', 'Green'],
    basePriceRange: [5, 180],
    basePeRange: [6, 18],
    baseDividendRange: [3.0, 7.5],
    baseDebtRange: [0.3, 1.5],
  },
  {
    name: 'Industrials',
    code: 'IN',
    industries: ['Specialty Industrial Machinery', 'Aerospace & Defense', 'Railroads', 'Integrated Freight & Logistics', 'Engineering & Construction'],
    companyPrefixes: ['Atlas', 'Titan', 'Iron', 'Vulcan', 'Matrix', 'Dynamics', 'Precision', 'Core', 'Vanguard', 'Beacon'],
    companySuffixes: ['Industrials', 'Aerospace', 'Systems', 'Heavy Industries', 'Logistics', 'Engineering', 'Defense', 'Manufacturing', 'Technologies', 'Transport'],
    basePriceRange: [40, 500],
    basePeRange: [12, 35],
    baseDividendRange: [1.0, 3.0],
    baseDebtRange: [0.4, 1.8],
  },
  {
    name: 'Communication Services',
    code: 'CS',
    industries: ['Telecom Services', 'Internet Content & Information', 'Entertainment', 'Electronic Games', 'Advertising Agencies'],
    companyPrefixes: ['Omni', 'Wave', 'Signal', 'Link', 'Net', 'Pulse', 'Media', 'Stream', 'Play', 'Broad'],
    companySuffixes: ['Communications', 'Media', 'Mobile', 'Networks', 'Entertainment', 'Interactive', 'Telecom', 'Digital', 'Broadcast', 'Games'],
    basePriceRange: [10, 400],
    basePeRange: [14, 40],
    baseDividendRange: [0, 4.0],
    baseDebtRange: [0.5, 2.5],
  },
  {
    name: 'Utilities',
    code: 'UT',
    industries: ['Utilities—Regulated Electric', 'Utilities—Regulated Gas', 'Utilities—Regulated Water', 'Independent Power Producers'],
    companyPrefixes: ['Central', 'Pacific', 'Eastern', 'Atlantic', 'Southern', 'Metro', 'Grid', 'Flow', 'Current', 'Spark'],
    companySuffixes: ['Electric', 'Utilities', 'Gas', 'Power', 'Water', 'Energy', 'Infrastructure', 'Services', 'Grid', 'Lighting'],
    basePriceRange: [20, 120],
    basePeRange: [10, 22],
    baseDividendRange: [3.5, 6.0],
    baseDebtRange: [1.2, 3.0],
  },
  {
    name: 'Basic Materials',
    code: 'BM',
    industries: ['Specialty Chemicals', 'Gold', 'Steel', 'Copper', 'Agricultural Input'],
    companyPrefixes: ['Element', 'Alloy', 'Aurora', 'Apex', 'Mineral', 'Summit', 'United', 'Silver', 'Copper', 'Oxide'],
    companySuffixes: ['Chemicals', 'Mining', 'Steel', 'Materials', 'Resources', 'Gold', 'Synthetics', 'Alloys', 'Metals', 'Silicon'],
    basePriceRange: [15, 350],
    basePeRange: [8, 25],
    baseDividendRange: [1.0, 3.5],
    baseDebtRange: [0.2, 1.4],
  },
  {
    name: 'Real Estate',
    code: 'RE',
    industries: ['REIT—Specialty', 'REIT—Residential', 'REIT—Office', 'REIT—Retail', 'Real Estate Services'],
    companyPrefixes: ['Empire', 'Landmark', 'Pinnacle', 'Equity', 'Prestige', 'Amherst', 'Broadstone', 'Cornerstone', 'Parkway', 'Vista'],
    companySuffixes: ['REIT', 'Properties', 'Realty', 'Trust', 'Estates', 'Living', 'Partners', 'Real Estate', 'Holdings', 'Commercial'],
    basePriceRange: [10, 220],
    basePeRange: [15, 45], // REIT PE is often higher (FFO matches better but standard PE is high)
    baseDividendRange: [4.0, 8.0],
    baseDebtRange: [1.5, 3.5],
  },
];

// Generates 5,000+ stocks deterministically based on seed
export function generateStockDataset(count: number = 5100): StockRecord[] {
  const stocks: StockRecord[] = [];
  const rand = createPRNG('screener_dataset_seed_2026');

  const sectorCounts = Math.ceil(count / SECTOR_METADATA.length);

  for (let sIdx = 0; sIdx < SECTOR_METADATA.length; sIdx++) {
    const sector = SECTOR_METADATA[sIdx];
    
    // Generate unique symbols for this sector
    // We combine code (2 chars) + A-Z (2 chars)
    // E.g. TCAA, TCAB, ...
    let generatedInSector = 0;
    
    for (let i = 0; i < 26 && generatedInSector < sectorCounts; i++) {
      const char1 = String.fromCharCode(65 + i);
      for (let j = 0; j < 26 && generatedInSector < sectorCounts; j++) {
        const char2 = String.fromCharCode(65 + j);
        const symbol = `${sector.code}${char1}${char2}`;

        // Get details
        const industry = sector.industries[Math.floor(rand() * sector.industries.length)];
        const pref = sector.companyPrefixes[Math.floor(rand() * sector.companyPrefixes.length)];
        const suff = sector.companySuffixes[Math.floor(rand() * sector.companySuffixes.length)];
        const name = `${pref} ${suff}`;

        const basePrice = sector.basePriceRange[0] + rand() * (sector.basePriceRange[1] - sector.basePriceRange[0]);
        const price = Math.round(basePrice * 100) / 100;
        
        // Change %: random value between -6% and +6%
        const change = Math.round((rand() * 12 - 6) * 100) / 100;

        // Market cap: price * random shares outstanding (between 5M and 1B shares)
        const sharesOutstanding = Math.round(5_000_000 + rand() * 995_000_000);
        const marketCap = Math.round(price * sharesOutstanding);

        // Volume: between 5,000 and 15,000,000 shares
        const volume = Math.round(5_000 + rand() * 14_995_000);

        // PE Ratio
        const peMin = sector.basePeRange[0];
        const peMax = sector.basePeRange[1];
        let pe: number | null = Math.round((peMin + rand() * (peMax - peMin)) * 10) / 10;
        if (pe <= 0 && sector.name !== 'Healthcare') {
          pe = Math.round((5 + rand() * 15) * 10) / 10; // offset negative PE for non-biotech
        } else if (pe <= 0 && rand() > 0.5) {
          pe = null; // some companies are unprofitable with no PE
        }

        // EPS
        const eps = pe ? Math.round((price / pe) * 100) / 100 : Math.round((rand() * 4 - 2) * 100) / 100;

        // Dividend yield
        const divMin = sector.baseDividendRange[0];
        const divMax = sector.baseDividendRange[1];
        const dividendYield = Math.round((divMin + rand() * (divMax - divMin)) * 100) / 100;

        // ROE %
        const roe = Math.round((-10 + rand() * 50) * 100) / 100;

        // Debt to Equity
        const debtMin = sector.baseDebtRange[0];
        const debtMax = sector.baseDebtRange[1];
        const debtToEquity = Math.round((debtMin + rand() * (debtMax - debtMin)) * 100) / 100;

        // 52 Week High / Low
        const high52Week = Math.round(price * (1.05 + rand() * 0.45) * 100) / 100;
        const low52Week = Math.round(price * (0.55 + rand() * 0.40) * 100) / 100;

        // Aligned indicators
        // Generate a random mock history of 200 values to calculate technical indicators realistically
        const history: number[] = [];
        let currPrice = price;
        for (let h = 0; h < 200; h++) {
          currPrice = currPrice * (1 + (rand() * 0.04 - 0.02)); // random walk -2% to 2%
          history.push(currPrice);
        }
        history.reverse(); // make chronological
        history.push(price); // current price is the latest

        const sma20Arr = calculateSMA(history, 20);
        const sma50Arr = calculateSMA(history, 50);
        const sma200Arr = calculateSMA(history, 200);
        const ema12Arr = calculateEMA(history, 12);
        const ema26Arr = calculateEMA(history, 26);
        const bbArr = calculateBollingerBands(history, 20, 2);
        const rsiArr = calculateRSI(history, 14);

        const sma20 = Math.round(sma20Arr[sma20Arr.length - 1] * 100) / 100;
        const sma50 = Math.round(sma50Arr[sma50Arr.length - 1] * 100) / 100;
        const sma200 = Math.round(sma200Arr[sma200Arr.length - 1] * 100) / 100;
        const ema12 = Math.round(ema12Arr[ema12Arr.length - 1] * 100) / 100;
        const ema26 = Math.round(ema26Arr[ema26Arr.length - 1] * 100) / 100;
        const bollingerUpper = Math.round(bbArr.upper[bbArr.upper.length - 1] * 100) / 100;
        const bollingerLower = Math.round(bbArr.lower[bbArr.lower.length - 1] * 100) / 100;
        const rsi = Math.round(rsiArr[rsiArr.length - 1] * 100) / 100;

        stocks.push({
          symbol,
          name,
          sector: sector.name,
          industry,
          marketCap,
          price,
          change,
          volume,
          peRatio: pe,
          eps,
          dividendYield,
          roe,
          debtToEquity,
          high52Week,
          low52Week,
          rsi,
          sma20,
          sma50,
          sma200,
          ema12,
          ema26,
          bollingerUpper,
          bollingerLower,
        });

        generatedInSector++;
      }
    }
  }

  return stocks.slice(0, count);
}

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// Generate historical candles deterministically seeded by stock symbol and timeframe
export function generateHistoricalCandles(
  symbol: string,
  timeframe: string = '1D',
  currentPrice: number = 100.0
): Candle[] {
  const rand = createPRNG(`${symbol}_${timeframe}_history_seed`);
  
  // Decide how many candles to generate based on timeframe
  // Timeframe options: 1D (daily candles), 1W, 1M, 3M, 1Y, 5Y
  // For lightweight charts, we represent dates as YYYY-MM-DD strings.
  let candleCount = 300;
  let intervalDays = 1;

  switch (timeframe) {
    case '1D': // Showing last 300 days
      candleCount = 300;
      intervalDays = 1;
      break;
    case '1W': // Showing last 300 weeks
      candleCount = 300;
      intervalDays = 7;
      break;
    case '1M': // Showing 120 months (10 years)
      candleCount = 120;
      intervalDays = 30;
      break;
    case '3M': // 3 month intervals
      candleCount = 100;
      intervalDays = 90;
      break;
    case '1Y':
      candleCount = 50;
      intervalDays = 365;
      break;
    case '5Y':
      candleCount = 20;
      intervalDays = 5 * 365;
      break;
  }

  const candles: Candle[] = [];
  let price = currentPrice;
  const now = new Date();
  
  // Random walk volatility based on symbol name
  const volatility = 0.01 + (symbol.charCodeAt(0) % 5) * 0.005;

  for (let i = 0; i < candleCount; i++) {
    const candleDate = new Date(now.getTime() - i * intervalDays * 24 * 60 * 60 * 1000);
    
    // Format date as YYYY-MM-DD
    const dateStr = candleDate.toISOString().split('T')[0];

    // Simulate price movement
    // Since we generate backwards, we divide the current price by the change
    const pctChange = (rand() * 2 - 1) * volatility;
    
    const open = price / (1 + pctChange);
    const close = price;
    
    const devHigh = rand() * volatility * 0.8;
    const devLow = rand() * volatility * 0.8;
    const high = Math.max(open, close) * (1 + devHigh);
    const low = Math.min(open, close) * (1 - devLow);

    // Simulate volume
    const volume = Math.round(1000 + rand() * 1000000);

    candles.push({
      time: dateStr,
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume,
    });

    // Move backward
    price = open;
  }

  // Reverse so that the oldest is first and current is last
  return candles.reverse();
}
