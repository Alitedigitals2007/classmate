import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get('workspaceId');

    const timetable = await prisma.timetable.findMany({
      where: workspaceId ? { workspaceId } : undefined,
      include: { course: true },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });

    return NextResponse.json(timetable);
  } catch (error) {
    console.error('GET /api/timetable error:', error);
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
    const { courseId, dayOfWeek, startTime, endTime, venue, workspaceId } = body;

    if (!courseId || dayOfWeek === undefined || !startTime || !endTime || !workspaceId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const entry = await prisma.timetable.create({
      data: { courseId, dayOfWeek, startTime, endTime, venue, workspaceId, creatorId: userId },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('POST /api/timetable error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Timetable entry ID required' }, { status: 400 });

    const workspaceId = (session.user as any).workspaceId as string | null;
    if (!workspaceId) return NextResponse.json({ error: 'No workspace found' }, { status: 404 });

    const existing = await prisma.timetable.findFirst({ where: { id, workspaceId } });
    if (!existing) return NextResponse.json({ error: 'Timetable entry not found' }, { status: 404 });

    await prisma.timetable.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/timetable error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}