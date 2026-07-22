import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get('workspaceId');

    const birthdays = await prisma.student.findMany({
      where: {
        ...(workspaceId ? { workspaceId } : {}),
        dateOfBirth: { not: null },
        isActive: true,
      },
      select: {
        id: true,
        fullName: true,
        matricNumber: true,
        dateOfBirth: true,
        email: true,
      },
      orderBy: { dateOfBirth: 'asc' },
    });

    return NextResponse.json(birthdays);
  } catch (error) {
    console.error('GET /api/birthdays error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { workspaceId, enabled, announceAt, message } = body;

    if (!workspaceId) return NextResponse.json({ error: 'Workspace ID required' }, { status: 400 });

    const settings = await prisma.birthdaySettings.upsert({
      where: { workspaceId },
      update: { enabled, announceAt, message },
      create: { workspaceId, enabled, announceAt, message },
    });

    return NextResponse.json(settings);
  } catch (error) {
    console.error('PATCH /api/birthdays error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}