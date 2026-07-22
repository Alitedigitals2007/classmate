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

    const broadcasts = await prisma.adminBroadcast.findMany({
      orderBy: { sentAt: 'desc' },
      include: { sender: { select: { name: true, email: true } } },
    });

    return NextResponse.json(broadcasts);
  } catch (error) {
    console.error('SuperAdmin broadcasts error:', error);
    return NextResponse.json({ error: 'Failed to fetch broadcasts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session || (session.user as any).role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, message, type, targetType, targetIds } = body;

    if (!title || !message || !targetType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const broadcast = await prisma.adminBroadcast.create({
      data: {
        title,
        message,
        type: type || 'INFO',
        targetType,
        targetIds: targetIds || [],
        sentBy: (session.user as any).id,
      },
    });

    const where: any = {};
    if (targetType === 'all') {
      // Send to all users
    } else if (targetType === 'workspaces' && targetIds) {
      where.workspaceId = { in: targetIds };
    } else if (targetType === 'users' && targetIds) {
      where.id = { in: targetIds };
    }

    const users = await prisma.user.findMany({
      where: Object.keys(where).length ? where : undefined,
      select: { id: true, workspaceId: true },
    });

    if (users.length > 0) {
      await prisma.notification.createMany({
        data: users.map(user => ({
          userId: user.id,
          type: 'ADMIN_BROADCAST',
          title,
          message,
          channels: ['IN_APP', 'EMAIL'],
          workspaceId: user.workspaceId,
        })),
      });
    }

    return NextResponse.json(broadcast, { status: 201 });
  } catch (error) {
    console.error('SuperAdmin broadcast error:', error);
    return NextResponse.json({ error: 'Failed to send broadcast' }, { status: 500 });
  }
}
