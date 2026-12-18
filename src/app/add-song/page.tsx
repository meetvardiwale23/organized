import { connection } from 'next/server';
import { prisma } from '@/lib/prisma';
import { AddSongClient } from '@/components/AddSongClient';

export const dynamic = 'force-dynamic';

interface Category {
  id: string;
  name: string;
  type: string;
}

async function getCategories() {
  const [genres, deities, languages] = await Promise.all([
    prisma.category.findMany({ where: { type: 'GENRE' }, orderBy: { name: 'asc' } }),
    prisma.category.findMany({ where: { type: 'DEITY' }, orderBy: { name: 'asc' } }),
    prisma.category.findMany({ where: { type: 'LANGUAGE' }, orderBy: { name: 'asc' } }),
  ]);
  return { genres, deities, languages };
}

export default async function AddSongPage() {
  await connection();
  const { genres, deities, languages } = await getCategories();

  return <AddSongClient genres={genres} deities={deities} languages={languages} />;
}
