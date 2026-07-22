import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session || (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'summary';
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const dateFilter: any = {};
    if (from) dateFilter.gte = new Date(from);
    if (to) dateFilter.lte = new Date(to);
    const hasDateFilter = Object.keys(dateFilter).length > 0;

    if (type === 'workspaces') {
      const workspaces = await prisma.workspace.findMany({
        where: hasDateFilter ? { createdAt: dateFilter } : undefined,
        include: {
          owner: { select: { name: true, email: true } },
          subscription: true,
          _count: { select: { students: true, payments: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json({
        type: 'workspaces',
        data: workspaces.map(w => ({
          id: w.id,
          name: w.name,
          school: w.school,
          department: w.department,
          level: w.level,
          ownerName: w.owner.name,
          ownerEmail: w.owner.email,
          status: w.status,
          studentLimit: w.studentLimit,
          activeStudents: w._count.students,
          createdAt: w.createdAt,
          subscriptionStatus: w.subscription?.status,
          expiresAt: w.subscription?.expiresAt,
        })),
        generatedAt: new Date().toISOString(),
      });
    }

    if (type === 'revenue') {
      const payments = await prisma.payment.findMany({
        where: {
          status: 'SUCCESS',
          ...(hasDateFilter ? { paidAt: dateFilter } : {}),
        },
        include: { workspace: { select: { name: true } } },
        orderBy: { paidAt: 'desc' },
      });

      const total = payments.reduce((sum, p) => sum + p.amount, 0);

      return NextResponse.json({
        type: 'revenue',
        data: payments.map(p => ({
          reference: p.paystackReference,
          workspace: p.workspace.name,
          amount: p.amount,
          method: p.method,
          paidAt: p.paidAt,
          description: p.description,
        })),
        summary: { totalPayments: payments.length, totalRevenue: total },
        generatedAt: new Date().toISOString(),
      });
    }

    if (type === 'students') {
      const students = await prisma.student.findMany({
        where: hasDateFilter ? { createdAt: dateFilter } : undefined,
        include: { workspace: { select: { name: true, school: true } } },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json({
        type: 'students',
        data: students.map(s => ({
          matricNumber: s.matricNumber,
          fullName: s.fullName,
          email: s.email,
          level: s.level,
          department: s.department,
          workspace: s.workspace.name,
          school: s.workspace.school,
          isActive: s.isActive,
          createdAt: s.createdAt,
        })),
        totalStudents: students.length,
        generatedAt: new Date().toISOString(),
      });
    }

    // Summary report (default)
    const totalWorkspaces = await prisma.workspace.count();
    const activeWorkspaces = await prisma.workspace.count({ where: { status: 'ACTIVE' } });
    const expiredWorkspaces = await prisma.workspace.count({ where: { status: 'EXPIRED' } });
    const totalStudents = await prisma.student.count();
    const totalPayments = await prisma.payment.count({ where: { status: 'SUCCESS' } });
    const totalRevenue = await prisma.payment.aggregate({
      where: { status: 'SUCCESS' },
      _sum: { amount: true },
    });

    return NextResponse.json({
      type: 'summary',
      data: {
        totalWorkspaces,
        activeWorkspaces,
        expiredWorkspaces,
        totalStudents,
        totalPayments,
        totalRevenue: totalRevenue._sum.amount || 0,
      },
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('SuperAdmin reports error:', error);
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}
