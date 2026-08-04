"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function RegisterPage() {
  const { push } = useRouter();
  const [error, setError] = useState("");

  async function handle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = { name: fd.get("name"), email: fd.get("email"), password: fd.get("password") };
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      push("/login?registered=1");
    } else {
      const data = await res.json().catch(() => ({ error: "Registration failed" }));
      setError(data.error);
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <form onSubmit={handle} className="w-full max-w-sm space-y-5 rounded-lg border border-zinc-800 bg-zinc-900 p-8">
        <h1 className="text-xl font-semibold text-center">Create Account</h1>
        {error && <p className="text-sm text-red-400 text-center">{error}</p>}
        <input name="name" placeholder="Full name" className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
        <input name="email" type="email" placeholder="Email" required className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
        <input name="password" type="password" placeholder="Password (6+ chars)" required minLength={6} className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
        <button type="submit" className="w-full rounded-md bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition">
          Create Account
        </button>
        <p className="text-center text-xs text-zinc-500">
          Already have an account? <a href="/login" className="text-indigo-400 underline">Sign in</a>
        </p>
      </form>
    </div>
  );
}