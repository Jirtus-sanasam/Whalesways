'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface ForexMover {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

export default function Forex() {
  const [gainers, setGainers] = useState<ForexMover[]>([]);
  const [losers, setLosers] = useState<ForexMover[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovers = async () => {
      try {
        const response = await fetch('/api/forex-movers');
        const data = await response.json();
        setGainers(data.gainers || []);
        setLosers(data.losers || []);
      } catch (error) {
        console.error('Error fetching forex movers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovers();
    // Refresh every 5 minutes
    const interval = setInterval(fetchMovers, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-lg p-6 animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6 animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      {/* Top Gainers */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-6 h-6 text-green-600" />
          <h2 className="text-xl font-bold text-gray-800">Top Forex Gainers</h2>
        </div>
        <div className="space-y-3">
          {gainers.length > 0 ? (
            gainers.map((mover, index) => (
              <div
                key={mover.symbol}
                className="flex items-center justify-between p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-500 w-6">
                    #{index + 1}
                  </span>
                  <div>
                    <p className="font-bold text-gray-800">{mover.symbol}</p>
                    <p className="text-sm text-gray-600">
                      ${mover.price.toFixed(4)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">
                    +{mover.changePercent.toFixed(2)}%
                  </p>
                  <p className="text-sm text-gray-600">
                    +{mover.change.toFixed(4)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No data available</p>
          )}
        </div>
      </div>

      {/* Top Losers */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingDown className="w-6 h-6 text-red-600" />
          <h2 className="text-xl font-bold text-gray-800">Top Forex Losers</h2>
        </div>
        <div className="space-y-3">
          {losers.length > 0 ? (
            losers.map((mover, index) => (
              <div
                key={mover.symbol}
                className="flex items-center justify-between p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-500 w-6">
                    #{index + 1}
                  </span>
                  <div>
                    <p className="font-bold text-gray-800">{mover.symbol}</p>
                    <p className="text-sm text-gray-600">
                      ${mover.price.toFixed(4)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-red-600">
                    {mover.changePercent.toFixed(2)}%
                  </p>
                  <p className="text-sm text-gray-600">
                    {mover.change.toFixed(4)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No data available</p>
          )}
        </div>
      </div>
    </div>
  );
}