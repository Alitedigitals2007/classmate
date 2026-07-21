import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const schema = z.object({
  emailNotifs: z.boolean().optional(),
  pushNotifs: z.boolean().optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = (session.user as any).id as string | undefined;
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const data = schema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!existing) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    await prisma.systemSettings.upsert({
      where: { key: `user_notifs_${userId}` },
      update: { value: data },
      create: { key: `user_notifs_${userId}`, value: data },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Update notification prefs error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to update notification prefs' }, { status: 500 });
  }
}
