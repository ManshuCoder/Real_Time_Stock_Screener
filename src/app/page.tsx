'use client';

import React from 'react';
import SummaryCards from '@/features/analytics/SummaryCards';
import FilterPanel from '@/features/screener/FilterPanel';
import StockTable from '@/features/screener/StockTable';
import {
  GridErrorBoundary,
  FilterErrorBoundary,
} from '@/components/ErrorBoundaries';

export default function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      
      {/* 1. Real-Time Terminal Metrics Cards */}
      <SummaryCards />

      {/* 2. Advanced Multi-Filter Panel */}
      <FilterErrorBoundary>
        <FilterPanel />
      </FilterErrorBoundary>

      {/* 3. High-Performance Virtualized Grid */}
      <GridErrorBoundary>
        <StockTable />
      </GridErrorBoundary>
      
    </div>
  );
}
