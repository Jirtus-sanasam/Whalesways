'use client';

import Navbar from '@/components/Navbar';
import { MessageCircle } from 'lucide-react';

export default function SentimentPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100">
      <Navbar />

      <main className="container mx-auto px-4 py-10">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <MessageCircle className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">
              Sentiment Analysis
            </h1>
          </div>

          <p className="text-gray-600">
            AI-powered sentiment analysis from news, social media, and market trends.
          </p>

          <div className="mt-6 bg-blue-50 p-6 rounded-lg text-blue-800">
            🚧 Feature under development
          </div>
        </div>
      </main>
    </div>
  );
}
