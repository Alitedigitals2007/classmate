"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";

export function NavBar() {
  const { data: session, status } = useSession();
  const [menu, setMenu] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => { setHydrated(true); }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="font-semibold text-lg tracking-tight">Genrate6G AI Lab</Link>
        <div className="hidden md:flex items-center gap-6">
          <Link href="/#simulations" className="text-sm text-zinc-300 hover:text-white transition">Simulations</Link>
          <Link href="/#pricing" className="text-sm text-zinc-300 hover:text-white transition">Pricing</Link>
          {hydrated && (
            <>
              {status === "loading" ? (
                <span className="text-sm text-zinc-500">...</span>
              ) : session ? (
                <>
                  <Link href="/dashboard" className="text-sm text-zinc-300 hover:text-white transition">Dashboard</Link>
                  <button onClick={() => signOut()} className="text-sm text-zinc-400 hover:text-white transition">Sign Out</button>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-sm text-zinc-300 hover:text-white transition">Login</Link>
                  <Link href="/register" className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-500 transition">Sign Up</Link>
                </>
              )}
            </>
          )}
        </div>
        <button className="md:hidden p-2 rounded hover:bg-zinc-800" onClick={() => setMenu((v) => !v)} aria-label="Menu">
          <svg className="size-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
      </nav>
      {menu && (
        <div className="md:hidden border-t border-zinc-800 bg-zinc-950 px-4 py-3 flex flex-col gap-3">
          <Link href="/#simulations" className="text-sm text-zinc-300" onClick={() => setMenu(false)}>Simulations</Link>
          <Link href="/#pricing" className="text-sm text-zinc-300" onClick={() => setMenu(false)}>Pricing</Link>
          {hydrated && session ? (
            <>
              <Link href="/dashboard" className="text-sm text-zinc-300" onClick={() => setMenu(false)}>Dashboard</Link>
              <button onClick={() => { signOut(); setMenu(false); }} className="text-left text-sm text-zinc-400">Sign Out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-zinc-300" onClick={() => setMenu(false)}>Login</Link>
              <Link href="/register" className="text-sm text-indigo-400" onClick={() => setMenu(false)}>Sign Up</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}