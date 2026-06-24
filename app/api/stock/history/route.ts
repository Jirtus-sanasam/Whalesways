import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    const interval = searchParams.get('interval') || 'daily';

    if (!symbol) {
      return NextResponse.json({ error: 'Symbol is required' }, { status: 400 });
    }

    const intervalMap: Record<string, string> = {
      daily: '1d',
      weekly: '1wk',
      monthly: '1mo',
    };

    const rangeMap: Record<string, string> = {
      daily: '3mo',
      weekly: '1y',
      monthly: '5y',
    };

    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}`;
    const response = await axios.get(url, {
      params: {
        interval: intervalMap[interval],
        range: rangeMap[interval],
      }
    });

    const result = response.data.chart.result[0];
    
    if (!result || !result.timestamp) {
      return NextResponse.json({ error: 'No historical data found' }, { status: 404 });
    }

    const timestamps = result.timestamp;
    const quote = result.indicators.quote[0];
    
    const stockData = timestamps.map((time: number, index: number) => ({
      symbol: symbol.toUpperCase(),
      timestamp: new Date(time * 1000).toISOString().split('T')[0],
      open: quote.open[index] || 0,
      high: quote.high[index] || 0,
      low: quote.low[index] || 0,
      close: quote.close[index] || 0,
      volume: quote.volume[index] || 0,
    })).filter((item: any) => item.close > 0);

    return NextResponse.json(stockData.slice(0, 100));
  } catch (error: any) {
    console.error('Error in history API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch historical data' },
      { status: 500 }
    );
  }
}