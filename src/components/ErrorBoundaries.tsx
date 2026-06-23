'use client';

import React from 'react';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import { AlertOctagon, RotateCcw } from 'lucide-react';

function GridErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  return (
    <div className="w-full h-[400px] flex flex-col items-center justify-center gap-4 bg-slate-950/80 border border-red-900/30 rounded-xl p-6 text-center">
      <div className="p-3 bg-red-950/30 border border-red-500/30 rounded-full text-red-500">
        <AlertOctagon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold text-slate-100">Screener Grid Error</h3>
      <p className="text-sm text-slate-400 max-w-md">
        An error occurred while rendering the real-time stock grid:
        <code className="block mt-2 px-2 py-1 bg-slate-900 border border-slate-800 rounded text-rose-400 text-xs font-mono">
          {errorMessage}
        </code>
      </p>
      <button
        onClick={resetErrorBoundary}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-sm transition"
      >
        <RotateCcw className="w-4 h-4" /> Reset Grid View
      </button>
    </div>
  );
}

function ChartErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  return (
    <div className="w-full h-[500px] flex flex-col items-center justify-center gap-4 bg-slate-950/80 border border-red-900/30 rounded-xl p-6 text-center">
      <div className="p-3 bg-red-950/30 border border-red-500/30 rounded-full text-red-500">
        <AlertOctagon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold text-slate-100">Technical Chart Error</h3>
      <p className="text-sm text-slate-400 max-w-md">
        An error occurred while initializing or drawing the TradingView Lightweight Chart:
        <code className="block mt-2 px-2 py-1 bg-slate-900 border border-slate-800 rounded text-rose-400 text-xs font-mono">
          {errorMessage}
        </code>
      </p>
      <button
        onClick={resetErrorBoundary}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-sm transition"
      >
        <RotateCcw className="w-4 h-4" /> Reload Chart Component
      </button>
    </div>
  );
}

function FilterErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  return (
    <div className="w-full flex flex-col gap-3 p-4 bg-slate-950 border border-red-900/30 rounded-xl">
      <div className="flex items-center gap-2 text-red-500 font-bold text-sm">
        <AlertOctagon className="w-4 h-4" />
        Filter Engine Failure
      </div>
      <p className="text-xs text-slate-400">
        Failed to build active query filters:
        <code className="block mt-1.5 px-2 py-1 bg-slate-900 rounded text-rose-400 text-xs font-mono">
          {errorMessage}
        </code>
      </p>
      <button
        onClick={resetErrorBoundary}
        className="flex items-center justify-center gap-1.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold rounded-lg text-xs transition"
      >
        <RotateCcw className="w-3.5 h-3.5" /> Clear Filters & Retry
      </button>
    </div>
  );
}

export function GridErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary
      FallbackComponent={GridErrorFallback}
      onReset={() => {
        // Clear stock store or re-initialize
      }}
    >
      {children}
    </ErrorBoundary>
  );
}

export function ChartErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary FallbackComponent={ChartErrorFallback}>
      {children}
    </ErrorBoundary>
  );
}

export function FilterErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary
      FallbackComponent={FilterErrorFallback}
      onReset={() => {
        // Clear filter store
      }}
    >
      {children}
    </ErrorBoundary>
  );
}
