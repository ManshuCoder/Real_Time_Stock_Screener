const { WebSocketServer } = require('ws');
const fs = require('fs');
const path = require('path');

function loadEnvFile() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;

  fs.readFileSync(envPath, 'utf8')
    .split('\n')
    .forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;

      const separatorIndex = trimmed.indexOf('=');
      if (separatorIndex === -1) return;

      const key = trimmed.slice(0, separatorIndex).trim();
      const value = trimmed.slice(separatorIndex + 1).trim();
      if (key && process.env[key] === undefined) {
        process.env[key] = value;
      }
    });
}

loadEnvFile();

const PORT = process.env.WS_PORT || process.env.PORT || 8080;
const wss = new WebSocketServer({ port: PORT });

console.log(`=========================================`);
console.log(`   Real-Time Stock Screener WS Server    `);
console.log(`   Running on ws://localhost:${PORT}      `);
console.log(`=========================================`);

// Define sectors and generate a list of mock stocks
const SECTORS = ['Technology', 'Financial Services', 'Healthcare', 'Consumer Cyclical', 'Consumer Defensive', 'Energy', 'Industrials', 'Communication Services', 'Utilities', 'Basic Materials', 'Real Estate'];
const SECTOR_CODES = ['TC', 'FI', 'HC', 'CC', 'CD', 'EN', 'IN', 'CS', 'UT', 'BM', 'RE'];

// Generate 5,000 symbols deterministically to match client
const stocks = [];
const symbols = [];
const sectorCounts = Math.ceil(5100 / SECTORS.length);

for (let sIdx = 0; sIdx < SECTORS.length; sIdx++) {
  const sector = SECTORS[sIdx];
  const code = SECTOR_CODES[sIdx];
  let generatedInSector = 0;
  
  for (let i = 0; i < 26 && generatedInSector < sectorCounts; i++) {
    const char1 = String.fromCharCode(65 + i);
    for (let j = 0; j < 26 && generatedInSector < sectorCounts; j++) {
      const char2 = String.fromCharCode(65 + j);
      const symbol = `${code}${char1}${char2}`;
      
      const price = Math.round((20 + Math.random() * 500) * 100) / 100;
      const change = Math.round((Math.random() * 8 - 4) * 100) / 100;

      stocks.push({ symbol, sector, price, change });
      symbols.push(symbol);
      generatedInSector++;
    }
  }
}

// Client handler
wss.on('connection', (ws) => {
  console.log(`[Server] New client connected. Total clients: ${wss.clients.size}`);
  
  // Send welcome message
  ws.send(JSON.stringify({ type: 'welcome', message: 'Connected to Real-Time Stock Screener WebSocket Simulator' }));

  // Keep alive ping-pong
  ws.on('close', () => {
    console.log(`[Server] Client disconnected. Total clients: ${wss.clients.size}`);
  });
});

// Periodic tick loop
setInterval(() => {
  if (wss.clients.size === 0) return;

  // Sector drift factors
  const sectorDrifts = {};
  SECTORS.forEach((sec) => {
    sectorDrifts[sec] = (Math.random() - 0.5) * 0.003;
  });

  // Select 250 stocks to update
  const ticks = [];
  const updateCount = 250;

  for (let i = 0; i < updateCount; i++) {
    const randIdx = Math.floor(Math.random() * stocks.length);
    const stock = stocks[randIdx];

    const sectorDrift = sectorDrifts[stock.sector] || 0;
    const stockDrift = (Math.random() - 0.5) * 0.006;
    const totalReturn = sectorDrift + stockDrift;

    stock.price = Math.max(0.01, stock.price * (1 + totalReturn));
    stock.change = stock.change + totalReturn * 100;
    const volumeUpdate = Math.round(Math.random() * 2500);

    ticks.push({
      symbol: stock.symbol,
      price: Math.round(stock.price * 100) / 100,
      change: Math.round(stock.change * 100) / 100,
      volumeUpdate
    });
  }

  // Broadcast to all connected clients
  const payload = JSON.stringify({ type: 'ticks', data: ticks });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) { // OPEN
      client.send(payload);
    }
  });
}, 1000);
