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

    const [totalWorkspaces, activeWorkspaces, totalStudents, totalPayments, workspacesByStatus] = await Promise.all([
      prisma.workspace.count(),
      prisma.workspace.count({ where: { status: 'ACTIVE' } }),
      prisma.student.count(),
      prisma.payment.count(),
      prisma.workspace.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
    ]);

    const monthlyRevenue = await prisma.payment.aggregate({
      where: {
        status: 'SUCCESS',
        paidAt: { gte: new Date(new Date().setMonth(new Date().getMonth() - 1)) },
      },
      _sum: { amount: true },
    });

    const recentWorkspaces = await prisma.workspace.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { owner: { select: { name: true, email: true } } },
    });

    const recentPayments = await prisma.payment.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { workspace: { select: { name: true } } },
    });

    return NextResponse.json({
      totalWorkspaces,
      activeWorkspaces,
      totalStudents,
      totalPayments,
      monthlyRevenue: monthlyRevenue._sum.amount || 0,
      workspacesByStatus: workspacesByStatus.map(w => ({ status: w.status, count: w._count.id })),
      recentWorkspaces,
      recentPayments,
    });
  } catch (error) {
    console.error('SuperAdmin stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
