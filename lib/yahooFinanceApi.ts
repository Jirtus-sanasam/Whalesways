import axios from 'axios';
import { StockData, StockQuote } from '@/types/stock';

const YAHOO_API_BASE = 'https://query1.finance.yahoo.com/v8/finance';
const YAHOO_CHART_BASE = 'https://query1.finance.yahoo.com/v8/finance/chart';

export async function getStockQuote(symbol: string): Promise<StockQuote | null> {
  try {
    const url = `${YAHOO_API_BASE}/chart/${symbol}`;
    const response = await axios.get(url);
    
    const result = response.data.chart.result[0];
    
    if (!result) {
      throw new Error('No data found for this symbol');
    }

    const meta = result.meta;
    const quote = result.indicators.quote[0];
    const timestamp = result.timestamp;
    
    // Get current price
    const currentPrice = meta.regularMarketPrice;
    const previousClose = meta.chartPreviousClose || meta.previousClose;
    const change = currentPrice - previousClose;
    const changePercent = (change / previousClose) * 100;

    return {
      symbol: meta.symbol,
      price: currentPrice,
      change: change,
      changePercent: changePercent,
      volume: meta.regularMarketVolume || 0,
      timestamp: new Date(meta.regularMarketTime * 1000).toISOString().split('T')[0],
    };
  } catch (error) {
    console.error('Error fetching stock quote:', error);
    return null;
  }
}

export async function getStockTimeSeries(
  symbol: string,
  interval: 'daily' | 'weekly' | 'monthly' = 'daily'
): Promise<StockData[]> {
  try {
    const intervalMap = {
      daily: '1d',
      weekly: '1wk',
      monthly: '1mo',
    };

    const rangeMap = {
      daily: '3mo',
      weekly: '1y',
      monthly: '5y',
    };

    const url = `${YAHOO_CHART_BASE}/${symbol}`;
    const response = await axios.get(url, {
      params: {
        interval: intervalMap[interval],
        range: rangeMap[interval],
      }
    });

    const result = response.data.chart.result[0];
    
    if (!result || !result.timestamp) {
      throw new Error('No historical data found');
    }

    const timestamps = result.timestamp;
    const quote = result.indicators.quote[0];
    
    const stockData: StockData[] = timestamps.map((time: number, index: number) => ({
      symbol: symbol.toUpperCase(),
      timestamp: new Date(time * 1000).toISOString().split('T')[0],
      open: quote.open[index] || 0,
      high: quote.high[index] || 0,
      low: quote.low[index] || 0,
      close: quote.close[index] || 0,
      volume: quote.volume[index] || 0,
    })).filter((item: StockData) => item.close > 0); // Filter out invalid data

    return stockData.slice(0, 100);
    
  } catch (error) {
    console.error('Error fetching time series:', error);
    return [];
  }
}

export async function searchSymbol(query: string): Promise<any[]> {
  try {
    const url = `https://query1.finance.yahoo.com/v1/finance/search`;
    const response = await axios.get(url, {
      params: {
        q: query,
        quotesCount: 10,
        newsCount: 0,
      }
    });

    return response.data.quotes || [];
  } catch (error) {
    console.error('Error searching symbol:', error);
    return [];
  }
}

// Crypto quote function
export async function getCryptoQuote(symbol: string): Promise<StockQuote | null> {
  const cryptoSymbol = symbol.includes('-') ? symbol : `${symbol}-USD`;
  return getStockQuote(cryptoSymbol);
}

// Crypto time series function
export async function getCryptoTimeSeries(symbol: string): Promise<StockData[]> {
  const cryptoSymbol = symbol.includes('-') ? symbol : `${symbol}-USD`;
  return getStockTimeSeries(cryptoSymbol, 'daily');
}