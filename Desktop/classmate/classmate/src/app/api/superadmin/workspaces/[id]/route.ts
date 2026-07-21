import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session || (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: params.id },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            status: true,
            lastLoginAt: true,
            createdAt: true,
          },
        },
        assistant: { select: { id: true, name: true, email: true } },
        subscription: true,
        _count: {
          select: {
            students: { where: { isActive: true, isArchived: false } },
            payments: true,
            courses: true,
            assignments: true,
            announcements: true,
            events: true,
            auditLogs: true,
          },
        },
      },
    });

    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    const [payments, students, recentActivity] = await Promise.all([
      prisma.payment.findMany({
        where: { workspaceId: workspace.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.student.findMany({
        where: { workspaceId: workspace.id, isActive: true },
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true,
          matricNumber: true,
          fullName: true,
          email: true,
          level: true,
          department: true,
          createdAt: true,
        },
      }),
      prisma.auditLog.findMany({
        where: { workspaceId: workspace.id },
        orderBy: { createdAt: 'desc' },
        take: 25,
      }),
    ]);

    return NextResponse.json({
      workspace: {
        ...workspace,
        activeStudents: workspace._count.students,
        totalPayments: workspace._count.payments,
        totalCourses: workspace._count.courses,
        totalAssignments: workspace._count.assignments,
        totalAnnouncements: workspace._count.announcements,
        totalEvents: workspace._count.events,
      },
      payments,
      students,
      recentActivity,
    });
  } catch (error) {
    console.error('SuperAdmin workspace detail error:', error);
    return NextResponse.json({ error: 'Failed to fetch workspace' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session || (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action, data } = body;

    const workspace = await prisma.workspace.findUnique({
      where: { id: params.id },
      include: { subscription: true, owner: { select: { id: true } } },
    });

    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    const userId = (session.user as any).id as string;
    const now = new Date();

    switch (action) {
      case 'activate': {
        await prisma.workspace.update({
          where: { id: workspace.id },
          data: { status: 'ACTIVE' },
        });
        if (workspace.subscription) {
          const expiresAt = new Date(now);
          expiresAt.setFullYear(expiresAt.getFullYear() + 1);
          await prisma.subscription.update({
            where: { id: workspace.subscription.id },
            data: {
              status: 'ACTIVE',
              activatedAt: now,
              expiresAt,
              gracePeriodEnds: new Date(expiresAt.getTime() + 7 * 24 * 60 * 60 * 1000),
            },
          });
        }
        await prisma.notification.create({
          data: {
            userId: workspace.owner.id,
            type: 'PAYMENT_SUCCESS',
            title: 'Workspace Activated',
            message: 'Your workspace has been activated by the Classmate team.',
            channels: ['IN_APP', 'EMAIL'],
            workspaceId: workspace.id,
          },
        });
        break;
      }

      case 'suspend': {
        await prisma.workspace.update({
          where: { id: workspace.id },
          data: { status: 'SUSPENDED' },
        });
        await prisma.notification.create({
          data: {
            userId: workspace.owner.id,
            type: 'ADMIN_BROADCAST',
            title: 'Workspace Suspended',
            message: data?.reason ?? 'Your workspace has been suspended. Please contact support.',
            channels: ['IN_APP', 'EMAIL'],
            workspaceId: workspace.id,
          },
        });
        break;
      }

      case 'unsuspend': {
        await prisma.workspace.update({
          where: { id: workspace.id },
          data: { status: 'ACTIVE' },
        });
        break;
      }

      case 'extend': {
        const days = Number(data?.days ?? 30);
        if (!workspace.subscription) {
          return NextResponse.json({ error: 'No subscription to extend' }, { status: 400 });
        }
        const base = workspace.subscription.expiresAt ?? now;
        const newExpiry = new Date(base);
        newExpiry.setDate(newExpiry.getDate() + days);
        await prisma.subscription.update({
          where: { id: workspace.subscription.id },
          data: {
            expiresAt: newExpiry,
            gracePeriodEnds: new Date(newExpiry.getTime() + 7 * 24 * 60 * 60 * 1000),
            status: 'ACTIVE',
          },
        });
        await prisma.workspace.update({
          where: { id: workspace.id },
          data: { status: 'ACTIVE' },
        });
        await prisma.notification.create({
          data: {
            userId: workspace.owner.id,
            type: 'PAYMENT_SUCCESS',
            title: 'Subscription Extended',
            message: `Your subscription was extended by ${days} days.`,
            channels: ['IN_APP'],
            workspaceId: workspace.id,
          },
        });
        break;
      }

      case 'updateLimits': {
        const newLimit = Number(data?.studentLimit ?? 0);
        if (newLimit < 1 || newLimit > 500) {
          return NextResponse.json({ error: 'Invalid student limit (1-500)' }, { status: 400 });
        }
        await prisma.workspace.update({
          where: { id: workspace.id },
          data: { studentLimit: newLimit },
        });
        if (workspace.subscription) {
          await prisma.subscription.update({
            where: { id: workspace.subscription.id },
            data: { studentLimit: newLimit },
          });
        }
        break;
      }

      case 'manualPayment': {
        const amount = Number(data?.amount ?? 0);
        const reference = data?.reference ?? `MAN-${Date.now()}`;
        if (!amount || amount <= 0) {
          return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
        }
        await prisma.payment.create({
          data: {
            workspaceId: workspace.id,
            amount: Math.round(amount),
            currency: 'NGN',
            status: 'SUCCESS',
            method: 'BANK',
            paystackReference: reference,
            invoiceNumber: `INV-${reference}`,
            receiptNumber: `RCT-${reference}`,
            description: data?.description ?? 'Manual payment recorded by admin',
            paidAt: now,
          },
        });
        if (workspace.status !== 'ACTIVE') {
          await prisma.workspace.update({
            where: { id: workspace.id },
            data: { status: 'ACTIVE' },
          });
        }
        if (workspace.subscription) {
          const expiresAt = workspace.subscription.expiresAt ?? now;
          const renewed = new Date(expiresAt);
          renewed.setFullYear(renewed.getFullYear() + 1);
          await prisma.subscription.update({
            where: { id: workspace.subscription.id },
            data: { status: 'ACTIVE', expiresAt: renewed },
          });
        }
        await prisma.notification.create({
          data: {
            userId: workspace.owner.id,
            type: 'PAYMENT_SUCCESS',
            title: 'Payment Recorded',
            message: `A payment of NGN ${amount} has been recorded for your workspace.`,
            channels: ['IN_APP', 'EMAIL'],
            workspaceId: workspace.id,
          },
        });
        break;
      }

      case 'resetUsage': {
        await prisma.workspace.update({
          where: { id: workspace.id },
          data: { activeStudents: 0 },
        });
        break;
      }

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await prisma.auditLog.create({
      data: {
        userId,
        action: `WORKSPACE_${action.toUpperCase()}`,
        entityType: 'Workspace',
        entityId: workspace.id,
        newValue: { action, data, performedBy: userId },
        workspaceId: workspace.id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('SuperAdmin workspace update error:', error);
    return NextResponse.json({ error: 'Action failed' }, { status: 500 });
  }
}
