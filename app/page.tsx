'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import { analyzeStock } from '@/lib/mlAnalysis';
import { StockData, StockQuote, MLPrediction } from '@/types/stock';
import StockChart from '@/components/StockChart';
import MLPredictionComponent from '@/components/MLprediction';
import {
  getStockQuote,
  getStockTimeSeries,
  getCryptoQuote,
  getCryptoTimeSeries,
} from '@/lib/yahooFinanceApi';
import News from '@/components/News';
import MarketTicker from '@/components/MarketTicker';

// helper to fetch quote from your API
async function fetchQuote(symbol: string) {
  const res = await fetch(`/api/stock/quote?symbol=${symbol}`);
  if (!res.ok) return null;
  return res.json();
}

export default function Home() {
  const [symbol, setSymbol] = useState('');
  const [loading, setLoading] = useState(false);
  const [stockQuote, setStockQuote] = useState<StockQuote | null>(null);
  const [stockData, setStockData] = useState<StockData[]>([]);
  const [prediction, setPrediction] = useState<MLPrediction | null>(null);
  const [error, setError] = useState('');

  // forex & crypto state
  const [cryptoQuotes, setCryptoQuotes] = useState<any[]>([]);
  const [forexQuotes, setForexQuotes] = useState<any[]>([]);

  // 🔁 load forex & crypto quotes
  useEffect(() => {
    const cryptoSymbols = ['BTC-USD', 'ETH-USD', 'BNB-USD', 'SOL-USD', 'XRP-USD'];
    const forexSymbols = ['EURUSD=X', 'USDINR=X', 'GBPUSD=X', 'USDJPY=X', 'AUDUSD=X'];

    async function loadMarketData() {
      const cryptoData = await Promise.all(
        cryptoSymbols.map((sym) => fetchQuote(sym))
      );
      const forexData = await Promise.all(
        forexSymbols.map((sym) => fetchQuote(sym))
      );

      setCryptoQuotes(cryptoData.filter(Boolean));
      setForexQuotes(forexData.filter(Boolean));
    }

    loadMarketData();
    const interval = setInterval(loadMarketData, 30000);
    return () => clearInterval(interval);
  }, []);

  // 🔍 search handler
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!symbol.trim()) {
      setError('Please enter a stock or crypto symbol');
      return;
    }

    setLoading(true);
    setError('');
    setStockQuote(null);
    setStockData([]);
    setPrediction(null);

    try {
      const cryptoSymbols = ['BTC', 'ETH', 'USDT', 'BNB', 'XRP', 'ADA', 'DOGE', 'SOL', 'DOT', 'MATIC'];
      const isCrypto = cryptoSymbols.includes(symbol.toUpperCase());

      let quote;
      let timeSeries;

      if (isCrypto) {
        quote = await getCryptoQuote(symbol);
        timeSeries = await getCryptoTimeSeries(symbol);
      } else {
        quote = await getStockQuote(symbol);
        timeSeries = await getStockTimeSeries(symbol, 'daily');
      }

      if (!quote) {
        setError(`${isCrypto ? 'Crypto' : 'Stock'} symbol not found`);
        return;
      }

      setStockQuote(quote);
      setStockData(timeSeries);

      const analysis = analyzeStock(timeSeries, quote.currency);
      if (analysis) setPrediction(analysis);
    } catch (err) {
      console.error(err);
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <MarketTicker />
      <main className="container mx-auto px-4 py-8  ">
        <div className="max-w-2xl mx-auto mb-8">
  <form onSubmit={handleSearch} className="rounded-lg p-6 bg-[#1541ba] backdrop-blur-lg border border-white/20 shadow-2xl text-white" >

            <label className="block text-sm mb-2">Enter Stock Symbol</label>
            <div className="flex gap-2">
              <input
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                placeholder="AAPL, BTC, EURUSD"
                className="flex-1 px-4 py-2 rounded-lg text-white 
           border-2 border-white/40 
           hover:border-white 
           focus:border-white focus:outline-none 
           transition-all duration-300"

              />
              <button
                disabled={loading}
                className="px-6 py-2 bg-blue-600 rounded-lg"
              >
                {loading ? 'Analyzing...' : 'Analyze'}
              </button>
            </div>
            {error && <p className="text-red-500 mt-2">{error}</p>}
          </form>
        </div>
      
    
        {stockQuote && <MLPredictionComponent prediction={prediction!} />}
        {stockData.length > 0 && <StockChart data={stockData} />}
      </main>
      <News />
      
    </div>
  );
}
