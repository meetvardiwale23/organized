import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/categories/tree - Get categories as a tree structure
export async function GET() {
  try {
    const genres = await prisma.category.findMany({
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
    });

    return NextResponse.json(genres);
  } catch (error) {
    console.error('Error fetching category tree:', error);
    return NextResponse.json({ error: 'Failed to fetch category tree' }, { status: 500 });
  }
}