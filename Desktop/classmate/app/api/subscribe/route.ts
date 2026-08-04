import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { initializeSubscription } from "@/lib/paystack";

export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const userId = (session.user as { id?: string }).id;
  if (!userId) {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  const amountKobo = 100000; // ₦1,000.00 in kobo
  const result = await initializeSubscription(session.user.email ?? "", amountKobo, userId);
  if (!result) {
    return NextResponse.json({ error: "Could not start subscription" }, { status: 502 });
  }
  return NextResponse.json(result);
}