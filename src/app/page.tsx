import { connection } from 'next/server';
import { prisma } from '@/lib/prisma';
import { HomeClient } from '@/components/HomeClient';

export const dynamic = 'force-dynamic';

interface Category {
  id: string;
  name: string;
  type: string;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
  children?: CategoryWithSongs[];
  songCount?: number;
}

interface CategoryWithSongs extends Category {
  children?: CategoryWithSongs[];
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

async function getCategories() {
  const [genres, deities, languages] = await Promise.all([
    prisma.category.findMany({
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
    }),
    prisma.category.findMany({
      where: { type: 'DEITY' },
      orderBy: { name: 'asc' },
    }),
    prisma.category.findMany({
      where: { type: 'LANGUAGE' },
      orderBy: { name: 'asc' },
    }),
  ]);

  return { genres, deities, languages };
}

async function getSongs() {
  const songsWithRelations = await prisma.song.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      genre: true,
      deity: true,
      language: true,
    },
  });

  // Transform to match expected Song interface
  return songsWithRelations.map(s => ({
    id: s.id,
    title: s.title,
    dv: undefined, // Will be populated from lyrics or separate field
    lyrics: s.lyrics || '',
    genre: s.genre.name,
    subject: s.deity?.name || null,
    language: s.language.name,
    createdAt: s.createdAt,
  })) as Song[];
}

// Helper function to add song counts to categories (synchronous)
function addSongCounts(categories: CategoryWithSongs[], songCounts: Map<string, number>): CategoryWithSongs[] {
  return categories.map(cat => ({
    ...cat,
    songCount: songCounts.get(cat.id) || 0,
    children: cat.children ? addSongCounts(cat.children, songCounts) : undefined,
  }));
}

export default async function HomePage() {
  await connection();
  const { genres, deities, languages } = await getCategories();
  const songs = await getSongs();

  // Calculate song counts per category
  const songCounts = new Map<string, number>();
  for (const song of songs) {
    if (song.genre) {
      // Count songs per genre
      const currentCount = songCounts.get(song.genre) || 0;
      songCounts.set(song.genre, currentCount + 1);
    }
  }

  const categoriesWithCounts = addSongCounts(genres as CategoryWithSongs[], songCounts);

  return <HomeClient genres={categoriesWithCounts} songs={songs} deities={deities} languages={languages} />;
}
