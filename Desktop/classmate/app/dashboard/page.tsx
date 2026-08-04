import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import { sims } from "@/lib/sims";
import { SubscribeButton } from "./SubscribeButton";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = (session.user as { id?: unknown }).id as string | undefined;
  const sub = userId
    ? await prisma.userSubscription.findUnique({ where: { userId } })
    : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-zinc-400">Welcome, {session.user.name ?? session.user.email}</p>

      {/* Subscription Card */}
      <div className="mt-8 rounded-lg border border-zinc-800 bg-zinc-900 p-6">
        <h3 className="font-semibold">Your Plan</h3>
        {sub?.status === "active" ? (
          <div className="mt-2 flex items-center gap-2">
            <span className="inline-flex size-2 rounded-full bg-green-500" />
            <span className="text-sm text-zinc-300">Active — ₦1,000/month</span>
          </div>
        ) : (
          <div className="mt-2">
            <p className="text-sm text-zinc-400">No active subscription.</p>
            <SubscribeButton />
          </div>
        )}
      </div>

      {/* Simulation Grid */}
      <h3 className="mt-10 text-lg font-semibold">Launch a Simulation</h3>
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {sims.map((s) => (
          <Link
            key={s.id}
            href={`/sim/${s.id}`}
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-4 hover:border-indigo-500 transition"
          >
            <div className="text-2xl">{s.icon}</div>
            <p className="mt-2 text-sm font-medium">{s.title}</p>
            <p className="text-xs text-zinc-500">{s.formulaKey}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}