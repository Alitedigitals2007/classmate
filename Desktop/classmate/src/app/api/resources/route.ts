import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get('workspaceId');
    const category = searchParams.get('category');

    const resources = await prisma.resource.findMany({
      where: {
        ...(workspaceId ? { workspaceId } : {}),
        ...(category ? { category: category as any } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(resources);
  } catch (error) {
    console.error('GET /api/resources error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = session.user.id;
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { title, description, category, googleDriveFileId, googleDriveFileUrl, googleDriveThumbnailUrl, mimeType, fileSize, workspaceId } = body;

    if (!title || !category || !googleDriveFileId || !workspaceId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const resource = await prisma.resource.create({
      data: {
        title,
        description,
        category,
        googleDriveFileId,
        googleDriveFileUrl,
        googleDriveThumbnailUrl,
        mimeType,
        fileSize,
        workspaceId,
        uploaderId: userId,
      },
    });

    return NextResponse.json(resource, { status: 201 });
  } catch (error) {
    console.error('POST /api/resources error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}