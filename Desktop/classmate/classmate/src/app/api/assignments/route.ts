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

    const assignments = await prisma.assignment.findMany({
      where: {
        ...(workspaceId ? { workspaceId } : {}),
        ...(courseId ? { courseId } : {}),
      },
      include: { course: true, _count: { select: { submissions: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(assignments);
  } catch (error) {
    console.error('GET /api/assignments error:', error);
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
    const { title, courseId, instructions, deadline, acceptedFileTypes, maxFileSize, allowLateSubmission, latePenaltyPercent, status, workspaceId } = body;

    if (!title || !courseId || !instructions || !deadline || !workspaceId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const assignment = await prisma.assignment.create({
      data: {
        title,
        courseId,
        instructions,
        deadline: new Date(deadline),
        acceptedFileTypes: acceptedFileTypes || [],
        maxFileSize: maxFileSize || 10485760,
        allowLateSubmission: allowLateSubmission || false,
        latePenaltyPercent: latePenaltyPercent || 0,
        status: status || 'DRAFT',
        workspaceId,
        creatorId: userId,
      },
    });

    return NextResponse.json(assignment, { status: 201 });
  } catch (error) {
    console.error('POST /api/assignments error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}