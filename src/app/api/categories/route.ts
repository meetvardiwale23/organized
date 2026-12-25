import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

// GET /api/categories - Get all categories (flat list)
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const name = url.searchParams.get('name');

    const where: Prisma.CategoryWhereInput = {};
    if (type) where.type = type;
    if (name) where.name = name;

    const categories = await prisma.category.findMany({
      where,
      orderBy: [{ type: 'asc' }, { name: 'asc' }],
      ...(type ? { include: { children: true } } : {}),
    });

    return NextResponse.json(
      type && !name
        ? categories.map(c => ({
            ...c,
            children: 'children' in c ? c.children : [],
          }))
        : categories
    );
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

// POST /api/categories - Create new category
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, type, parentId } = body as { name: string; type: string; parentId?: string };

    const trimmedName = typeof name === 'string' ? name.trim() : '';
    if (!trimmedName || !type) {
      return NextResponse.json({ error: 'Name and type are required' }, { status: 400 });
    }

    const validTypes = ['GENRE', 'DEITY', 'LANGUAGE'];
    if (!validTypes.includes(type)) {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    const existing = await prisma.category.findUnique({
      where: { name: trimmedName },
    });
    if (existing) {
      return NextResponse.json({ error: `"${trimmedName}" already exists` }, { status: 409 });
    }

    const category = await prisma.category.create({
      data: { name: trimmedName, type, parentId },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}