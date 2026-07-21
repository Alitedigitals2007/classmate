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
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: any = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { school: { contains: search, mode: 'insensitive' } },
        { owner: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [workspaces, total] = await Promise.all([
      prisma.workspace.findMany({
        where,
        include: {
          owner: { select: { id: true, name: true, email: true } },
          subscription: true,
          _count: { select: { students: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.workspace.count({ where }),
    ]);

    return NextResponse.json({
      workspaces,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('SuperAdmin workspaces error:', error);
    return NextResponse.json({ error: 'Failed to fetch workspaces' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session || (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { workspaceId, action, reason, days } = body;

    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { subscription: true },
    });

    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    switch (action) {
      case 'activate':
        await prisma.workspace.update({
          where: { id: workspaceId },
          data: { status: 'ACTIVE' },
        });
        if (workspace.subscription) {
          const now = new Date();
          const expiresAt = new Date(now);
          expiresAt.setFullYear(expiresAt.getFullYear() + 1);
          await prisma.subscription.update({
            where: { id: workspace.subscription.id },
            data: { status: 'ACTIVE', activatedAt: now, expiresAt },
          });
        }
        break;

      case 'suspend':
        await prisma.workspace.update({
          where: { id: workspaceId },
          data: { status: 'SUSPENDED' },
        });
        break;

      case 'extend': {
        const extendDays = days || 30;
        if (workspace.subscription?.expiresAt) {
          const newExpiry = new Date(workspace.subscription.expiresAt);
          newExpiry.setDate(newExpiry.getDate() + extendDays);
          await prisma.subscription.update({
            where: { id: workspace.subscription.id },
            data: { expiresAt: newExpiry, gracePeriodEnds: new Date(newExpiry.getTime() + 7 * 24 * 60 * 60 * 1000) },
          });
          await prisma.workspace.update({
            where: { id: workspaceId },
            data: { status: 'ACTIVE' },
          });
        }
        break;
      }

      case 'transfer': {
        const { newOwnerId } = body;
        if (!newOwnerId) {
          return NextResponse.json({ error: 'New owner ID required' }, { status: 400 });
        }
        await prisma.workspace.update({
          where: { id: workspaceId },
          data: { ownerId: newOwnerId },
        });
        break;
      }

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await prisma.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: `WORKSPACE_${action.toUpperCase()}`,
        entityType: 'Workspace',
        entityId: workspaceId,
        newValue: { action, reason, performedBy: (session.user as any).id },
        workspaceId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('SuperAdmin workspace action error:', error);
    return NextResponse.json({ error: 'Action failed' }, { status: 500 });
  }
}
