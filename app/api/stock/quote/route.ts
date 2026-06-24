import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');

    if (!symbol) {
      return NextResponse.json({ error: 'Symbol is required' }, { status: 400 });
    }

    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}`;
    const response = await axios.get(url);
    
    const result = response.data.chart.result[0];
    
    if (!result) {
      return NextResponse.json({ error: 'No data found' }, { status: 404 });
    }

    const meta = result.meta;
    const currentPrice = meta.regularMarketPrice;
    const previousClose = meta.chartPreviousClose || meta.previousClose;
    const change = currentPrice - previousClose;
    const changePercent = (change / previousClose) * 100;

    // Get currency from Yahoo Finance data
    const currency = meta.currency || 'USD';

    return NextResponse.json({
      symbol: meta.symbol,
      price: currentPrice,
      change: change,
      changePercent: changePercent,
      volume: meta.regularMarketVolume || 0,
      timestamp: new Date(meta.regularMarketTime * 1000).toISOString().split('T')[0],
      currency: currency,  // ADD THIS LINE
    });
  } catch (error: any) {
    console.error('Error in quote API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch quote' },
      { status: 500 }
    );
  }
}