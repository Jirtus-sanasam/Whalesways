import { NextResponse } from "next/server";

const symbols = [
  // US Markets
  { symbol: "^GSPC", name: "S&P 500" },
  { symbol: "^DJI",  name: "Dow Jones" },
  { symbol: "^IXIC", name: "NASDAQ" },
  { symbol: "^RUT",  name: "Russell 2000" },
  { symbol: "^VIX",  name: "VIX" },
  { symbol: "GC=F",  name: "Gold" },

  // Indian Markets
  { symbol: "^NSEI",  name: "Nifty 50" },
  { symbol: "^NSEBANK", name: "Bank Nifty" },
  { symbol: "^BSESN", name: "Sensex" },

  // Crypto
  { symbol: "BTC-USD", name: "Bitcoin" },
  { symbol: "ETH-USD", name: "Ethereum" },
  { symbol: "BNB-USD", name: "BNB" },
];

export async function GET() {
  try {
    const results = await Promise.allSettled(
      symbols.map(({ symbol }) =>
        fetch(
          `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`,
          { headers: { "User-Agent": "Mozilla/5.0" } }
        ).then((r) => r.json())
      )
    );

    const data = results
      .map((r, i) => {
        if (r.status !== "fulfilled") return null;
        const meta = r.value?.chart?.result?.[0]?.meta;
        if (!meta) return null;
        const price = meta.regularMarketPrice;
        const prev  = meta.chartPreviousClose;
        const change = price - prev;
        const changePercent = (change / prev) * 100;
        return {
          symbol: symbols[i].symbol,
          name: symbols[i].name,
          price,
          change,
          changePercent,
        };
      })
      .filter(Boolean);

    if (data.length === 0)
      return NextResponse.json({ error: "All quotes failed" }, { status: 502 });

    return NextResponse.json(data);
  } catch (error) {
    console.error("Market fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch markets" }, { status: 500 });
  }
}