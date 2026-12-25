'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { Song } from './SongDialog';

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
  onSongAdded?: (song: Song) => void;
  onCategoryAdded?: (category: Category) => void;
}

function notifyToast(msg: string) {
  if (typeof window !== 'undefined' && (window as unknown as { showToast?: (m: string) => void }).showToast) {
    (window as unknown as { showToast: (m: string) => void }).showToast(msg);
  }
}

export function AddSongClient({
  genres,
  deities,
  languages,
  onSongAdded,
  onCategoryAdded,
}: AddSongClientProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [title, setTitle] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [genreId, setGenreId] = useState('');
  const [deityId, setDeityId] = useState('');
  const [languageId, setLanguageId] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');

  // Inline "+ New…" category creation states
  const [addingType, setAddingType] = useState<'GENRE' | 'DEITY' | 'LANGUAGE' | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);

  async function createInlineCategory(type: 'GENRE' | 'DEITY' | 'LANGUAGE') {
    const trimmed = newCategoryName.trim();
    if (!trimmed || creatingCategory) return;

    setCreatingCategory(true);
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed, type }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to add category');
      }

      onCategoryAdded?.(data);
      if (type === 'GENRE') setGenreId(data.id);
      if (type === 'DEITY') setDeityId(data.id);
      if (type === 'LANGUAGE') setLanguageId(data.id);

      setAddingType(null);
      setNewCategoryName('');
      notifyToast(`Added "${data.name}"!`);
      router.refresh();
    } catch (error: unknown) {
      notifyToast(error instanceof Error ? error.message : 'Failed to add category');
    } finally {
      setCreatingCategory(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!genreId || genreId === '__NEW__' || !languageId || languageId === '__NEW__') {
      notifyToast('Please select a genre and language.');
      return;
    }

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
          deityId: deityId && deityId !== '__NEW__' ? deityId : null,
          languageId,
        }),
      });

      if (response.ok) {
        const created = await response.json();
        const newSong: Song = {
          id: created.id,
          title: created.title,
          lyrics: created.lyrics || '',
          genre: created.genre?.name || '',
          subject: created.deity?.name || null,
          language: created.language?.name || '',
          createdAt: created.createdAt ? new Date(created.createdAt) : new Date(),
        };

        notifyToast('Song saved!');

        // Reset form
        setTitle('');
        setLyrics('');
        setGenreId('');
        setDeityId('');
        setLanguageId('');
        setSourceUrl('');
        setSourceName('');
        setNote('');

        onSongAdded?.(newSong);
        router.refresh();

        if (pathname !== '/') {
          router.push('/');
        }
      } else {
        const error = await response.json();
        throw new Error(error.error || error.details || 'Failed to add song');
      }
    } catch (error: unknown) {
      console.error(error);
      notifyToast('Error adding song: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  }

  async function searchAndExtract() {
    setNote('');

    if (!title.trim()) {
      setNote('Enter a title first.');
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
        setNote('No matching lyrics found.');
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
      setNote('Could not reach lyrics scraper.');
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
          <p>Not on the list? Choose <b>+ New…</b> in any menu to create a new shelf item right away.</p>
        </aside>
        <form id="f" onSubmit={handleSubmit}>
          <label className="full" htmlFor="t">
            Title
            <input
              id="t"
              required
              placeholder="e.g. Sundar te dhyan"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label htmlFor="sg">
            <span data-l="genre">Genre</span>
            <select
              id="sg"
              required
              value={addingType === 'GENRE' ? '__NEW__' : genreId}
              onChange={(e) => {
                if (e.target.value === '__NEW__') {
                  setAddingType('GENRE');
                  setNewCategoryName('');
                } else {
                  if (addingType === 'GENRE') setAddingType(null);
                  setGenreId(e.target.value);
                }
              }}
            >
              <option value="">Select genre...</option>
              {genres.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
              <option value="__NEW__">+ New…</option>
            </select>
            {addingType === 'GENRE' && (
              <div className="newin-row">
                <input
                  className="newin"
                  autoFocus
                  placeholder="New genre, Enter"
                  maxLength={40}
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      createInlineCategory('GENRE');
                    } else if (e.key === 'Escape') {
                      setAddingType(null);
                    }
                  }}
                />
                <button
                  type="button"
                  className="newin-btn"
                  disabled={creatingCategory}
                  onClick={() => createInlineCategory('GENRE')}
                >
                  Add
                </button>
              </div>
            )}
          </label>
          <label htmlFor="ss">
            <span data-l="subject">Subject</span>
            <select
              id="ss"
              value={addingType === 'DEITY' ? '__NEW__' : deityId}
              onChange={(e) => {
                if (e.target.value === '__NEW__') {
                  setAddingType('DEITY');
                  setNewCategoryName('');
                } else {
                  if (addingType === 'DEITY') setAddingType(null);
                  setDeityId(e.target.value);
                }
              }}
            >
              <option value="">None</option>
              {deities.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
              <option value="__NEW__">+ New…</option>
            </select>
            {addingType === 'DEITY' && (
              <div className="newin-row">
                <input
                  className="newin"
                  autoFocus
                  placeholder="New subject, Enter"
                  maxLength={40}
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      createInlineCategory('DEITY');
                    } else if (e.key === 'Escape') {
                      setAddingType(null);
                    }
                  }}
                />
                <button
                  type="button"
                  className="newin-btn"
                  disabled={creatingCategory}
                  onClick={() => createInlineCategory('DEITY')}
                >
                  Add
                </button>
              </div>
            )}
          </label>
          <label htmlFor="sl">
            <span data-l="language">Language</span>
            <select
              id="sl"
              required
              value={addingType === 'LANGUAGE' ? '__NEW__' : languageId}
              onChange={(e) => {
                if (e.target.value === '__NEW__') {
                  setAddingType('LANGUAGE');
                  setNewCategoryName('');
                } else {
                  if (addingType === 'LANGUAGE') setAddingType(null);
                  setLanguageId(e.target.value);
                }
              }}
            >
              <option value="">Select language...</option>
              {languages.map(l => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
              <option value="__NEW__">+ New…</option>
            </select>
            {addingType === 'LANGUAGE' && (
              <div className="newin-row">
                <input
                  className="newin"
                  autoFocus
                  placeholder="New language, Enter"
                  maxLength={40}
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      createInlineCategory('LANGUAGE');
                    } else if (e.key === 'Escape') {
                      setAddingType(null);
                    }
                  }}
                />
                <button
                  type="button"
                  className="newin-btn"
                  disabled={creatingCategory}
                  onClick={() => createInlineCategory('LANGUAGE')}
                >
                  Add
                </button>
              </div>
            )}
          </label>
          <label className="full" htmlFor="ly">
            Lyrics
            <textarea
              id="ly"
              required
              placeholder="Paste or type the lyrics here"
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
            ></textarea>
          </label>
          <div className="row full">
            <button className="btn" type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save song'}
            </button>
            <button className="btn alt" type="button" id="find" onClick={searchAndExtract}>
              Find lyrics
            </button>
            <span className="note" id="fnote">{note}</span>
          </div>
        </form>
      </div>
    </section>
  );
}
