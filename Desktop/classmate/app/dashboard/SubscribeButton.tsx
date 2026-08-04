"use client";

import { useState } from "react";

export function SubscribeButton() {
  const [loading, setLoading] = useState(false);
  async function start() {
    setLoading(true);
    const res = await fetch("/api/subscribe", { method: "POST" });
    const data = await res.json().catch(() => null);
    if (data?.authorization_url) {
      window.location.href = data.authorization_url;
    } else {
      setLoading(false);
      alert("Could not start payment.\n" + (data?.error ?? ""));
    }
  }
  return (
    <button
      onClick={start}
      disabled={loading}
      className="mt-3 rounded-md bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 transition"
    >
      {loading ? "Redirecting..." : "Subscribe — ₦1,000/mo"}
    </button>
  );
}