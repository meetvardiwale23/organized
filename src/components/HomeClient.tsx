'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { SongDialog, type Song, type SimpleCategory } from '@/components/SongDialog';
import { Toaster } from '@/components/Toaster';
import { AddSongClient } from './AddSongClient';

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

interface HomeClientProps {
  genres: CategoryWithSongs[];
  songs: Song[];
  deities: SimpleCategory[];
  languages: SimpleCategory[];
}

type CategoryType = 'GENRE' | 'DEITY' | 'LANGUAGE';

function notifyToast(msg: string) {
  if (typeof window !== 'undefined' && (window as unknown as { showToast?: (m: string) => void }).showToast) {
    (window as unknown as { showToast: (m: string) => void }).showToast(msg);
  }
}

export function HomeClient({
  genres,
  songs,
  deities: deitiesProp,
  languages: languagesProp,
}: HomeClientProps) {
  const router = useRouter();

  const [prevGenres, setPrevGenres] = useState(genres);
  const [prevDeities, setPrevDeities] = useState(deitiesProp);
  const [prevLanguages, setPrevLanguages] = useState(languagesProp);
  const [prevSongs, setPrevSongs] = useState(songs);

  const [genresState, setGenresState] = useState<CategoryWithSongs[]>(genres);
  const [deitiesState, setDeitiesState] = useState<SimpleCategory[]>(deitiesProp);
  const [languagesState, setLanguagesState] = useState<SimpleCategory[]>(languagesProp);
  const [songsState, setSongsState] = useState<Song[]>(songs);

  if (genres !== prevGenres) {
    setPrevGenres(genres);
    setGenresState(genres);
  }
  if (deitiesProp !== prevDeities) {
    setPrevDeities(deitiesProp);
    setDeitiesState(deitiesProp);
  }
  if (languagesProp !== prevLanguages) {
    setPrevLanguages(languagesProp);
    setLanguagesState(languagesProp);
  }
  if (songs !== prevSongs) {
    setPrevSongs(songs);
    setSongsState(songs);
  }

  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [activeDeity, setActiveDeity] = useState<string | null>(null);
  const [activeLanguage, setActiveLanguage] = useState<string | null>(null);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const hitsRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Shelf management state (edit/delete categories)
  const [managingShelf, setManagingShelf] = useState<CategoryType | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [busyCategoryId, setBusyCategoryId] = useState<string | null>(null);
  const [addingShelf, setAddingShelf] = useState<CategoryType | null>(null);

  const handleSongAdded = useCallback((newSong: Song) => {
    setSongsState(prev => [newSong, ...prev]);
    router.refresh();
  }, [router]);

  const handleSongUpdated = useCallback((updatedSong: Song) => {
    setSongsState(prev => prev.map(s => (s.id === updatedSong.id ? updatedSong : s)));
    setSelectedSong(updatedSong);
    router.refresh();
  }, [router]);

  const handleSongDeleted = useCallback((songId: string) => {
    setSongsState(prev => prev.filter(s => s.id !== songId));
    setSelectedSong(null);
    router.refresh();
  }, [router]);

  const handleCategoryAdded = useCallback((cat: Category) => {
    const sortByName = <T extends { name: string }>(arr: T[]) =>
      [...arr, cat as unknown as T].sort((a, b) => a.name.localeCompare(b.name));

    if (cat.type === 'GENRE') {
      setGenresState(prev => (prev.some(g => g.id === cat.id) ? prev : sortByName(prev)));
    } else if (cat.type === 'DEITY') {
      setDeitiesState(prev => (prev.some(d => d.id === cat.id) ? prev : sortByName(prev)));
    } else if (cat.type === 'LANGUAGE') {
      setLanguagesState(prev => (prev.some(l => l.id === cat.id) ? prev : sortByName(prev)));
    }
  }, []);

  const handleAddCategory = async (type: CategoryType, rawValue: string, inputEl: HTMLInputElement) => {
    const value = rawValue.trim();
    if (!value || addingShelf === type) return;

    setAddingShelf(type);
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: value, type }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to add category');
      }

      handleCategoryAdded(data);
      inputEl.value = '';
      notifyToast(`Added "${data.name}"!`);
      router.refresh();
    } catch (error: unknown) {
      notifyToast(error instanceof Error ? error.message : 'Failed to add category');
    } finally {
      setAddingShelf(null);
    }
  };

  const handleRenameCategory = async (cat: SimpleCategory, type: CategoryType) => {
    const trimmed = editingCategoryName.trim();
    if (!trimmed) {
      notifyToast('Name cannot be empty.');
      return;
    }
    if (trimmed === cat.name) {
      setEditingCategoryId(null);
      return;
    }

    setBusyCategoryId(cat.id);
    try {
      const response = await fetch(`/api/categories/${cat.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to rename');
      }

      const oldName = cat.name;
      const newName = data.name as string;

      if (type === 'GENRE') {
        setGenresState(prev =>
          prev.map(g => (g.id === cat.id ? { ...g, name: newName } : g)).sort((a, b) => a.name.localeCompare(b.name))
        );
        setSongsState(prev => prev.map(s => (s.genre === oldName ? { ...s, genre: newName } : s)));
        if (activeGenre === oldName) setActiveGenre(newName);
      } else if (type === 'DEITY') {
        setDeitiesState(prev =>
          prev.map(d => (d.id === cat.id ? { ...d, name: newName } : d)).sort((a, b) => a.name.localeCompare(b.name))
        );
        setSongsState(prev => prev.map(s => (s.subject === oldName ? { ...s, subject: newName } : s)));
        if (activeDeity === oldName) setActiveDeity(newName);
      } else if (type === 'LANGUAGE') {
        setLanguagesState(prev =>
          prev.map(l => (l.id === cat.id ? { ...l, name: newName } : l)).sort((a, b) => a.name.localeCompare(b.name))
        );
        setSongsState(prev => prev.map(s => (s.language === oldName ? { ...s, language: newName } : s)));
        if (activeLanguage === oldName) setActiveLanguage(newName);
      }

      setEditingCategoryId(null);
      notifyToast(`Renamed to "${newName}"!`);
      router.refresh();
    } catch (error: unknown) {
      notifyToast(error instanceof Error ? error.message : 'Failed to rename');
    } finally {
      setBusyCategoryId(null);
    }
  };

  const handleDeleteCategory = async (cat: SimpleCategory, type: CategoryType) => {
    setBusyCategoryId(cat.id);
    try {
      const response = await fetch(`/api/categories/${cat.id}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete');
      }

      if (type === 'GENRE') {
        setGenresState(prev => prev.filter(g => g.id !== cat.id));
        if (activeGenre === cat.name) setActiveGenre(null);
      } else if (type === 'DEITY') {
        setDeitiesState(prev => prev.filter(d => d.id !== cat.id));
        if (activeDeity === cat.name) setActiveDeity(null);
      } else if (type === 'LANGUAGE') {
        setLanguagesState(prev => prev.filter(l => l.id !== cat.id));
        if (activeLanguage === cat.name) setActiveLanguage(null);
      }

      if (editingCategoryId === cat.id) setEditingCategoryId(null);
      notifyToast(`Removed "${cat.name}"!`);
      router.refresh();
    } catch (error: unknown) {
      notifyToast(error instanceof Error ? error.message : 'Failed to delete');
    } finally {
      setBusyCategoryId(null);
    }
  };

  // Filtered songs based on selections and search
  const filteredSongs = useMemo(() => {
    return songsState.filter(song => {
      const matchesFilter =
        (!activeGenre || song.genre === activeGenre) &&
        (!activeDeity || song.subject === activeDeity) &&
        (!activeLanguage || song.language === activeLanguage);
      const matchesSearch =
        !searchTerm ||
        [song.title, song.dv, song.subject, song.genre, song.language].some(field =>
          field?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      return matchesFilter && matchesSearch;
    });
  }, [songsState, activeGenre, activeDeity, activeLanguage, searchTerm]);

  // Derive search hits from filteredSongs
  const searchHits = useMemo(() => {
    if (!searchTerm.trim() || !searchDropdownOpen) return [];
    return filteredSongs.slice(0, 5).map((song, i) => ({ song, index: i }));
  }, [searchTerm, searchDropdownOpen, filteredSongs]);

  // Close search hits when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        hitsRef.current &&
        !hitsRef.current.contains(e.target as Node) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(e.target as Node)
      ) {
        setSearchDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleSongClick = (song: Song) => {
    setSelectedSong(song);
    setDialogOpen(true);
  };

  const handleClearShelves = () => {
    setActiveGenre(null);
    setActiveDeity(null);
    setActiveLanguage(null);
    setSearchTerm('');
    setSearchDropdownOpen(false);
  };

  const handleSearchHitClick = (songId: string) => {
    const song = songsState.find(s => s.id === songId);
    if (song) {
      setSelectedSong(song);
      setDialogOpen(true);
      setSearchDropdownOpen(false);
      setSearchTerm('');
    }
  };

  const renderShelf = (
    title: string,
    type: CategoryType,
    dataAttr: string,
    items: SimpleCategory[],
    activeValue: string | null,
    setActiveValue: (val: string | null) => void
  ) => {
    const isManaging = managingShelf === type;

    return (
      <div className="shelf">
        <h3>
          <span>{title}</span>
          <button
            className="ren"
            type="button"
            title={isManaging ? `Done managing ${title}` : `Edit or remove ${title} items`}
            onClick={() => {
              setManagingShelf(isManaging ? null : type);
              setEditingCategoryId(null);
            }}
          >
            {isManaging ? 'Done' : 'Manage'}
          </button>
        </h3>
        <div className="chips">
          <button
            className="chip"
            type="button"
            data-k={dataAttr}
            data-n=""
            aria-pressed={activeValue === null}
            onClick={() => setActiveValue(null)}
          >
            All
          </button>
          {items.map(item => {
            const isEditingThis = editingCategoryId === item.id;
            const isBusy = busyCategoryId === item.id;

            if (isManaging && isEditingThis) {
              return (
                <form
                  key={item.id}
                  className="chip-edit-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleRenameCategory(item, type);
                  }}
                >
                  <input
                    autoFocus
                    maxLength={40}
                    value={editingCategoryName}
                    disabled={isBusy}
                    onChange={(e) => setEditingCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setEditingCategoryId(null);
                    }}
                  />
                  <button type="submit" disabled={isBusy} title="Save">
                    ✓
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    title="Cancel"
                    onClick={() => setEditingCategoryId(null)}
                  >
                    ✕
                  </button>
                </form>
              );
            }

            return (
              <span key={item.id} className="chip-wrap">
                <button
                  className="chip"
                  type="button"
                  data-k={dataAttr}
                  data-n={item.name}
                  aria-pressed={activeValue === item.name}
                  onClick={() => setActiveValue(item.name)}
                >
                  {item.name}
                </button>
                {isManaging && (
                  <span className="chip-actions">
                    <button
                      type="button"
                      className="chip-act"
                      title={`Rename ${item.name}`}
                      disabled={isBusy}
                      onClick={() => {
                        setEditingCategoryId(item.id);
                        setEditingCategoryName(item.name);
                      }}
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      className="chip-act del"
                      title={`Remove ${item.name}`}
                      disabled={isBusy}
                      onClick={() => handleDeleteCategory(item, type)}
                    >
                      ×
                    </button>
                  </span>
                )}
              </span>
            );
          })}
          <form
            className="adder"
            data-k={dataAttr}
            onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              const input = e.currentTarget.querySelector('input') as HTMLInputElement;
              handleAddCategory(type, input.value, input);
            }}
          >
            <input
              placeholder={addingShelf === type ? 'Adding…' : '+ Add new'}
              aria-label={`Add to ${title}`}
              maxLength={40}
              disabled={addingShelf === type}
            />
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="home-container">
      {/* Header */}
      <header>
        <div className="wrap">
          <a className="mark" href="#top">
            गीत-संग्रह
            <small>Lyrics Organizer</small>
          </a>
          <nav aria-label="Main">
            <a href="#browse">Browse</a>
            <a href="#add">Add a song</a>
            <a href="#path">What&apos;s next</a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main id="top">
        <div className="wrap">
          <div className="hero">
            <div>
              <h1>
                A songbook
                <br />
                that <em>remembers</em>
                <br />
                every verse.
              </h1>
              <p className="deva">अभंग, भजन, भावगीत &mdash; सगळं एका ठिकाणी</p>
              <p className="lede">
                Keep any kind of song in order: by genre, by subject, by language. Start with devotional music, then add whatever your collection needs.
              </p>
              <div className="finder">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="M15.5 15.5 21 21" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="search"
                  placeholder="Search a title, subject or language…"
                  aria-label="Search songs"
                  autoComplete="off"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setSearchDropdownOpen(true);
                  }}
                />
                <div
                  ref={hitsRef}
                  id="hits"
                  hidden={searchHits.length === 0}
                  onClick={(e: React.MouseEvent<HTMLDivElement>) => {
                    const target = e.target as Element;
                    const btn = target.closest('button[data-id]') as HTMLButtonElement | null;
                    if (btn?.dataset?.id) {
                      handleSearchHitClick(btn.dataset.id);
                    }
                  }}
                >
                  {searchHits.map(({ song }) => (
                    <button key={song.id} data-id={song.id}>
                      {song.title}
                      <span>{song.genre}, {song.language}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="stack" aria-hidden="true">
              <div className="card c1">
                <span className="deva">अ</span>
                <h3 data-l="genre">Genre</h3>
                <p>Abhang, Bhajan, Ghazal, Lavani…</p>
              </div>
              <div className="card c2">
                <span className="deva">वि</span>
                <h3 data-l="subject">Subject</h3>
                <p>A deity, a character, an artist, a theme…</p>
              </div>
              <div className="card c3">
                <span className="deva">म</span>
                <h3 data-l="language">Language</h3>
                <p>Marathi, Hindi, or any you add…</p>
              </div>
            </div>
          </div>
          <svg
            className="rule"
            viewBox="0 0 1000 24"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M2 14 C 90 4, 160 22, 260 12 S 430 6, 520 14 S 700 22, 780 11 S 930 6, 998 13" fill="none" stroke="#ffd23f" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>

        {/* Browse Section */}
        <section id="browse">
          <div className="wrap">
            <h2>
              Browse the shelves
              <span className="deva">शोधा</span>
            </h2>
            <p className="intro">
              Choose any combination. Each shelf narrows the songs below. Type in the dashed box at the end of a shelf to add your own, and use Manage to rename or remove items.
            </p>

            {/* Shelves */}
            <div className="shelves" id="shelves">
              {renderShelf('Genre', 'GENRE', 'genre', genresState, activeGenre, setActiveGenre)}
              {renderShelf('Subject', 'DEITY', 'subject', deitiesState, activeDeity, setActiveDeity)}
              {renderShelf('Language', 'LANGUAGE', 'language', languagesState, activeLanguage, setActiveLanguage)}
            </div>

            <p className="status" id="status" aria-live="polite">
              {activeGenre || activeDeity || activeLanguage
                ? `${filteredSongs.length} of ${songsState.length} songs.`
                : `${songsState.length} songs in the book.`}
              {(activeGenre || activeDeity || activeLanguage) && (
                <>
                  {' '}
                  <button id="clr" onClick={handleClearShelves}>Clear shelves</button>
                </>
              )}
            </p>

            {/* Song Grid */}
            <div className="grid" id="grid">
              {filteredSongs.length > 0 ? (
                filteredSongs.map((song) => (
                  <button
                    key={song.id}
                    className="song"
                    data-id={song.id}
                    onClick={() => handleSongClick(song)}
                  >
                    <b>{song.title}</b>
                    {song.dv && <span className="dv">{song.dv}</span>}
                    <span className="tags">
                      <span className="tag d">{song.genre}</span>
                      {song.subject && <span className="tag">{song.subject}</span>}
                      <span className="tag">{song.language}</span>
                    </span>
                  </button>
                ))
              ) : (
                <div className="empty">
                  No song sits on this combination of shelves yet.
                  <br />
                  Add one below, or clear a shelf.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Add Song Section */}
        <AddSongClient
          genres={genresState}
          deities={deitiesState}
          languages={languagesState}
          onSongAdded={handleSongAdded}
          onCategoryAdded={handleCategoryAdded}
        />

        {/* Roadmap Section */}
        <section id="path">
          <div className="wrap">
            <h2>
              The road so far
              <span className="deva">वाटचाल</span>
            </h2>
            <ol className="path">
              <li className="done">
                <b>Foundation</b>
                <span>Songs, categories, search, lyrics scraper, image upload, installable app.</span>
              </li>
              <li className="now">
                <b>Polish</b>
                <span>Light and dark theme, deeper filters, kinder loading and error states.</span>
              </li>
              <li>
                <b>Your own shelf</b>
                <span>Accounts, favourites, personal collections.</span>
              </li>
              <li>
                <b>Together</b>
                <span>Share songs, add comments, credit contributors.</span>
              </li>
              <li>
                <b>Anywhere</b>
                <span>Full offline use, sync, a native app.</span>
              </li>
            </ol>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer>
        <div className="wrap">
          <div className="deva">॥ जय हरी विठ्ठल ॥</div>
          <p>Made to keep our devotional music alive, and easy to find.</p>
        </div>
      </footer>

      {/* Dialog */}
      {selectedSong && dialogOpen && (
        <SongDialog
          key={`${selectedSong.id}-${dialogOpen}`}
          song={selectedSong}
          isOpen={dialogOpen}
          onClose={() => setDialogOpen(false)}
          genres={genresState}
          deities={deitiesState}
          languages={languagesState}
          onSongUpdated={handleSongUpdated}
          onSongDeleted={handleSongDeleted}
        />
      )}

      {/* Toast Notifications */}
      <Toaster />
    </div>
  );
}
