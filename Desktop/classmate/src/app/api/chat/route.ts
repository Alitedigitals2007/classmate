import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get('workspaceId');

    const chats = await prisma.chat.findMany({
      where: workspaceId ? { workspaceId } : undefined,
      include: {
        participants: { include: { user: { select: { id: true, name: true, email: true, image: true, role: true } } } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1, include: { sender: { select: { name: true } } } },
        _count: { select: { messages: true, participants: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json(chats);
  } catch (error) {
    console.error('GET /api/chat error:', error);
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
    const { name, type, workspaceId, participantIds } = body;

    if (!workspaceId || !participantIds || participantIds.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const chat = await prisma.chat.create({
      data: {
        name,
        type: type || 'GROUP',
        workspaceId,
        participants: {
          create: [
            { userId: userId },
            ...participantIds.map((userId: string) => ({ userId })),
          ],
        },
      },
      include: { participants: { include: { user: { select: { name: true, email: true } } } } },
    });

    return NextResponse.json(chat, { status: 201 });
  } catch (error) {
    console.error('POST /api/chat error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}