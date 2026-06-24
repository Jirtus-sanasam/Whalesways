import { StockData, MLPrediction } from '@/types/stock';

// Simple Moving Average
function calculateSMA(data: number[], period: number): number {
  const slice = data.slice(0, period);
  return slice.reduce((sum, val) => sum + val, 0) / slice.length;
}

// Exponential Moving Average
function calculateEMA(data: number[], period: number): number {
  const k = 2 / (period + 1);
  let ema = data[0];
  
  for (let i = 1; i < Math.min(period, data.length); i++) {
    ema = data[i] * k + ema * (1 - k);
  }
  
  return ema;
}

// Relative Strength Index
function calculateRSI(data: number[], period: number = 14): number {
  if (data.length < period + 1) return 50;
  
  let gains = 0;
  let losses = 0;
  
  for (let i = 0; i < period; i++) {
    const change = data[i] - data[i + 1];
    if (change > 0) gains += change;
    else losses -= change;
  }
  
  const avgGain = gains / period;
  const avgLoss = losses / period;
  
  if (avgLoss === 0) return 100;
  
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}

// MACD (Moving Average Convergence Divergence)
function calculateMACD(data: number[]): number {
  const ema12 = calculateEMA(data, 12);
  const ema26 = calculateEMA(data, 26);
  return ema12 - ema26;
}

// Simple Linear Regression for price prediction
function linearRegression(data: number[]): { slope: number; intercept: number } {
  const n = data.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += data[i];
    sumXY += i * data[i];
    sumX2 += i * i;
  }
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  return { slope, intercept };
}

export function analyzeStock(stockData: StockData[], currency?: string): MLPrediction | null {
  if (stockData.length < 30) return null;
  
  const closePrices = stockData.map(d => d.close);
  const currentPrice = closePrices[0];
  
  // Calculate technical indicators
  const sma20 = calculateSMA(closePrices, 20);
  const sma50 = calculateSMA(closePrices, 50);
  const ema12 = calculateEMA(closePrices, 12);
  const rsi = calculateRSI(closePrices);
  const macd = calculateMACD(closePrices);
  
  // Linear regression prediction
  const recentPrices = closePrices.slice(0, 20);
  const { slope, intercept } = linearRegression(recentPrices);
  const predictedPrice = slope * recentPrices.length + intercept;
  
  // Determine trend
  let trend: 'bullish' | 'bearish' | 'neutral' = 'neutral';
  let confidence = 0;
  
  const bullishSignals = [
    currentPrice > sma20,
    currentPrice > sma50,
    rsi > 30 && rsi < 70,
    macd > 0,
    slope > 0,
  ];
  
  const bearishSignals = [
    currentPrice < sma20,
    currentPrice < sma50,
    rsi > 70 || rsi < 30,
    macd < 0,
    slope < 0,
  ];
  
  const bullishCount = bullishSignals.filter(s => s).length;
  const bearishCount = bearishSignals.filter(s => s).length;
  
  if (bullishCount > bearishCount) {
    trend = 'bullish';
    confidence = (bullishCount / bullishSignals.length) * 100;
  } else if (bearishCount > bullishCount) {
    trend = 'bearish';
    confidence = (bearishCount / bearishSignals.length) * 100;
  } else {
    confidence = 50;
  }
  
  return {
    symbol: stockData[0].symbol,
    currentPrice,
    predictedPrice: parseFloat(predictedPrice.toFixed(2)),
    confidence: parseFloat(confidence.toFixed(2)),
    trend,
    signals: {
      sma: parseFloat(sma20.toFixed(2)),
      ema: parseFloat(ema12.toFixed(2)),
      rsi: parseFloat(rsi.toFixed(2)),
      macd: parseFloat(macd.toFixed(4)),
    },
    currency: currency || 'USD',  // ADD THIS LINE
  };
}