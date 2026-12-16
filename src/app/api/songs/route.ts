import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/songs - Get songs with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const genreId = searchParams.get('genreId');
    const deityId = searchParams.get('deityId');
    const languageId = searchParams.get('languageId');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: any = {};

    if (genreId) where.genreId = genreId;
    if (deityId) where.deityId = deityId;
    if (languageId) where.languageId = languageId;
    if (search) {
      where.title = { contains: search, mode: 'insensitive' };
    }

    const [songs, total] = await Promise.all([
      prisma.song.findMany({
        where,
        include: {
          genre: true,
          deity: true,
          language: true,
          images: { where: { isCover: true }, take: 1 },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.song.count({ where }),
    ]);

    return NextResponse.json({ songs, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('Error fetching songs:', error);
    return NextResponse.json({ error: 'Failed to fetch songs' }, { status: 500 });
  }
}

// POST /api/songs - Create new song
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, lyrics, sourceUrl, sourceName, genreId, deityId, languageId } = body;

    if (!title || !genreId || !languageId) {
      return NextResponse.json({ error: 'Title, genre, and language are required' }, { status: 400 });
    }

    const song = await prisma.song.create({
      data: {
        title,
        lyrics,
        sourceUrl,
        sourceName,
        genreId,
        deityId,
        languageId,
      },
      include: {
        genre: true,
        deity: true,
        language: true,
      },
    });

    return NextResponse.json(song, { status: 201 });
  } catch (error) {
    console.error('Error creating song:', error);
    return NextResponse.json({ error: 'Failed to create song' }, { status: 500 });
  }
}