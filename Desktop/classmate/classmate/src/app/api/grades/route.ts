import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get('workspaceId');
    const studentId = searchParams.get('studentId');

    const grades = await prisma.grade.findMany({
      where: {
        ...(workspaceId ? { workspaceId } : {}),
        ...(studentId ? { studentId } : {}),
      },
      include: { student: true, course: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(grades);
  } catch (error) {
    console.error('GET /api/grades error:', error);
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
    const { studentId, courseId, assessmentType, assessmentName, maxScore, score, weight, workspaceId } = body;

    if (!studentId || !courseId || !assessmentType || !assessmentName || maxScore === undefined || score === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const grade = await prisma.grade.create({
      data: {
        studentId,
        courseId,
        assessmentType,
        assessmentName,
        maxScore,
        score,
        weight: weight || 1.0,
        workspaceId,
        creatorId: userId,
      },
    });

    return NextResponse.json(grade, { status: 201 });
  } catch (error) {
    console.error('POST /api/grades error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}