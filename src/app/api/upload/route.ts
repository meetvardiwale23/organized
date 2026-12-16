import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import sharp from 'sharp';

// POST /api/upload - Upload image for song
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const songId = formData.get('songId') as string;
    const isCover = formData.get('isCover') === 'true';

    if (!file || !songId) {
      return NextResponse.json({ error: 'File and songId are required' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 });
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 });
    }

    // Create uploads directory
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'songs', songId);
    await mkdir(uploadDir, { recursive: true });

    // Generate unique filename
    const ext = file.name.split('.').pop() || 'jpg';
    const fileName = `${randomUUID().slice(0, 8)}.${ext}`;
    const filePath = join(uploadDir, fileName);

    // Save original file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Get image metadata
    const metadata = await sharp(buffer).metadata();

    // Create thumbnail
    const thumbFileName = `thumb_${fileName}`;
    const thumbPath = join(uploadDir, thumbFileName);
    await sharp(buffer)
      .resize(300, 300, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toFile(thumbPath);

    // If this is a cover, unset other covers
    if (isCover) {
      await prisma.songImage.updateMany({
        where: { songId, isCover: true },
        data: { isCover: false },
      });
    }

    // Save to database
    const image = await prisma.songImage.create({
      data: {
        songId,
        filePath: `/uploads/songs/${songId}/${fileName}`,
        fileName: file.name,
        mimeType: file.type,
        width: metadata.width,
        height: metadata.height,
        size: file.size,
        isCover,
      },
    });

    return NextResponse.json(image, { status: 201 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}

// DELETE /api/upload - Delete image
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const imageId = searchParams.get('id');

    if (!imageId) {
      return NextResponse.json({ error: 'Image ID required' }, { status: 400 });
    }

    const image = await prisma.songImage.findUnique({ where: { id: imageId } });
    if (!image) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }

    // Delete file
    const fs = await import('fs/promises');
    const fullPath = join(process.cwd(), 'public', image.filePath);
    try {
      await fs.unlink(fullPath);
      // Also delete thumbnail
      const thumbPath = fullPath.replace('/uploads/', '/uploads/thumb_');
      await fs.unlink(thumbPath);
    } catch {
      // File might not exist
    }

    // Delete from database
    await prisma.songImage.delete({ where: { id: imageId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}