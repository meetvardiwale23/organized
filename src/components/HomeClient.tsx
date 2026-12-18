'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { SongDialog } from '@/components/SongDialog';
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

interface SimpleCategory {
  id: string;
  name: string;
  type: string;
}

interface Song {
  id: string;
  title: string;
  dv?: string;
  lyrics: string;
  genre: string;
  subject?: string | null;
  language: string;
  createdAt: Date;
}

interface HomeClientProps {
  genres: CategoryWithSongs[];
  songs: Song[];
  deities: SimpleCategory[];
  languages: SimpleCategory[];
}

// Helper to recursively extract deities from genres
function extractDeities(categories: CategoryWithSongs[]): string[] {
  return Array.from(new Set(
    categories.flatMap(g => g.children?.map(d => d.name) || [])
  ));
}

// Helper to recursively extract languages from genres
function extractLanguages(categories: CategoryWithSongs[]): string[] {
  return Array.from(new Set(
    categories.flatMap(g =>
      g.children?.flatMap(d => d.children?.map(l => l.name) || []) || []
    )
  ));
}

export function HomeClient({ genres, songs, deities: deitiesProp, languages: languagesProp }: HomeClientProps) {
  const router = useRouter();
  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [activeDeity, setActiveDeity] = useState<string | null>(null);
  const [activeLanguage, setActiveLanguage] = useState<string | null>(null);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchHits, setSearchHits] = useState<{ song: Song; index: number }[]>([]);
  const hitsRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleSongUpdated = useCallback(() => {
    // Refresh the page to get fresh data from server
    router.refresh();
  }, [router]);

  // Use props for deities and languages (or extract from genres if not provided)
  const deities = deitiesProp.length > 0 ? deitiesProp.map(d => d.name) : extractDeities(genres);
  const languages = languagesProp.length > 0 ? languagesProp.map(l => l.name) : extractLanguages(genres);

  // Convert to Category type for shelf rendering (adding type field)
  const deityCategories: Category[] = deities.map(name => ({ id: `deity-${name}`, name, type: 'DEITY' }));
  const languageCategories: Category[] = languages.map(name => ({ id: `lang-${name}`, name, type: 'LANGUAGE' }));

  // Filtered songs based on selections and search
  const getFilteredSongs = useCallback(() => {
    return songs.filter(song => {
      const matchesFilter = (!activeGenre || song.genre === activeGenre) &&
                     (!activeDeity || song.subject === activeDeity) &&
                     (!activeLanguage || song.language === activeLanguage);
      const matchesSearch = !searchTerm ||
        [song.title, song.dv, song.subject, song.genre, song.language]
          .some(field => field?.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesFilter && matchesSearch;
    });
  }, [activeGenre, activeDeity, activeLanguage, searchTerm]);

  const filteredSongs = useMemo(() => getFilteredSongs(), [getFilteredSongs]);

  // Handle search input changes
  useEffect(() => {
    if (!searchTerm.trim()) {
      setSearchHits([]);
      return;
    }

    const filtered = filteredSongs.slice(0, 5);
    setSearchHits(filtered.map((song, i) => ({ song, index: i })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, filteredSongs]);

  // Close search hits when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (hitsRef.current && !hitsRef.current.contains(e.target as Node) &&
          searchInputRef.current && !searchInputRef.current.contains(e.target as Node)) {
        setSearchHits([]);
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
    setSearchHits([]);
  };

  const handleSearchHitClick = (songId: string) => {
    const song = songs.find(s => s.id === songId);
    if (song) {
      setSelectedSong(song);
      setDialogOpen(true);
      setSearchHits([]);
      setSearchTerm('');
    }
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
            <a href="#path">What's next</a>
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
              <p className="lede">Keep any kind of song in order: by genre, by subject, by language. Start with devotional music, then add whatever your collection needs.</p>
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
                  onChange={(e) => setSearchTerm(e.target.value)}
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
              Choose any combination. Each shelf narrows the songs below. Type in the dashed box at the end of a shelf to add your own, and use Rename to call a shelf something else.
            </p>

            {/* Shelves */}
            <div className="shelves" id="shelves">
              {/* Genre Shelf */}
              <div className="shelf">
                <h3>
                  <span>Genre</span>
                  <button className="ren" type="button" title="Rename this shelf">Rename</button>
                </h3>
                <div className="chips">
                  <button
                    className="chip"
                    type="button"
                    data-k="genre"
                    data-n=""
                    aria-pressed={activeGenre === null}
                    onClick={() => setActiveGenre(null)}
                  >
                    All
                  </button>
                  {genres.map(genre => (
                    <button
                      key={genre.id}
                      className="chip"
                      type="button"
                      data-k="genre"
                      data-n={genre.name}
                      aria-pressed={activeGenre === genre.name}
                      onClick={() => setActiveGenre(genre.name)}
                    >
                      {genre.name}
                    </button>
                  ))}
                  <form className="adder" data-k="genre" onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
                    e.preventDefault();
                    const input = e.currentTarget.querySelector('input') as HTMLInputElement;
                    const value = input.value.trim();
                    if (value) {
                      // Add new genre logic would go here
                      input.value = '';
                    }
                  }}>
                    <input placeholder="+ Add new" aria-label="Add to Genre" maxLength={40} />
                  </form>
                </div>
              </div>

              {/* Subject Shelf */}
              <div className="shelf">
                <h3>
                  <span>Subject</span>
                  <button className="ren" type="button" title="Rename this shelf">Rename</button>
                </h3>
                <div className="chips">
                  <button
                    className="chip"
                    type="button"
                    data-k="subject"
                    data-n=""
                    aria-pressed={activeDeity === null}
                    onClick={() => setActiveDeity(null)}
                  >
                    All
                  </button>
                  {deities.map(deity => (
                    <button
                      key={deity}
                      className="chip"
                      type="button"
                      data-k="subject"
                      data-n={deity}
                      aria-pressed={activeDeity === deity}
                      onClick={() => setActiveDeity(deity)}
                    >
                      {deity}
                    </button>
                  ))}
                  <form className="adder" data-k="subject" onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
                    e.preventDefault();
                    const input = e.currentTarget.querySelector('input') as HTMLInputElement;
                    const value = input.value.trim();
                    if (value) {
                      input.value = '';
                    }
                  }}>
                    <input placeholder="+ Add new" aria-label="Add to Subject" maxLength={40} />
                  </form>
                </div>
              </div>

              {/* Language Shelf */}
              <div className="shelf">
                <h3>
                  <span>Language</span>
                  <button className="ren" type="button" title="Rename this shelf">Rename</button>
                </h3>
                <div className="chips">
                  <button
                    className="chip"
                    type="button"
                    data-k="language"
                    data-n=""
                    aria-pressed={activeLanguage === null}
                    onClick={() => setActiveLanguage(null)}
                  >
                    All
                  </button>
                  {languages.map(language => (
                    <button
                      key={language}
                      className="chip"
                      type="button"
                      data-k="language"
                      data-n={language}
                      aria-pressed={activeLanguage === language}
                      onClick={() => setActiveLanguage(language)}
                    >
                      {language}
                    </button>
                  ))}
                  <form className="adder" data-k="language" onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
                    e.preventDefault();
                    const input = e.currentTarget.querySelector('input') as HTMLInputElement;
                    const value = input.value.trim();
                    if (value) {
                      input.value = '';
                    }
                  }}>
                    <input placeholder="+ Add new" aria-label="Add to Language" maxLength={40} />
                  </form>
                </div>
              </div>
            </div>

            <p className="status" id="status" aria-live="polite">
              {activeGenre || activeDeity || activeLanguage
                ? `${filteredSongs.length} of ${songs.length} songs.`
                : `${songs.length} songs in the book.`}
              {activeGenre || activeDeity || activeLanguage && (
                <>
                  {' '}
                  <button id="clr" onClick={handleClearShelves}>Clear shelves</button>
                </>
              )}
            </p>

            {/* Song Grid */}
            <div className="grid" id="grid">
              {filteredSongs.length > 0 ? (
                filteredSongs.map((song, index) => (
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
          genres={genres}
          deities={deitiesProp}
          languages={languagesProp}
          onSongAdded={handleSongUpdated}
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
          song={selectedSong}
          isOpen={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onSongUpdated={handleSongUpdated}
        />
      )}

      {/* Toast Notifications */}
      <Toaster />
    </div>
  );
}