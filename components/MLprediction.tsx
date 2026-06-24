"use client";

import { MLPrediction } from "@/types/stock";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface MLPredictionProps {
  prediction: MLPrediction;
}

export default function MLPredictionComponent({
  prediction,
}: MLPredictionProps) {
  const priceChange = prediction.predictedPrice - prediction.currentPrice;
  const priceChangePercent = (priceChange / prediction.currentPrice) * 100;

  const getTrendIcon = () => {
    switch (prediction.trend) {
      case "bullish":
        return <TrendingUp className="w-8 h-8 text-green-500" />;
      case "bearish":
        return <TrendingDown className="w-8 h-8 text-red-500" />;
      default:
        return <Minus className="w-8 h-8 text-gray-500" />;
    }
  };

  const getTrendColor = () => {
    switch (prediction.trend) {
      case "bullish":
        return "text-green-600";
      case "bearish":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="bg-[#0d38ac] rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-bold mb-4">ML Analysis & Prediction</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Trend Prediction */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-600">
              Market Trend
            </span>
            {getTrendIcon()}
          </div>
          <p className={`text-2xl font-bold ${getTrendColor()} capitalize`}>
            {prediction.trend}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Confidence: {prediction.confidence.toFixed(1)}%
          </p>
        </div>

        {/* Price Prediction */}
        <div className="border rounded-lg p-4">
          <span className="text-sm font-medium text-gray-600">
            Predicted Price
          </span>
          <p className="text-2xl font-bold text-blue-600 mt-2">
            ${prediction.predictedPrice.toFixed(2)}
          </p>
          <p
            className={`text-sm mt-2 ${
              priceChange >= 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            {priceChange >= 0 ? "+" : ""}${priceChange.toFixed(2)}(
            {priceChangePercent >= 0 ? "+" : ""}
            {priceChangePercent.toFixed(2)}%)
          </p>
        </div>
      </div>

      {/* Technical Indicators */}
      <div className="mt-6">
        <h4 className="text-lg font-semibold mb-3">Technical Indicators</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">SMA (20)</p>
            <p className="text-lg font-semibold">
              {prediction.currency === "INR" ? "₹" : "$"}
              {prediction.signals.sma.toFixed(2)}
            </p>
          </div>
          <div className="bg-gray-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">EMA (12)</p>
            <p className="text-lg font-semibold">
              {prediction.currency === "INR" ? "₹" : "$"}
              {prediction.signals.ema.toFixed(2)}
            </p>
          </div>
          <div className="bg-gray-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">EMA (12)</p>
            <p className="text-lg font-semibold">
              ${prediction.signals.ema.toFixed(2)}
            </p>
          </div>
          <div className="bg-gray-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">RSI</p>
            <p
              className={`text-lg font-semibold ${
                prediction.signals.rsi > 70
                  ? "text-red-600"
                  : prediction.signals.rsi < 30
                  ? "text-green-600"
                  : "text-gray-900"
              }`}
            >
              {prediction.signals.rsi.toFixed(1)}
            </p>
          </div>
          <div className="bg-gray-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">MACD</p>
            <p
              className={`text-lg font-semibold ${
                prediction.signals.macd > 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {prediction.signals.macd.toFixed(4)}
            </p>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded p-3">
        <p className="text-xs text-yellow-800">
          <strong>Disclaimer:</strong> This analysis is for educational purposes
          only. Not financial advice. Always do your own research before
          investing.
        </p>
      </div>
    </div>
  );
}
