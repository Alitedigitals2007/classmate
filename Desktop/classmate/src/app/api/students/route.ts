import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const studentSchema = z.object({
  matricNumber: z.string().min(1),
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  faculty: z.string().min(1),
  department: z.string().min(1),
  level: z.string().min(1),
  session: z.string().min(1),
});

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session || !['CLASS_REP', 'ASSISTANT_CLASS_REP', 'SUPER_ADMIN'].includes((session.user as any).role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = (session.user as any).workspaceId as string | null;
    const role = (session.user as any).role as string;

    if (!workspaceId && role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'No workspace found. Please complete registration first.' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const level = searchParams.get('level') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: any = workspaceId ? { workspaceId } : {};
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { matricNumber: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (status) {
      where.isActive = status === 'active';
      where.isArchived = status === 'archived';
    }
    if (level) {
      where.level = level;
    }

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: { submissions: true, grades: true },
          },
        },
      }),
      prisma.student.count({ where }),
    ]);

    return NextResponse.json({
      students,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Students fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session || !['CLASS_REP', 'SUPER_ADMIN'].includes((session.user as any).role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = (session.user as any).workspaceId;
    if (!workspaceId) {
      return NextResponse.json({ error: 'No workspace' }, { status: 404 });
    }

    // Check student limit
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { subscription: true },
    });

    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    const activeCount = await prisma.student.count({
      where: { workspaceId, isActive: true, isArchived: false },
    });

    if (activeCount >= workspace.studentLimit) {
      return NextResponse.json({ error: 'Student limit reached' }, { status: 400 });
    }

    const body = await request.json();
    const data = studentSchema.parse(body);

    // Check duplicates
    const existing = await prisma.student.findFirst({
      where: {
        workspaceId,
        OR: [{ matricNumber: data.matricNumber }, { email: data.email }],
      },
    });

    if (existing) {
      return NextResponse.json({ error: 'Student already exists' }, { status: 400 });
    }

    const student = await prisma.student.create({
      data: { ...data, workspaceId, dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null },
    });

    await prisma.workspace.update({
      where: { id: workspaceId },
      data: { activeStudents: { increment: 1 } },
    });

    await prisma.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: 'STUDENT_CREATED',
        entityType: 'Student',
        entityId: student.id,
        newValue: student,
        workspaceId,
      },
    });

    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    console.error('Student create error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create student' }, { status: 500 });
  }
}