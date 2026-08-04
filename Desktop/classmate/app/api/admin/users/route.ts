import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";

export async function GET() {
  const session = await auth();
  if (!session?.user?.email || !isAdmin(session.user.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    include: { subscription: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const result = users.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    createdAt: u.createdAt,
    subStatus: u.subscription?.status ?? "none",
    subPlan: u.subscription?.plan ?? "-",
    subExpires: u.subscription?.currentPeriodEnd ?? null,
    paystackRef: u.subscription?.paystackRef ?? null,
  }));

  return NextResponse.json(result);
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.email || !isAdmin(session.user.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const { userId, action, days } = body as {
    userId?: string;
    action?: string;
    days?: number;
  };

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  switch (action) {
    case "suspend": {
      await prisma.userSubscription.upsert({
        where: { userId },
        update: { status: "cancelled" },
        create: { userId, status: "cancelled", plan: "monthly" },
      });
      return NextResponse.json({ ok: true });
    }
    case "activate": {
      const existing = await prisma.userSubscription.findUnique({
        where: { userId },
      });
      if (existing) {
        await prisma.userSubscription.update({
          where: { userId },
          data: {
            status: "active",
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        });
      } else {
        await prisma.userSubscription.create({
          data: {
            userId,
            status: "active",
            plan: "monthly",
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        });
      }
      return NextResponse.json({ ok: true });
    }
    case "addDays": {
      const daysNum = days ?? 30;
      const existing = await prisma.userSubscription.findUnique({
        where: { userId },
      });
      if (existing) {
        const currentEnd = existing.currentPeriodEnd ?? new Date();
        await prisma.userSubscription.update({
          where: { userId },
          data: {
            status: "active",
            currentPeriodEnd: new Date(
              currentEnd.getTime() + daysNum * 24 * 60 * 60 * 1000,
            ),
          },
        });
        return NextResponse.json({ ok: true });
      }
      await prisma.userSubscription.create({
        data: {
          userId,
          status: "active",
          plan: "monthly",
          currentPeriodEnd: new Date(
            Date.now() + daysNum * 24 * 60 * 60 * 1000,
          ),
        },
      });
      return NextResponse.json({ ok: true });
    }
    default:
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }
}