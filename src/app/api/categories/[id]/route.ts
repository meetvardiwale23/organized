import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/categories/[id] - Get single category
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        children: true,
        parent: true,
      },
    });

    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    return NextResponse.json(category);
  } catch (error) {
    console.error('Error fetching category:', error);
    return NextResponse.json({ error: 'Failed to fetch category' }, { status: 500 });
  }
}

// PUT /api/categories/[id] - Update category
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, type, parentId } = body as { name?: string; type?: string; parentId?: string };

    const validTypes = ['GENRE', 'DEITY', 'LANGUAGE'];
    if (type !== undefined && !validTypes.includes(type)) {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    const trimmedName = name !== undefined ? name.trim() : undefined;
    if (trimmedName !== undefined && !trimmedName) {
      return NextResponse.json({ error: 'Name cannot be empty' }, { status: 400 });
    }

    if (trimmedName !== undefined) {
      const existing = await prisma.category.findUnique({
        where: { name: trimmedName },
      });
      if (existing && existing.id !== id) {
        return NextResponse.json({ error: `"${trimmedName}" already exists` }, { status: 409 });
      }
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(trimmedName !== undefined && { name: trimmedName }),
        ...(type !== undefined && { type }),
        ...(parentId !== undefined && { parentId }),
      },
      include: {
        children: true,
        parent: true,
      },
    });

    return NextResponse.json(category);
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

// DELETE /api/categories/[id] - Delete category
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if category has children
    const children = await prisma.category.count({
      where: { parentId: id },
    });

    if (children > 0) {
      return NextResponse.json(
        { error: 'Cannot delete category with child categories' },
        { status: 400 }
      );
    }

    // Check if category is referenced by any songs
    const [songsGenre, songsDeity, songsLang] = await Promise.all([
      prisma.song.count({ where: { genreId: id } }),
      prisma.song.count({ where: { deityId: id } }),
      prisma.song.count({ where: { languageId: id } }),
    ]);

    if (songsGenre > 0 || songsDeity > 0 || songsLang > 0) {
      return NextResponse.json(
        { error: 'Cannot delete category referenced by songs' },
        { status: 400 }
      );
    }

    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
