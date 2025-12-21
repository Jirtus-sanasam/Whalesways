import axios from 'axios';
import { StockData, StockQuote } from '@/types/stock';

const API_KEY = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY;
const BASE_URL = 'https://www.alphavantage.co/query';

export async function getStockQuote(symbol: string): Promise<StockQuote | null> {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol: symbol.toUpperCase(),
        apikey: API_KEY,
      },
    });

    const quote = response.data['Global Quote'];
    
    if (!quote || Object.keys(quote).length === 0) {
      throw new Error('No data found for this symbol');
    }

    return {
      symbol: quote['01. symbol'],
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
      volume: parseInt(quote['06. volume']),
      timestamp: quote['07. latest trading day'],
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
    const functionMap = {
      daily: 'TIME_SERIES_DAILY',
      weekly: 'TIME_SERIES_WEEKLY',
      monthly: 'TIME_SERIES_MONTHLY',
    };

    console.log('Fetching time series for:', symbol); // Debug log

    const response = await axios.get(BASE_URL, {
      params: {
        function: functionMap[interval],
        symbol: symbol.toUpperCase(),
        outputsize: 'compact',
        apikey: API_KEY,
      },
    });

    console.log('API Response:', response.data); // Debug log - SEE WHAT API RETURNS

    const timeSeriesKey = Object.keys(response.data).find(key => 
      key.includes('Time Series')
    );

    console.log('Time Series Key Found:', timeSeriesKey); // Debug log

    if (!timeSeriesKey) {
      console.error('Available keys in response:', Object.keys(response.data)); // Debug log
      throw new Error('No time series data found');
    }

    const timeSeries = response.data[timeSeriesKey];
    
    return Object.entries(timeSeries).map(([date, values]: [string, any]) => ({
      symbol: symbol.toUpperCase(),
      timestamp: date,
      open: parseFloat(values['1. open']),
      high: parseFloat(values['2. high']),
      low: parseFloat(values['3. low']),
      close: parseFloat(values['4. close']),
      volume: parseInt(values['5. volume']),
    })).slice(0, 100);
  } catch (error: any) {
    console.error('Error fetching time series:', error);
    console.error('Error response data:', error.response?.data); // Debug log
    return [];
  }
}

export async function searchSymbol(query: string): Promise<any[]> {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        function: 'SYMBOL_SEARCH',
        keywords: query,
        apikey: API_KEY,
      },
    });

    return response.data.bestMatches || [];
  } catch (error) {
    console.error('Error searching symbol:', error);
    return [];
  }
}

// Add this NEW function for crypto
export async function getCryptoQuote(symbol: string): Promise<StockQuote | null> {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        function: 'CURRENCY_EXCHANGE_RATE',
        from_currency: symbol.toUpperCase(),
        to_currency: 'USD',
        apikey: API_KEY,
      },
    });

    const exchangeRate = response.data['Realtime Currency Exchange Rate'];
    
    if (!exchangeRate) {
      throw new Error('No crypto data found');
    }

    const price = parseFloat(exchangeRate['5. Exchange Rate']);
    
    return {
      symbol: symbol.toUpperCase() + '/USD',
      price: price,
      change: 0, // Alpha Vantage doesn't provide 24h change in this endpoint
      changePercent: 0,
      volume: 0,
      timestamp: exchangeRate['6. Last Refreshed'],
    };
  } catch (error) {
    console.error('Error fetching crypto quote:', error);
    return null;
  }
}

// Add this NEW function for crypto time series
export async function getCryptoTimeSeries(symbol: string): Promise<StockData[]> {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        function: 'DIGITAL_CURRENCY_DAILY',
        symbol: symbol.toUpperCase(),
        market: 'USD',
        apikey: API_KEY,
      },
    });

    const timeSeries = response.data['Time Series (Digital Currency Daily)'];
    
    if (!timeSeries) {
      throw new Error('No crypto time series data found');
    }

    return Object.entries(timeSeries).map(([date, values]: [string, any]) => ({
      symbol: symbol.toUpperCase(),
      timestamp: date,
      open: parseFloat(values['1a. open (USD)']),
      high: parseFloat(values['2a. high (USD)']),
      low: parseFloat(values['3a. low (USD)']),
      close: parseFloat(values['4a. close (USD)']),
      volume: parseFloat(values['5. volume']),
    })).slice(0, 100);
  } catch (error) {
    console.error('Error fetching crypto time series:', error);
    return [];
  }
}
