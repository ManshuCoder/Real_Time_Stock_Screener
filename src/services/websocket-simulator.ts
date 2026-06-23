import { env, useExternalWebSocket } from '@/config/env';
import { useStockStore } from '@/stores/useStockStore';

export type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected';

type StatusCallback = (status: ConnectionStatus) => void;

type TickPayload = {
  symbol: string;
  price: number;
  change: number;
  volumeUpdate: number;
};

class WebSocketSimulator {
  private status: ConnectionStatus = 'disconnected';
  private timer: NodeJS.Timeout | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private statusListeners: Set<StatusCallback> = new Set();
  private reconnectAttempts = 0;
  private isManuallyDisconnected = false;
  private socket: WebSocket | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.connect();
    }
  }

  public getStatus(): ConnectionStatus {
    return this.status;
  }

  public subscribeStatus(callback: StatusCallback): () => void {
    this.statusListeners.add(callback);
    callback(this.status);
    return () => {
      this.statusListeners.delete(callback);
    };
  }

  private setStatus(newStatus: ConnectionStatus) {
    if (this.status === newStatus) return;
    this.status = newStatus;
    this.statusListeners.forEach((listener) => listener(newStatus));
  }

  public connect() {
    if (this.status === 'connected') return;

    this.isManuallyDisconnected = false;
    this.reconnectAttempts = 0;

    if (useExternalWebSocket) {
      this.connectExternal();
      return;
    }

    this.setStatus('connected');
    this.startSimulation();
  }

  public disconnect() {
    this.isManuallyDisconnected = true;
    this.setStatus('disconnected');
    this.stopSimulation();
    this.stopReconnect();
    this.closeSocket();
  }

  public simulateConnectionLoss() {
    if (this.status !== 'connected') return;

    if (useExternalWebSocket) {
      this.closeSocket();
      this.triggerAutoReconnect();
      return;
    }

    this.setStatus('disconnected');
    this.stopSimulation();
    this.triggerAutoReconnect();
  }

  private connectExternal() {
    this.closeSocket();
    this.setStatus('reconnecting');

    try {
      const socket = new WebSocket(env.wsUrl);
      this.socket = socket;

      socket.onopen = () => {
        this.reconnectAttempts = 0;
        this.setStatus('connected');
      };

      socket.onmessage = (event) => {
        this.handleExternalMessage(event.data);
      };

      socket.onerror = () => {
        if (this.status !== 'connected') {
          this.setStatus('reconnecting');
        }
      };

      socket.onclose = () => {
        this.socket = null;
        if (this.isManuallyDisconnected) {
          this.setStatus('disconnected');
          return;
        }
        this.triggerAutoReconnect();
      };
    } catch {
      this.triggerAutoReconnect();
    }
  }

  private handleExternalMessage(raw: string) {
    try {
      const message = JSON.parse(raw) as {
        type?: string;
        data?: TickPayload[];
      };

      if (message.type === 'ticks' && Array.isArray(message.data)) {
        const { isLoaded, initializeStocks, updateStockPrices } = useStockStore.getState();
        if (!isLoaded) {
          initializeStocks();
        }
        updateStockPrices(message.data);
      }
    } catch {
      // Ignore malformed payloads
    }
  }

  private triggerAutoReconnect() {
    if (this.isManuallyDisconnected) return;

    this.setStatus('reconnecting');
    this.reconnectAttempts++;

    const delay = Math.min(
      env.wsReconnectMaxDelay,
      Math.pow(2, this.reconnectAttempts - 1) * 1000
    );

    this.reconnectTimer = setTimeout(() => {
      if (useExternalWebSocket) {
        this.connectExternal();
        return;
      }

      const success = Math.random() > 0.5 || this.reconnectAttempts >= 3;

      if (success) {
        this.reconnectAttempts = 0;
        this.setStatus('connected');
        this.startSimulation();
      } else {
        this.triggerAutoReconnect();
      }
    }, delay);
  }

  private startSimulation() {
    this.stopSimulation();
    this.timer = setInterval(() => {
      this.tick();
    }, env.wsTickInterval);
  }

  private stopSimulation() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private stopReconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private closeSocket() {
    if (this.socket) {
      this.socket.onopen = null;
      this.socket.onmessage = null;
      this.socket.onerror = null;
      this.socket.onclose = null;
      this.socket.close();
      this.socket = null;
    }
  }

  private tick() {
    const { stocks, symbols, updateStockPrices, isLoaded, initializeStocks } =
      useStockStore.getState();

    if (!isLoaded) {
      initializeStocks();
      return;
    }

    if (symbols.length === 0) return;

    const sectors = [
      'Technology',
      'Financial Services',
      'Healthcare',
      'Consumer Cyclical',
      'Consumer Defensive',
      'Energy',
      'Industrials',
      'Communication Services',
      'Utilities',
      'Basic Materials',
      'Real Estate',
    ];

    const sectorDrifts: Record<string, number> = {};
    sectors.forEach((sector) => {
      sectorDrifts[sector] = (Math.random() - 0.5) * 0.004;
    });

    const updateCount = 250;
    const ticks: TickPayload[] = [];

    for (let i = 0; i < updateCount; i++) {
      const randIdx = Math.floor(Math.random() * symbols.length);
      const symbol = symbols[randIdx];
      const stock = stocks[symbol];
      if (!stock) continue;

      const sectorDrift = sectorDrifts[stock.sector] || 0;
      const stockDrift = (Math.random() - 0.5) * 0.007;

      const totalReturn = sectorDrift + stockDrift;
      const newPrice = Math.max(0.01, stock.price * (1 + totalReturn));
      const changePercent = stock.change + totalReturn * 100;
      const volumeUpdate = Math.round(Math.random() * 3000);

      ticks.push({
        symbol,
        price: newPrice,
        change: changePercent,
        volumeUpdate,
      });
    }

    updateStockPrices(ticks);
  }
}

export const wsSimulator = new WebSocketSimulator();
