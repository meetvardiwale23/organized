import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function SongPage({ params }: Props) {
  const { id } = await params;

  const song = await prisma.song.findUnique({
    where: { id },
    include: {
      genre: true,
      deity: true,
      language: true,
      images: { orderBy: { isCover: 'desc' } },
    },
  });

  if (!song) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-4">
        <Link href="/" className="text-indigo-600 hover:text-indigo-800">
          ← Back to Home
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6 max-w-3xl mx-auto border border-slate-200 dark:border-slate-700">
        <div className="flex items-start gap-6">
          {/* Cover Image */}
          {song.images[0]?.filePath ? (
            <div className="relative w-32 h-32 rounded-xl overflow-hidden shadow-lg">
              <Image
                src={`/${song.images[0].filePath}`}
                alt={song.title}
                fill
                sizes="128px"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="w-32 h-32 flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-xl">
              <span className="text-4xl">🎵</span>
            </div>
          )}

          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{song.title}</h1>

            <div className="flex flex-wrap gap-2 mt-2">
              <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400">
                {song.genre.name}
              </span>
              {song.deity && (
                <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400">
                  🙏 {song.deity.name}
                </span>
              )}
              <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400">
                📝 {song.language.name}
              </span>
            </div>

            {song.sourceName && (
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Source: {song.sourceName}
              </p>
            )}
          </div>
        </div>

        {/* Lyrics */}
        {song.lyrics && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">Lyrics</h2>
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <pre className="whitespace-pre-line text-slate-800 dark:text-slate-200 font-mono text-sm">
                {song.lyrics}
              </pre>
            </div>
          </div>
        )}

        {/* Images Gallery */}
        {song.images.length > 1 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">Gallery</h2>
            <div className="grid grid-cols-3 gap-4">
              {song.images.map((img) => (
                <div key={img.id} className="relative w-full aspect-square rounded-xl overflow-hidden shadow-lg">
                  <Image
                    src={`/${img.filePath}`}
                    alt={`Song image ${img.id}`}
                    fill
                    sizes="100px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}