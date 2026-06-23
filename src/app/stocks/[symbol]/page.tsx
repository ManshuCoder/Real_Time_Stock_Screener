import React from 'react';
import StockDetailsClient from './StockDetailsClient';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ symbol: string }>;
};

// Next.js 15 Dynamic Metadata Generator
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const symbol = resolvedParams.symbol.toUpperCase();
  return {
    title: `${symbol} Stock Technical Analysis & Chart | ZeTheta Terminal`,
    description: `Evaluate live pricing feeds, financial statistics, SMA, EMA, RSI oscillations, and Volume Profiles for ${symbol}.`,
  };
}

export default async function StockDetailsPage({ params }: Props) {
  const resolvedParams = await params;
  return <StockDetailsClient symbol={resolvedParams.symbol} />;
}
