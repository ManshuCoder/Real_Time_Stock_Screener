'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWebSocket } from '@/hooks/useWebSocket';
import {
  Activity,
  Wifi,
  WifiOff,
  RefreshCw,
  TrendingUp,
  LayoutDashboard,
  Bookmark,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { connectionStatus, connect, disconnect, simulateLoss } = useWebSocket();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'bg-emerald-500 text-emerald-400 border-emerald-500/30';
      case 'reconnecting':
        return 'bg-amber-500 text-amber-400 border-amber-500/30';
      case 'disconnected':
        return 'bg-rose-500 text-rose-400 border-rose-500/30';
    }
  };

  const navItems = [
    { name: 'Screener', path: '/', icon: LayoutDashboard },
    { name: 'Watchlist', path: '/watchlist', icon: Bookmark },
    { name: 'Analytics', path: '/analytics', icon: TrendingUp },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-900 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo Branding */}
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-lg shadow-blue-500/20">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <Link href="/" className="text-lg font-black tracking-tight text-white sm:text-xl">
            ZeTheta <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent font-medium text-sm">TERMINAL</span>
          </Link>
        </div>

        {/* Route Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold tracking-wide transition ${
                  isActive
                    ? 'bg-blue-600/10 text-blue-400'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* WebSocket Connection Controller */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold tracking-wider uppercase transition bg-slate-950/80 hover:bg-slate-900 ${
              connectionStatus === 'connected'
                ? 'border-emerald-500/20 text-emerald-400'
                : connectionStatus === 'reconnecting'
                ? 'border-amber-500/20 text-amber-400 animate-pulse'
                : 'border-rose-500/20 text-rose-400'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${getStatusColor()}`} />
            {connectionStatus}
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {dropdownOpen && (
            <>
              {/* Overlay Backdrop to close */}
              <div
                className="fixed inset-0 z-10"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-900 bg-slate-950 p-2 shadow-2xl z-20">
                <div className="px-3 py-2 border-b border-slate-900 mb-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                    Network Control Center
                  </span>
                </div>
                {connectionStatus === 'connected' ? (
                  <>
                    <button
                      onClick={() => {
                        disconnect();
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-400 hover:bg-rose-950/30 transition"
                    >
                      <WifiOff className="w-4 h-4" /> Disconnect Feed
                    </button>
                    <button
                      onClick={() => {
                        simulateLoss();
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-amber-400 hover:bg-amber-950/30 transition"
                    >
                      <AlertTriangle className="w-4 h-4" /> Simulate Net Drop
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      connect();
                      setDropdownOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-emerald-400 hover:bg-emerald-950/30 transition"
                  >
                    <Wifi className="w-4 h-4" /> Connect Live Feed
                  </button>
                )}
                {connectionStatus === 'reconnecting' && (
                  <div className="flex w-full items-center gap-2 px-3 py-2 text-xs text-amber-500">
                    <RefreshCw className="w-4 h-4 animate-spin" /> Backing off / Retrying...
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile nav indicator bar */}
      <div className="flex md:hidden items-center justify-around border-t border-slate-900 py-2 bg-slate-950">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex flex-col items-center gap-1 text-[10px] font-bold tracking-wider uppercase transition ${
                isActive ? 'text-blue-500' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
