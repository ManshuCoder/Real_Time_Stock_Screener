'use client';

import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useStockStore } from '@/stores/useStockStore';

export default function RootProvider({ children }: { children: React.ReactNode }) {
  // Safe instantiation of QueryClient
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  const initializeStocks = useStockStore((state) => state.initializeStocks);

  useEffect(() => {
    // Instantly generate and load the 5,100 stock records into the store memory
    initializeStocks();
  }, [initializeStocks]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
