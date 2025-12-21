'use client';

import { useState } from 'react';
import { Search, TrendingUp } from 'lucide-react';
import { analyzeStock } from '@/lib/mlAnalysis';
import { StockData, StockQuote, MLPrediction } from '@/types/stock';
import StockChart from '@/components/StockChart';
import MLPredictionComponent from '@/components/MLprediction';
import { getStockQuote, getStockTimeSeries, getCryptoQuote, getCryptoTimeSeries } from '@/lib/yahooFinanceApi';

export default function Home() {
  const [symbol, setSymbol] = useState('');
  const [loading, setLoading] = useState(false);
  const [stockQuote, setStockQuote] = useState<StockQuote | null>(null);
  const [stockData, setStockData] = useState<StockData[]>([]);
  const [prediction, setPrediction] = useState<MLPrediction | null>(null);
  const [error, setError] = useState('');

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
    // Common crypto symbols
    const cryptoSymbols = ['BTC', 'ETH', 'USDT', 'BNB', 'XRP', 'ADA', 'DOGE', 'SOL', 'DOT', 'MATIC'];
    const isCrypto = cryptoSymbols.includes(symbol.toUpperCase());

    let quote;
    let timeSeries;

    if (isCrypto) {
      // Fetch crypto data
      const { getCryptoQuote, getCryptoTimeSeries } = await import('@/lib/stockapi');
      quote = await getCryptoQuote(symbol);
      timeSeries = await getCryptoTimeSeries(symbol);
    } else {
      // Fetch stock data
      quote = await getStockQuote(symbol);
      timeSeries = await getStockTimeSeries(symbol, 'daily');
    }
    
    if (!quote) {
      setError(`${isCrypto ? 'Crypto' : 'Stock'} symbol not found. Please try again.`);
      setLoading(false);
      return;
    }

    setStockQuote(quote);

    if (timeSeries.length === 0) {
      setError('Unable to fetch historical data');
      setLoading(false);
      return;
    }

    setStockData(timeSeries);

    // Perform ML analysis
    const analysis = analyzeStock(timeSeries);
    
    if (analysis) {
      setPrediction(analysis);
    }

  } catch (err) {
    setError('An error occurred. Please try again.');
    console.error(err);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">WhalesWays</h1>
          </div>
          <p className="text-gray-600 mt-2">AI-Powered Stock Market Analysis</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Search Form */}
        <div className="max-w-2xl mx-auto mb-8">
          <form onSubmit={handleSearch} className="bg-white rounded-lg shadow-lg p-6">
            <label htmlFor="symbol" className="block text-sm font-medium text-gray-700 mb-2">
              Enter Stock Symbol
            </label>
            <div className="flex gap-2">
              <input
                id="symbol"
                type="text"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                placeholder="e.g., AAPL, MSFT, GOOGL"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Analyze
                  </>
                )}
              </button>
            </div>
            {error && (
              <p className="mt-2 text-sm text-red-600">{error}</p>
            )}
          </form>
        </div>

        {/* Stock Quote */}
        {stockQuote && (
          <div className="max-w-6xl mx-auto mb-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{stockQuote.symbol}</h2>
                  <p className="text-sm text-gray-500">Last updated: {stockQuote.timestamp}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-gray-900">
                    ${stockQuote.price.toFixed(2)}
                  </p>
                  <p className={`text-lg ${stockQuote.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stockQuote.change >= 0 ? '+' : ''}{stockQuote.change.toFixed(2)} 
                    ({stockQuote.changePercent >= 0 ? '+' : ''}{stockQuote.changePercent.toFixed(2)}%)
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600">
                  Volume: {stockQuote.volume.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ML Prediction */}
        {prediction && (
          <div className="max-w-6xl mx-auto mb-8">
            <MLPredictionComponent prediction={prediction} />
          </div>
        )}

        {/* Stock Chart */}
        {stockData.length > 0 && (
          <div className="max-w-6xl mx-auto">
            <StockChart data={stockData} />
          </div>
        )}

        {/* Welcome Message */}
        {!stockQuote && !loading && (
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <TrendingUp className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome to WhalesWays
              </h2>
              <p className="text-gray-600 mb-6">
                Get real-time stock data with AI-powered technical analysis and price predictions. 
                Enter a stock symbol above to get started.
              </p>
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Popular symbols:</strong> AAPL, MSFT, GOOGL, AMZN, TSLA, NVDA, META
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-gray-600 text-sm">
          <p>© 2024 WhalesWays. Data provided by Alpha Vantage.</p>
          <p className="mt-2">For educational purposes only. Not financial advice.</p>
        </div>
      </footer>
    </div>
  );
}