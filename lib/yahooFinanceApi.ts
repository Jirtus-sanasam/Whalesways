import axios from 'axios';
import { StockData, StockQuote } from '@/types/stock';

export async function getStockQuote(symbol: string): Promise<StockQuote | null> {
  try {
    const response = await axios.get(`/api/stock/quote?symbol=${symbol}`);
    return response.data;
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
    const response = await axios.get(`/api/stock/history?symbol=${symbol}&interval=${interval}`);
    return response.data;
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