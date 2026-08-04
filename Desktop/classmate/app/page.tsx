import Link from "next/link";
import { sims } from "@/lib/sims";

const categories = [...new Set(sims.map((s) => s.category))];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24">
      {/* Hero */}
      <section className="pt-20 pb-16 text-center">
        <h1 className="max-w-3xl mx-auto text-4xl md:text-5xl font-bold tracking-tight leading-tight">
          AI Virtual Science <span className="text-indigo-400">Laboratory</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-zinc-400 text-lg">
          Run interactive physics, chemistry, math &amp; biology experiments.
          Adjust controls, watch live animations, and ask an AI tutor anything.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/register" className="rounded-lg bg-indigo-600 px-8 py-3 font-medium text-white hover:bg-indigo-500 transition">
            Start Free Trial
          </Link>
          <Link href="#simulations" className="rounded-lg border border-zinc-700 px-6 py-3 font-medium text-zinc-200 hover:border-zinc-500 transition">
            Explore Sims
          </Link>
        </div>
      </section>

      {/* Sims */}
      <section id="simulations" className="mt-8">
        <h2 className="text-2xl font-semibold mb-6">Simulations</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {sims.map((s) => (
            <Link
              key={s.id}
              href={`/sim/${s.id}`}
              className="flex flex-col items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 p-4 hover:border-indigo-500 transition text-center"
            >
              <span className="text-3xl">{s.icon}</span>
              <span className="text-sm font-medium">{s.title}</span>
              <span className="text-xs text-zinc-500">{s.formulaKey}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mt-20 text-center">
        <h2 className="text-2xl font-semibold">Pricing</h2>
        <p className="mt-2 text-zinc-400">Unlock unlimited access to all simulations and AI tutor.</p>
        <div className="mt-8 mx-auto max-w-sm rounded-lg border border-indigo-600 bg-zinc-900 p-8">
          <p className="text-sm font-medium text-indigo-400">Monthly Plan</p>
          <p className="mt-3 text-4xl font-bold">₦1,000<span className="text-lg text-zinc-500">/month</span></p>
          <ul className="mt-6 space-y-2 text-left text-sm text-zinc-300">
            <li>✓ All 10+ interactive simulations</li>
            <li>✓ AI tutor (Cerebras-powered)</li>
            <li>✓ Auto-generated quizzes</li>
            <li>✓ Downloadable lab reports (PDF)</li>
          </ul>
          <Link href="/register" className="mt-6 block w-full rounded-md bg-indigo-600 py-3 text-sm font-medium text-white hover:bg-indigo-500 transition">
            Get Started
          </Link>
        </div>
      </section>
    </div>
  );
}