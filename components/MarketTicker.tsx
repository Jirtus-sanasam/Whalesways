"use client";
import { useEffect, useState } from "react";

interface MarketIndex {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export default function MarketTicker() {
  const [markets, setMarkets] = useState<MarketIndex[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMarkets = async () => {
      try {
        const res = await fetch("/api/markets");
        const data = await res.json();

        // Catch API-level errors
        if (data.error) throw new Error(data.error);
        if (!Array.isArray(data)) throw new Error("Invalid response");

        setMarkets(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Failed to load markets");
      } finally {
        setLoading(false);
      }
    };

    loadMarkets();
    const interval = setInterval(loadMarkets, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (loading) return (
    <div className="bg-[#0f172a] text-slate-400 border-b border-slate-700 px-6 py-4">
      Loading market data...
    </div>
  );

  if (error) return (
    <div className="bg-[#0f172a] text-red-400 border-b border-slate-700 px-6 py-4">
      ⚠ {error}
    </div>
  );

return (
  <div className="bg-[#0f172a] text-white border-b border-slate-700">
    <div className="flex overflow-x-auto">
      {markets.map((market) => {
        const positive = market.change >= 0;
        const color = positive ? "text-green-400" : "text-red-400";
        const sign = positive ? "+" : "";
        return (
          <div
            key={market.symbol}
            className="flex-shrink-0 px-4 py-3 border-r border-slate-700 min-w-[180px]"
          >
            <p className="text-xs text-slate-400 truncate">{market.name}</p>
            <p className="text-lg font-bold mt-0.5">
              {market.price?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className={`text-xs mt-0.5 ${color}`}>
              {positive ? "▲" : "▼"} {sign}{market.change?.toFixed(2)} ({sign}{market.changePercent?.toFixed(2)}%)
            </p>
          </div>
        );
      })}
    </div>
  </div>
);
}