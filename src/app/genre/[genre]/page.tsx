import { prisma } from '@/lib/prisma';
import { RecentSongs } from '@/components/RecentSongs';
import { CategoryTree } from '@/components/CategoryTree';
import Link from 'next/link';

interface Category {
  id: string;
  name: string;
  type: string;
  parentId: string | null | undefined;
  createdAt: Date;
  updatedAt: Date;
  children?: CategoryWithSongs[];
  songCount?: number;
}

interface CategoryWithSongs extends Category {
  children?: CategoryWithSongs[];
}

interface Props {
  params: Promise<{ genre: string }>;
  searchParams: Promise<{ deity?: string; language?: string }>;
}

interface Song {
  id: string;
  title: string;
  dv: string;
  genre: string;
  subject: string;
  language: string;
  lyrics: string;
  createdAt: Date;
}

// Helper function to add song counts to categories (synchronous)
function addSongCounts(categories: CategoryWithSongs[], songCounts: Map<string, number>): CategoryWithSongs[] {
  return categories.map(cat => ({
    ...cat,
    songCount: songCounts.get(cat.id) || 0,
    children: cat.children ? addSongCounts(cat.children, songCounts) : undefined,
  }));
}

export default async function GenrePage({ params, searchParams }: Props) {
  const { genre } = await params;
  const { deity, language } = await searchParams;

  const songsWithRelations = await prisma.song.findMany({
    where: {
      genre: { name: genre },
      ...(deity && { deity: { name: deity } }),
      ...(language && { language: { name: language } }),
    },
    include: {
      genre: true,
      deity: true,
      language: true,
      images: { where: { isCover: true }, take: 1 },
    },
    orderBy: { createdAt: 'desc' },
  });

  // Transform to match expected Song interface
  const songs: Song[] = songsWithRelations.map(s => ({
    id: s.id,
    title: s.title,
    dv: '',
    lyrics: s.lyrics || '',
    genre: s.genre.name,
    subject: s.deity?.name || '',
    language: s.language.name,
    createdAt: s.createdAt,
  }));

  // Fetch all songs to calculate counts
  const allSongs = await prisma.song.findMany({
    include: { genre: true, deity: true, language: true },
  });

  // Calculate song counts per category
  const songCounts = new Map<string, number>();
  for (const song of allSongs) {
    if (song.genreId) {
      songCounts.set(song.genreId, (songCounts.get(song.genreId) || 0) + 1);
    }
    if (song.deityId) {
      songCounts.set(song.deityId, (songCounts.get(song.deityId) || 0) + 1);
    }
    if (song.languageId) {
      songCounts.set(song.languageId, (songCounts.get(song.languageId) || 0) + 1);
    }
  }

  // Fetch all categories with hierarchy for the category tree
  const allGenres = await prisma.category.findMany({
    where: { type: 'GENRE' },
    orderBy: { name: 'asc' },
    include: {
      children: {
        where: { type: 'DEITY' },
        orderBy: { name: 'asc' },
        include: {
          children: {
            where: { type: 'LANGUAGE' },
            orderBy: { name: 'asc' },
          },
        },
      },
    },
  }) as Category[];

  // Add song counts to categories
  const categoriesWithCounts = addSongCounts(allGenres, songCounts);

  return (
    <div className="home-container">
      {/* Header */}
      <header>
        <div className="wrap">
          <a className="mark" href="/">
            गीत-संग्रह
            <small>Lyrics Organizer</small>
          </a>
          <nav aria-label="Main">
            <a href="/">Home</a>
          </nav>
        </div>
      </header>

      <main>
        <div className="wrap">
          <h2>
            {genre} Songs
          </h2>

          {/* Active Filters */}
          <div className="status" id="status" aria-live="polite">
            {deity && (
              <span>🙏 Subject: {deity}</span>
            )}
            {language && (
              <span>📝 Language: {language}</span>
            )}
            {!deity && !language && (
              <span>Showing all songs in {genre}</span>
            )}
          </div>

          {/* Songs Grid */}
          {songs.length === 0 ? (
            <div className="empty">
              No song sits on this combination of shelves yet.
              <br />
              Add one below, or clear a shelf.
            </div>
          ) : (
            <div className="grid">
              {songs.map((song, index) => (
                <button
                  key={song.id}
                  className="song"
                  data-id={song.id}
                  style={index > 0 ? { transform: `rotate(${(index % 3) * 0.8 - 0.4}deg)` } : {}}
                  onClick={() => {/* Handle song click */}}
                >
                  <b>{song.title}</b>
                  {song.dv && <span className="dv">{song.dv}</span>}
                  <span className="tags">
                    <span className="tag d">{song.genre}</span>
                    {song.subject && <span className="tag">{song.subject}</span>}
                    <span className="tag">{song.language}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}