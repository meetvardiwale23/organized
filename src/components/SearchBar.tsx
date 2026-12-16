'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface SearchResult {
  title: string;
  lyrics: string;
  sourceUrl: string;
  sourceName: string;
}

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const router = useRouter();

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setShowResults(true);

    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();
      setResults(data.results || []);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectSong(result: SearchResult) {
    // Store in localStorage for quick access
    const saved = JSON.parse(localStorage.getItem('quick-songs') || '[]');
    saved.unshift({
      title: result.title,
      lyrics: result.lyrics,
      sourceUrl: result.sourceUrl,
      sourceName: result.sourceName
    });
    localStorage.setItem('quick-songs', JSON.stringify(saved.slice(0, 10)));

    // Navigate to add-song with prefill
    const prefill = encodeURIComponent(JSON.stringify({
      title: result.title,
      lyrics: result.lyrics,
      sourceUrl: result.sourceUrl,
      sourceName: result.sourceName
    }));
    router.push(`/add-song?prefill=${prefill}`);
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSearch} className="relative group">
        {/* Search icon */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-500 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.355-4.355m0 0A7.5 7.5 0 1116.65 16.65z" />
          </svg>
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for songs... (e.g., 'Vitthalachi Varta')"
          className="w-full pl-12 pr-4 py-4 text-lg rounded-2xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm hover:shadow-md transition-all duration-200"
          onFocus={() => query && setShowResults(true)}
        />

        {/* Search button / loading */}
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? '🔍' : 'Search'}
        </button>
      </form>

      {/* Search Results */}
      {showResults && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 md:left-0 md:right-auto md:w-96 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl max-h-96 overflow-y-auto z-50 mt-2">
          <div className="p-4 border-b border-slate-200 dark:border-slate-700">
            <h3 className="font-medium text-slate-900 dark:text-slate-100">Search Results</h3>
          </div>
          {results.map((result, idx) => (
            <div
              key={idx}
              className="p-4 border-b border-slate-200 dark:border-slate-700 last:border-b-0 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors"
              onClick={() => handleSelectSong(result)}
            >
              <h4 className="font-medium text-slate-900 dark:text-slate-100">{result.title}</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">{result.sourceName}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 line-clamp-2">
                {result.lyrics?.substring(0, 120)}...
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}