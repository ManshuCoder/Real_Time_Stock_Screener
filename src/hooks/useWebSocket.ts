import { useState, useEffect } from 'react';
import { wsSimulator, ConnectionStatus } from '@/services/websocket-simulator';

export function useWebSocket() {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');

  useEffect(() => {
    // Sync with the singleton simulator's status
    setStatus(wsSimulator.getStatus());

    // Subscribe to state transitions
    const unsubscribe = wsSimulator.subscribeStatus((newStatus) => {
      setStatus(newStatus);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return {
    connectionStatus: status,
    connect: () => wsSimulator.connect(),
    disconnect: () => wsSimulator.disconnect(),
    simulateLoss: () => wsSimulator.simulateConnectionLoss(),
  };
}
