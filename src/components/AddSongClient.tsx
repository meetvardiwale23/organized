'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Category {
  id: string;
  name: string;
  type: string;
  parentId?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
  children?: CategoryWithSongs[];
  songCount?: number;
}

interface CategoryWithSongs extends Category {
  children?: CategoryWithSongs[];
}

interface AddSongClientProps {
  genres: CategoryWithSongs[];
  deities: Category[];
  languages: Category[];
  onSongAdded?: () => void;
}

export function AddSongClient({ genres, deities, languages, onSongAdded }: AddSongClientProps) {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [genreId, setGenreId] = useState('');
  const [deityId, setDeityId] = useState('');
  const [languageId, setLanguageId] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/songs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          lyrics,
          sourceUrl,
          sourceName,
          genreId,
          deityId: deityId || null,
          languageId,
        }),
      });

      if (response.ok) {
        // Show toast notification
        const toastEl = document.createElement('div');
        toastEl.className = 'toast';
        toastEl.textContent = 'Song saved!';
        document.body.appendChild(toastEl);
        setTimeout(() => toastEl.remove(), 2200);

        // Reset form
        setTitle('');
        setLyrics('');
        setGenreId('');
        setDeityId('');
        setLanguageId('');
        setNote('');

        // Notify parent component to refresh songs
        if (onSongAdded) {
          onSongAdded();
        }

        // Navigate to home and refresh
        router.push('/?refresh=' + Date.now());
      } else {
        const error = await response.json();
        throw new Error(error.details || 'Failed to add song');
      }
    } catch (error: any) {
      console.error(error);
      alert('Error adding song: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function searchAndExtract() {
    setNote('');

    if (!title.trim()) {
      setNote("Enter a title first.");
      return;
    }

    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: title.trim() }),
      });

      const data = await response.json();
      const results: Array<{ title: string; lyrics: string; sourceUrl: string; sourceName: string }> = data.results || [];

      if (results.length === 0) {
        setNote("The scraper is not connected in this preview. Connect POST /api/scrape.");
        return;
      }

      if (results.length === 1) {
        setTitle(results[0].title);
        setLyrics(results[0].lyrics);
        setSourceUrl(results[0].sourceUrl);
        setSourceName(results[0].sourceName);
        setNote('Lyrics loaded from ' + results[0].sourceName);
        return;
      }

      // Show selection dialog
      const selections = results.map((r, i) => `${i + 1}. ${r.title} (${r.sourceName})`).join('\n');
      const choice = prompt(`Found ${results.length} results. Select one:\n${selections}`);

      const index = parseInt(choice || '0') - 1;
      if (index >= 0 && index < results.length) {
        setTitle(results[index].title);
        setLyrics(results[index].lyrics);
        setSourceUrl(results[index].sourceUrl);
        setSourceName(results[index].sourceName);
        setNote('Lyrics loaded from ' + results[index].sourceName);
      }
    } catch (error) {
      console.error(error);
      setNote("The scraper is not connected in this preview. Connect POST /api/scrape.");
    }
  }

  return (
    <section id="add">
      <div className="wrap desk">
        <aside>
          <h2>
            Add a song
            <span className="deva">नवे गीत</span>
          </h2>
          <p style={{ marginTop: '18px' }}>
            Type a title and press <b>Find lyrics</b> to search sources like SaReGaMa and LyricsMint. Check the text, pick its shelves, then save.
          </p>
          <p>Not on the list? Choose <b>+ New…</b> in any menu. Your songs and shelves are kept in this browser until you connect the API.</p>
        </aside>
        <form id="f" onSubmit={handleSubmit}>
          <label className="full" htmlFor="t">
            Title
            <input id="t" required placeholder="e.g. Sundar te dhyan" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label htmlFor="sg">
            <span data-l="genre">Genre</span>
            <select id="sg" required value={genreId} onChange={(e) => setGenreId(e.target.value)}>
              <option value="">Select genre...</option>
              {genres.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
            <input className="newin" hidden placeholder="Name it, press Enter" />
          </label>
          <label htmlFor="ss">
            <span data-l="subject">Subject</span>
            <select id="ss" value={deityId} onChange={(e) => setDeityId(e.target.value)}>
              <option value="">None</option>
              {deities.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            <input className="newin" hidden placeholder="Name it, press Enter" />
          </label>
          <label htmlFor="sl">
            <span data-l="language">Language</span>
            <select id="sl" required value={languageId} onChange={(e) => setLanguageId(e.target.value)}>
              <option value="">Select language...</option>
              {languages.map(l => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
            <input className="newin" hidden placeholder="Name it, press Enter" />
          </label>
          <label className="full" htmlFor="ly">
            Lyrics
            <textarea id="ly" required placeholder="Paste or type the lyrics here" value={lyrics} onChange={(e) => setLyrics(e.target.value)}></textarea>
          </label>
          <div className="row full">
            <button className="btn" type="submit">{loading ? 'Saving...' : 'Save song'}</button>
            <button className="btn alt" type="button" id="find" onClick={searchAndExtract}>Find lyrics</button>
            <span className="note" id="fnote">{note}</span>
          </div>
        </form>
      </div>
    </section>
  );
}