"use client";

import { useEffect, useState } from "react";

interface UserEntry {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
  subStatus: string;
  subPlan: string;
  subExpires: string | null;
  paystackRef: string | null;
}

export default function AdminPage() {
  const [users, setUsers] = useState<UserEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setUsers(data);
        else setError(data?.error ?? "Access denied");
        setLoading(false);
      })
      .catch(() => { setError("Failed to load"); setLoading(false); });
  }, []);

  async function act(userId: string, action: string, days?: number) {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action, days }),
    });
    const d = await res.json();
    if (d?.ok) {
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== userId) return u;
          const now = new Date();
          if (action === "suspend") return { ...u, subStatus: "cancelled" };
          if (action === "activate") return { ...u, subStatus: "active", subExpires: new Date(Date.now() + 30 * 86400000).toISOString() };
          if (action === "addDays") {
            const prevEnd = u.subExpires ? new Date(u.subExpires) : now;
            return { ...u, subStatus: "active", subExpires: new Date(prevEnd.getTime() + (days ?? 30) * 86400000).toISOString() };
          }
          return u;
        }),
      );
    }
  }

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12 text-zinc-300">Loading admin panel...</div>;
  if (error) return <div className="mx-auto max-w-6xl px-4 py-12 text-red-400">{error}</div>;

  function statusColor(s: string) {
    return s === "active" ? "text-green-400" : s === "cancelled" ? "text-red-400" : "text-zinc-500";
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-bold mb-6">Admin Panel</h1>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 text-left text-zinc-400">
              <th className="py-2 pr-4">User</th>
              <th className="py-2 px-2">Status</th>
              <th className="py-2 px-2">Expires</th>
              <th className="py-2 px-2">Paystack Ref</th>
              <th className="py-2 px-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-zinc-800/50">
                <td className="py-3 pr-4">
                  <p className="font-medium">{u.email}</p>
                  <p className="text-xs text-zinc-500">{u.name}</p>
                </td>
                <td className={`py-3 px-2 font-mono text-xs ${statusColor(u.subStatus)}`}>
                  {u.subStatus}
                </td>
                <td className="py-3 px-2 text-xs text-zinc-400">
                  {u.subExpires ? new Date(u.subExpires).toLocaleDateString() : "—"}
                </td>
                <td className="py-3 px-2 text-xs font-mono text-zinc-500">
                  {u.paystackRef?.slice(-12) ?? "—"}
                </td>
                <td className="py-3 px-2">
                  <div className="flex gap-1 flex-wrap">
                    {u.subStatus !== "active" && (
                      <button onClick={() => act(u.id, "activate")} className="rounded bg-green-700 px-2 py-1 text-xs text-white hover:bg-green-600">
                        Activate
                      </button>
                    )}
                    {u.subStatus === "active" && (
                      <button onClick={() => act(u.id, "suspend")} className="rounded bg-red-700 px-2 py-1 text-xs text-white hover:bg-red-600">
                        Suspend
                      </button>
                    )}
                    <button onClick={() => { const d = prompt("Days to add (e.g. 30)"); if (d) act(u.id, "addDays", parseInt(d)); }} className="rounded bg-indigo-700 px-2 py-1 text-xs text-white hover:bg-indigo-600">
                      +Days
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}