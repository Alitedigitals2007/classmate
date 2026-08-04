const secret = process.env.PAYSTACK_SECRET_KEY;
const base = "https://api.paystack.co";

async function payUrlPost(path: string, body: unknown) {
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message ?? `paystack ${res.status}`);
  return data;
}

export async function initializeSubscription(
  email: string,
  amountKobo: number,
  userId: string,
): Promise<{ authorization_url: string; reference: string } | null> {
  try {
    const data = await payUrlPost("/transaction/initialize", {
      email,
      amount: amountKobo,
      currency: "NGN",
      plan: process.env.PAYSTACK_PLAN_CODE ?? undefined,
      reference: `ai-lab-${userId}-${Date.now()}`,
      metadata: { userId },
    });
    return data?.data ? { authorization_url: data.data.authorization_url, reference: data.data.reference } : null;
  } catch (err) {
    console.error("paystack init failed:", err);
    return null;
  }
}

export async function verifyTransaction(reference: string) {
  const res = await fetch(`${base}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
  });
  return res.ok ? res.json() : null;
}