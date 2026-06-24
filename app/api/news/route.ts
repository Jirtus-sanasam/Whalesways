import { NextResponse } from 'next/server';

type FinnhubNews = any;

export async function GET() {
  // After .slice(0, 20), before .map():
  const data: FinnhubNews[] = [] as any; // preserve existing flow; replace with real data source as needed

  const withImages = await Promise.all(
    data
      .filter((item: FinnhubNews) => item.headline && item.summary && item.image)
      .sort((a: FinnhubNews, b: FinnhubNews) => b.datetime - a.datetime)
      .slice(0, 30) // fetch more to compensate for broken ones
      .map(async (item: FinnhubNews) => {
        try {
          const check = await fetch(item.image, { method: 'HEAD' });
          if (!check.ok) return null;
        } catch {
          return null;
        }
        return {
          title: item.headline,
          description: item.summary,
          image: item.image,
          url: item.url,
          source: item.source,
          publishedAt: new Date(item.datetime * 1000).toISOString(),
        };
      })
  );

  const articles = withImages.filter(Boolean).slice(0, 20);
  return NextResponse.json(articles);
}