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
    const period = searchParams.get('period') || 'monthly';

    const months = period === 'yearly' ? 12 : period === 'weekly' ? 1 : 6;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const revenueByMonth = await prisma.payment.findMany({
      where: {
        status: 'SUCCESS',
        paidAt: { gte: startDate },
      },
      select: { amount: true, paidAt: true },
      orderBy: { paidAt: 'asc' },
    });

    const revenueAggregated = revenueByMonth.reduce((acc: Record<string, number>, p) => {
      if (!p.paidAt) return acc;
      const key = `${p.paidAt.getFullYear()}-${String(p.paidAt.getMonth() + 1).padStart(2, '0')}`;
      acc[key] = (acc[key] || 0) + p.amount;
      return acc;
    }, {});

    const workspaceGrowth = await prisma.workspace.findMany({
      where: { createdAt: { gte: startDate } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const growthAggregated = workspaceGrowth.reduce((acc: Record<string, number>, w) => {
      const key = `${w.createdAt.getFullYear()}-${String(w.createdAt.getMonth() + 1).padStart(2, '0')}`;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const totalStudents = await prisma.student.count();
    const activeStudents = await prisma.student.count({ where: { isActive: true } });
    const totalWorkspaces = await prisma.workspace.count();
    const activeWorkspaces = await prisma.workspace.count({ where: { status: 'ACTIVE' } });

    const statusDistribution = await prisma.workspace.groupBy({
      by: ['status'],
      _count: { id: true },
    });

    return NextResponse.json({
      period,
      revenueByMonth: Object.entries(revenueAggregated).map(([month, amount]) => ({ month, amount })),
      workspaceGrowth: Object.entries(growthAggregated).map(([month, count]) => ({ month, count })),
      totals: {
        totalStudents,
        activeStudents,
        totalWorkspaces,
        activeWorkspaces,
      },
      statusDistribution: statusDistribution.map(s => ({ status: s.status, count: s._count.id })),
    });
  } catch (error) {
    console.error('SuperAdmin analytics error:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
