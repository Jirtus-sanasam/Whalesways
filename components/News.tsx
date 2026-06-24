"use client";
import { useEffect, useState } from "react";

interface NewsArticle {
  title: string;
  description: string;
  image: string;
  url: string;
  source: string;
  publishedAt: string;
}

export default function MarketNews() {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [brokenImages, setBrokenImages] = useState<Set<number>>(new Set());

  useEffect(() => {
    const fetchNews = async () => {
      const res = await fetch("/api/news");
      const data = await res.json();
      setNews(data);
      setLoading(false);
    };
    fetchNews();
  }, []);

  const handleImageError = (index: number) => {
    setBrokenImages((prev) => new Set(prev).add(index));
  };

  if (loading) return <div>Loading Market News...</div>;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {news
        .filter((_, index) => !brokenImages.has(index))
        .map((article, index) => (
          <div key={index} className="border rounded-xl p-4">
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-48 object-cover rounded-lg"
              onError={() => handleImageError(index)}
            />
            <h3 className="font-bold mt-4">{article.title}</h3>
            <p className="text-gray-600 mt-2">{article.description}</p>
            <a
              href={article.url}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 mt-3 inline-block"
            >
              Read More
            </a>
          </div>
        ))}
    </div>
  );
}