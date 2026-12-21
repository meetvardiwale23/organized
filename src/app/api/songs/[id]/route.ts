import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/songs/[id] - Get single song with images
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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
      return NextResponse.json({ error: 'Song not found' }, { status: 404 });
    }

    return NextResponse.json(song);
  } catch (error) {
    console.error('Error fetching song:', error);
    return NextResponse.json({ error: 'Failed to fetch song' }, { status: 500 });
  }
}

// PUT /api/songs/[id] - Update song
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, lyrics, genreId, deityId, languageId } = body;

    const data: any = {};
    if (title !== undefined) data.title = title;
    if (lyrics !== undefined) data.lyrics = lyrics;
    // Only include relations if provided (null is valid for optional relations)
    if ('genreId' in body && body.genreId !== undefined) data.genreId = body.genreId;
    if ('deityId' in body && body.deityId !== undefined) data.deityId = body.deityId;
    if ('languageId' in body && body.languageId !== undefined) data.languageId = body.languageId;

    const song = await prisma.song.update({
      where: { id },
      data,
      include: { genre: true, deity: true, language: true },
    });

    return NextResponse.json(song);
  } catch (error) {
    console.error('Error updating song:', error);
    return NextResponse.json({ error: 'Failed to update song' }, { status: 500 });
  }
}

// DELETE /api/songs/[id] - Delete song
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.song.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting song:', error);
    return NextResponse.json({ error: 'Failed to delete song' }, { status: 500 });
  }
}