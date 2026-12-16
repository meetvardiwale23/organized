import * as cheerio from 'cheerio';
import axios from 'axios';

// Common Indian lyrics websites configurations
export const LYRICS_SOURCES = [
  {
    name: 'SaReGaMa',
    baseUrl: 'https://www.saregama.com',
    searchUrl: 'https://www.saregama.com/search?q=',
    selectors: {
      lyrics: '.lyrics-content, .song-lyrics, .lyrics-body',
      title: 'h1, .song-title, .track-title',
    },
  },
  {
    name: 'LyricsMint',
    baseUrl: 'https://lyricsmint.com',
    searchUrl: 'https://lyricsmint.com/search/',
    selectors: {
      lyrics: '.lyrics, .song-lyrics, .entry-content',
      title: 'h1.entry-title, .song-title',
    },
  },
  {
    name: 'GeetKosh',
    baseUrl: 'https://geetkosh.com',
    searchUrl: 'https://geetkosh.com/search/',
    selectors: {
      lyrics: '.lyrics-text, .song-lyrics',
      title: 'h1.song-title, .title',
    },
  },
  {
    name: 'HindiLyrics',
    baseUrl: 'https://www.hindilyrics.net',
    searchUrl: 'https://www.hindilyrics.net/search/',
    selectors: {
      lyrics: '.lyrics-content, .song-lyrics',
      title: 'h1.song-title',
    },
  },
  {
    name: 'MarathiLyrics',
    baseUrl: 'https://marathilyrics.in',
    searchUrl: 'https://marathilyrics.in/search/',
    selectors: {
      lyrics: '.lyrics-content, .song-lyrics',
      title: 'h1.song-title',
    },
  },
];

export interface ScrapedLyrics {
  title: string;
  lyrics: string;
  sourceUrl: string;
  sourceName: string;
}

export async function searchLyrics(query: string): Promise<ScrapedLyrics[]> {
  const results: ScrapedLyrics[] = [];

  for (const source of LYRICS_SOURCES) {
    try {
      const searchResults = await searchSource(source, query);
      results.push(...searchResults);
      if (results.length >= 5) break; // Limit to 5 results
    } catch (error) {
      console.error(`Error searching ${source.name}:`, error);
    }
  }

  return results.slice(0, 5);
}

async function searchSource(source: typeof LYRICS_SOURCES[0], query: string): Promise<ScrapedLyrics[]> {
  const encodedQuery = encodeURIComponent(query);
  const searchUrl = `${source.searchUrl}${encodedQuery}`;

  try {
    const { data } = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      },
      timeout: 10000,
    });

    const $ = cheerio.load(data);
    const results: ScrapedLyrics[] = [];

    // Find links to song pages - this is site-specific
    const links = $('a[href*="lyric"], a[href*="song"], a[href*="track"]')
      .map((_, el) => $(el).attr('href'))
      .get()
      .filter(Boolean)
      .slice(0, 3); // Limit per source

    for (const link of links) {
      try {
        const fullUrl = link!.startsWith('http') ? link! : `${source.baseUrl}${link!}`;
        const lyrics = await extractLyrics(fullUrl, source);
        if (lyrics) {
          results.push({ ...lyrics, sourceName: source.name, sourceUrl: fullUrl });
        }
      } catch (e) {
        // Continue to next link
      }
    }

    return results;
  } catch (error) {
    console.error(`Search failed for ${source.name}:`, error);
    return [];
  }
}

export async function extractLyrics(url: string, source?: typeof LYRICS_SOURCES[0]): Promise<Omit<ScrapedLyrics, 'sourceUrl' | 'sourceName'> | null> {
  try {
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      },
      timeout: 10000,
    });

    const $ = cheerio.load(data);

    // Try source-specific selectors first
    let selectors = source?.selectors || LYRICS_SOURCES[0].selectors;

    // Fallback: try common selectors
    const commonSelectors = [
      '.lyrics-content', '.song-lyrics', '.lyrics-body',
      '.lyrics', '.entry-content', '.post-content',
      '[class*="lyric"]', '[class*="Lyric"]',
      'div.lyrics', 'pre.lyrics'
    ];

    let lyricsText = '';
    let titleText = '';

    // Try to find lyrics
    for (const sel of [selectors.lyrics, ...commonSelectors]) {
      const element = $(sel).first();
      if (element.length && element.text().trim().length > 50) {
        lyricsText = element.text().trim();
        break;
      }
    }

    // Try to find title
    for (const sel of [selectors.title, 'h1', '.song-title', '.track-title', 'title']) {
      const element = $(sel).first();
      if (element.length && element.text().trim().length > 0) {
        titleText = element.text().trim();
        break;
      }
    }

    // Clean up lyrics
    lyricsText = cleanLyrics(lyricsText);

    if (lyricsText.length > 50) {
      return {
        title: titleText || 'Unknown Title',
        lyrics: lyricsText,
      };
    }

    return null;
  } catch (error) {
    console.error(`Extraction failed for ${url}:`, error);
    return null;
  }
}

function cleanLyrics(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

// Search using DuckDuckGo HTML (as fallback for generic search)
export async function searchDuckDuckGo(query: string): Promise<string[]> {
  try {
    const { data } = await axios.get(`https://html.duckduckgo.com/html/`, {
      params: { q: `${query} lyrics` },
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      },
    });

    const $ = cheerio.load(data);
    const links = $('.result__url, .result__snippet a, a.result__snippet')
      .map((_, el) => $(el).attr('href'))
      .get()
      .filter(Boolean);

    return links.slice(0, 5);
  } catch (error) {
    console.error('DuckDuckGo search failed:', error);
    return [];
  }
}