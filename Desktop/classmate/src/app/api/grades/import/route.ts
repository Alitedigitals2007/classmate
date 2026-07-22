import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session || !['CLASS_REP', 'ASSISTANT_CLASS_REP', 'SUPER_ADMIN'].includes((session.user as any).role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const courseId = String(formData.get('courseId') || '');
    const assessmentType = String(formData.get('assessmentType') || 'TEST');
    const maxScore = Number(formData.get('maxScore') || 100);
    const workspaceId = (session.user as any).workspaceId as string | null;

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: 'File is required' }, { status: 400 });
    }
    if (!courseId) {
      return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
    }
    if (!workspaceId) {
      return NextResponse.json({ error: 'No workspace found' }, { status: 404 });
    }

    const xlsx = await import('xlsx');
    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json<Record<string, any>>(sheet, { defval: '' });

    if (rows.length === 0) {
      return NextResponse.json({ error: 'No rows found in file' }, { status: 400 });
    }

    const matricKey = Object.keys(rows[0]).find(k => /matric/i.test(k)) || Object.keys(rows[0])[0];
    const scoreKey = Object.keys(rows[0]).find(k => /score/i.test(k)) || Object.keys(rows[0])[1];

    const students = await prisma.student.findMany({
      where: { workspaceId },
      select: { id: true, matricNumber: true },
    });
    const matricMap = new Map(students.map(s => [s.matricNumber.trim().toLowerCase(), s.id]));

    const successes: any[] = [];
    const failures: any[] = [];

    for (const [index, row] of rows.entries()) {
      const matric = String(row[matricKey] || '').trim();
      const rawScore = row[scoreKey];
      const score = Number(rawScore);

      if (!matric || Number.isNaN(score)) {
        failures.push({ row: index + 2, reason: 'Invalid matric or score', data: row });
        continue;
      }

      const studentId = matricMap.get(matric.toLowerCase());
      if (!studentId) {
        failures.push({ row: index + 2, reason: 'Student not found', matric });
        continue;
      }

      const grade = await prisma.grade.create({
        data: {
          studentId,
          courseId,
          assessmentType: assessmentType as any,
          assessmentName: `${assessmentType} Import`,
          maxScore,
          score,
          weight: 1.0,
          workspaceId,
          creatorId: (session.user as any).id,
        },
      });
      successes.push(grade.id);
    }

    await prisma.notification.createMany({
      data: students.map(s => ({
        userId: s.id,
        type: 'GRADES_UPDATED' as const,
        title: 'New Grades Published',
        message: `Grades for ${assessmentType} have been uploaded.`,
        channels: ['IN_APP' as const],
        workspaceId,
      })),
    });

    return NextResponse.json({
      totalRows: rows.length,
      successful: successes.length,
      failed: failures.length,
      failures,
    });
  } catch (error: any) {
    console.error('Grades import error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to import grades' }, { status: 500 });
  }
}
