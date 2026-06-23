export const env = {
  wsUrl: process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:8080',
  wsMode: (process.env.NEXT_PUBLIC_WS_MODE ?? 'external') as 'external' | 'simulator',
  wsReconnectMaxDelay: Number(process.env.NEXT_PUBLIC_WS_RECONNECT_MAX_DELAY ?? 16000),
  wsTickInterval: Number(process.env.NEXT_PUBLIC_WS_TICK_INTERVAL ?? 1000),
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? 'ZeTheta Terminal',
} as const;

export const useExternalWebSocket = env.wsMode === 'external';
