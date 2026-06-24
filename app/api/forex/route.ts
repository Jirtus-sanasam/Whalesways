import { NextResponse } from 'next/server';
import axios from 'axios';

interface ForexMover {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

export async function GET() {
  try {
    // Major forex pairs to track
    const forexPairs = [
      'EURUSD=X',
      'GBPUSD=X',
      'USDJPY=X',
      'AUDUSD=X',
      'USDCAD=X',
      'USDCHF=X',
      'NZDUSD=X',
      'EURGBP=X',
      'EURJPY=X',
      'GBPJPY=X',
    ];

    const promises = forexPairs.map(async (symbol) => {
      try {
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}`;
        const response = await axios.get(url, {
          params: {
            interval: '1d',
            range: '2d',
          },
        });

        const result = response.data.chart.result[0];
        if (!result) return null;

        const meta = result.meta;
        const quote = result.indicators.quote[0];
        
        const currentPrice = meta.regularMarketPrice || quote.close[quote.close.length - 1];
        const previousClose = meta.chartPreviousClose;
        
        if (!currentPrice || !previousClose) return null;

        const change = currentPrice - previousClose;
        const changePercent = (change / previousClose) * 100;

        return {
          symbol: symbol.replace('=X', ''),
          price: currentPrice,
          change: change,
          changePercent: changePercent,
        };
      } catch (err) {
        console.error(`Error fetching ${symbol}:`, err);
        return null;
      }
    });

    const results = await Promise.all(promises);
    const validResults = results.filter((r): r is ForexMover => r !== null);

    // Sort by change percent
    const sorted = validResults.sort((a, b) => b.changePercent - a.changePercent);

    // Get top 5 gainers and losers
    const gainers = sorted.slice(0, 5);
    const losers = sorted.slice(-5).reverse();

    return NextResponse.json({ gainers, losers });
  } catch (error) {
    console.error('Error fetching forex movers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch forex movers' },
      { status: 500 }
    );
  }
}