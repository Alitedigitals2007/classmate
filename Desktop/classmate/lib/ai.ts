export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/**
 * Provider-agnostic AI client. Works with any OpenAI-compatible endpoint:
 * Cerebras (api.cerebras.ai/v1), OpenRouter, Groq, OpenAI, etc.
 * Configured entirely through env vars:
 *   AI_PROVIDER, AI_API_KEY, AI_BASE_URL, AI_MODEL
 */
export async function chat(messages: ChatMessage[], opts?: { system?: string }) {
  const apiKey = process.env.AI_API_KEY;
  const baseUrl = process.env.AI_BASE_URL ?? "https://api.cerebras.ai/v1";
  const model = process.env.AI_MODEL ?? "llama-3.3-70b";

  if (!apiKey) return null;

  const system =
    opts?.system ??
    `You are an AI tutor for a virtual science laboratory.
Help students understand physics, chemistry, biology and math simulations.
Explain step by step, use plain language, and ask one follow-up question at the end.
Keep answers under 250 words unless asked for derivation.`;

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: system }, ...messages],
        temperature: 0.6,
        max_tokens: 800,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      console.error("AI provider error:", res.status, await res.text());
      return null;
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === "string" && content.trim() ? content : null;
  } catch (err) {
    console.error("AI request failed:", err);
    return null;
  }
}

/** Rule-based fallback explanations when no AI key is configured. */
export function fallbackExplain(topic: string): string {
  const map: Record<string, string> = {
    projectile:
      "Projectile motion separates into horizontal (constant speed) and vertical (gravity) parts. Range R = v²sin(2θ)/g. Max height h = v²sin²(θ)/(2g).",
    shm: "Simple harmonic motion: F = -kx, so acceleration a = -(k/m)x. Position x(t) = A cos(ωt + φ) with ω = √(k/m).",
    pendulum:
      "For small angles, a simple pendulum is SHM with ω = √(g/L). Period T = 2π√(L/g), independent of mass.",
    ohm: "Ohm's law: V = IR. Series resistors add: R_s = R1 + R2. Parallel: 1/R_p = 1/R1 + 1/R2.",
    wave: "Wave speed v = fλ. Tension and mass density control speed on a string: v = √(T/μ).",
    lens: "Thin lens: 1/f = 1/u + 1/v. Magnification m = -v/u.",
    default:
      "Try adjusting the simulation controls and watch how the graphs respond. Change one variable at a time to isolate its effect.",
  };
  return map[topic] ?? map.default;
}

export function makePracticeQuestion(topic: string): {
  question: string;
  answer: string;
} {
  const q: Record<string, { question: string; answer: string }> = {
    projectile: {
      question: "A ball is launched at 20 m/s at 30°. What is its time of flight? (g = 10 m/s²)",
      answer: "t = 2v sinθ / g = 2(20)(0.5)/10 = 2 s",
    },
    shm: {
      question: "A mass on a spring has period 2 s. What is angular frequency ω?",
      answer: "ω = 2π/T = 2π/2 = π ≈ 3.14 rad/s",
    },
    pendulum: {
      question: "A pendulum has length 1 m. What's its period? (g = 10 m/s², π ≈ 3.14)",
      answer: "T = 2π√(L/g) = 2π√(0.1) ≈ 1.99 s",
    },
    ohm: {
      question: "Three 6Ω resistors in parallel: total resistance?",
      answer: "1/R = 1/6+1/6+1/6 = 0.5 → R = 2 Ω",
    },
    wave: {
      question: "A wave has λ = 2 m and f = 50 Hz. Speed?",
      answer: "v = λf = 100 m/s",
    },
    optics: {
      question: "Object at 30 cm from lens f = 10 cm. Image distance?",
      answer: "1/v = 1/10 − 1/30 → v = 15 cm",
    },
  };
  return q[topic] ?? { question: "What parameter most affects this behavior?", answer: "Test by changing variables one at a time." };
}