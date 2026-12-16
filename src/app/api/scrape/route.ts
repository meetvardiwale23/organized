import { NextRequest, NextResponse } from 'next/server';
import { searchLyrics, extractLyrics } from '@/lib/scraper';

// POST /api/scrape - Search for lyrics
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, url } = body;

    if (url) {
      // Extract from specific URL
      const result = await extractLyrics(url);
      if (!result) {
        return NextResponse.json({ error: 'Could not extract lyrics from URL' }, { status: 400 });
      }
      return NextResponse.json({ ...result, sourceUrl: url });
    }

    if (query) {
      // Search for lyrics
      const results = await searchLyrics(query);
      return NextResponse.json({ results });
    }

    return NextResponse.json({ error: 'Query or URL required' }, { status: 400 });
  } catch (error) {
    console.error('Scraping error:', error);
    return NextResponse.json({ error: 'Scraping failed' }, { status: 500 });
  }
}