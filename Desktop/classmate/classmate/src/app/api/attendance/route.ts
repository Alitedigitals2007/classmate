import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get('workspaceId');
    const courseId = searchParams.get('courseId');
    const date = searchParams.get('date');

    const attendance = await prisma.attendance.findMany({
      where: {
        ...(workspaceId ? { workspaceId } : {}),
        ...(courseId ? { courseId } : {}),
        ...(date ? { date: new Date(date) } : {}),
      },
      include: { student: true, course: true },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(attendance);
  } catch (error) {
    console.error('GET /api/attendance error:', error);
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
    const { studentId, courseId, date, status, method, qrCode, pin, workspaceId } = body;

    if (!studentId || !courseId || !date || !workspaceId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const attendance = await prisma.attendance.create({
      data: {
        studentId,
        courseId,
        date: new Date(date),
        status: status || 'PRESENT',
        method: method || 'MANUAL',
        qrCode,
        pin,
        workspaceId,
        recordedBy: userId,
      },
    });

    return NextResponse.json(attendance, { status: 201 });
  } catch (error) {
    console.error('POST /api/attendance error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}