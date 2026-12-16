import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Category } from '@prisma/client';

type CategoryWithChildren = Category & { children: Category[] };

// GET /api/categories - Get all categories (flat list)
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const name = url.searchParams.get('name');

    let query: any = {
      orderBy: [{ type: 'asc' }, { name: 'asc' }],
    };

    if (type) {
      query.where = { ...query.where, type };
      query.include = { children: true };
    }

    if (name) {
      query.where = { ...query.where, name };
    }

    const categories = await prisma.category.findMany(query);

    return NextResponse.json(type && !name ? categories.map(c => ({
      ...c,
      children: (c as any).children || []
    })) : categories);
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

    if (!name || !type) {
      return NextResponse.json({ error: 'Name and type are required' }, { status: 400 });
    }

    const validTypes = ['GENRE', 'DEITY', 'LANGUAGE'];
    if (!validTypes.includes(type)) {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    const category = await prisma.category.create({
      data: { name, type, parentId },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}