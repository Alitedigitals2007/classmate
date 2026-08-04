"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function LoginPage() {
  const { push } = useRouter();
  const [error, setError] = useState("");
  async function handle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: fd.get("email") as string,
      password: fd.get("password") as string,
      redirect: false,
    });
    if (res?.ok) {
      push("/dashboard");
    } else {
      setError(res?.error ?? "Invalid credentials");
    }
  }
  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <form onSubmit={handle} className="w-full max-w-sm space-y-5 rounded-lg border border-zinc-800 bg-zinc-900 p-8">
        <h1 className="text-xl font-semibold text-center">Sign In</h1>
        {error && <p className="text-sm text-red-400 text-center">{error}</p>}
        <input name="email" type="email" placeholder="Email" required className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
        <input name="password" type="password" placeholder="Password" required className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
        <button type="submit" className="w-full rounded-md bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition">
          Sign In
        </button>
        <p className="text-center text-xs text-zinc-500">
          New here? <a href="/register" className="text-indigo-400 underline">Create account</a>
        </p>
      </form>
    </div>
  );
}