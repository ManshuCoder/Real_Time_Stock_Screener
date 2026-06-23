import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import RootProvider from "@/providers/RootProvider";

export const metadata: Metadata = {
  title: "ZeTheta Terminal - Real-Time Stock Screener & Advanced Analytics",
  description: "A production-grade, ultra-high-performance real-time stock screener and compound filter engine with advanced charts, indicators, and watchlists.",
  keywords: ["stock screener", "real-time stocks", "tradingview charts", "fintech dashboard", "technical analysis", "finviz alternative"],
  authors: [{ name: "Antigravity Dev Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className="antialiased min-h-screen bg-[#040811] text-slate-100 flex flex-col font-sans"
      >
        <RootProvider>
          <Navbar />
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </main>
        </RootProvider>
      </body>
    </html>
  );
}
