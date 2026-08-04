import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY ?? "";
  const signature = req.headers.get("x-paystack-signature");
  const raw = await req.text();

  const expected = crypto.createHmac("sha512", secret).update(raw).digest("hex");
  if (signature !== expected) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: { event?: string; data?: Record<string, unknown> };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!event?.event || !event.data) {
    return NextResponse.json({ ok: true });
  }

  const data = event.data as { customer?: { email?: string }; metadata?: { userId?: string }; reference?: string; plan?: unknown };
  const userId = data.metadata?.userId;

  const eventName = event.event;
  const isSuccessful =
    eventName === "subscription.create" ||
    eventName === "charge.success" ||
    eventName === "invoice.payment_succeeded";

  const isCancelled =
    eventName === "subscription.disable" || eventName === "invoice.payment_failed";

  if (userId && isSuccessful) {
    await prisma.userSubscription.upsert({
      where: { userId },
      update: { status: "active", paystackRef: String(data.reference ?? "") },
      create: {
        userId,
        status: "active",
        plan: "monthly",
        paystackRef: String(data.reference ?? ""),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });
  } else if (userId && isCancelled) {
    await prisma.userSubscription.update({ where: { userId }, data: { status: "inactive" } }).catch(() => null);
  }

  return NextResponse.json({ ok: true });
}