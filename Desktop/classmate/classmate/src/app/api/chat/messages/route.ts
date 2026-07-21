import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const chatId = searchParams.get('chatId');

    const messages = await prisma.message.findMany({
      where: chatId ? { chatId } : undefined,
      include: { sender: { select: { id: true, name: true, email: true, image: true } } },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error('GET /api/chat/messages error:', error);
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
    const { chatId, content, type, fileUrl, fileName, fileSize, replyToId } = body;

    if (!chatId || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const message = await prisma.message.create({
      data: {
        chatId,
        senderId: userId,
        content,
        type: type || 'TEXT',
        fileUrl,
        fileName,
        fileSize,
        replyToId,
      },
      include: { sender: { select: { name: true, email: true } } },
    });

    await prisma.chat.update({ where: { id: chatId }, data: { updatedAt: new Date() } });

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error('POST /api/chat/messages error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}