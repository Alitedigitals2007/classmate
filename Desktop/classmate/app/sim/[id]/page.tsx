"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, notFound } from "next/navigation";
import { sims, compute, type SimDef } from "@/lib/sims";

function SimCanvas({ id, params, scene }: { id: string; params: Record<string, number>; scene: Record<string, number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animId = useRef(0);
  const t0Ref = useRef(Date.now());

  useEffect(() => {
    t0Ref.current = Date.now();
  }, [id, params]);

  useEffect(() => {
    const loop = () => {
      const c = canvasRef.current;
      if (!c) return;
      const scale = devicePixelRatio;
      const W = c.parentElement?.clientWidth ?? 400;
      const H = (c.parentElement?.clientWidth ?? 400) * 0.625;
      c.width = W * scale;
      c.height = H * scale;
      const ctx = c.getContext("2d")!;
      ctx.save();
      ctx.scale(scale, scale);

      ctx.fillStyle = "#111113";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#27272a";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, H - 25);
      ctx.lineTo(W, H - 25);
      ctx.stroke();

      const t = (Date.now() - t0Ref.current) / 1000;

      switch (id) {
        case "projectile": {
          const vx = params.vx ?? 20;
          const vy0 = params.vy0 ?? 20;
          const g = params.g ?? 9.8;
          const x = vx * (t * 2);
          const yy = vy0 * (t * 2) - 0.5 * g * (t * 2) * (t * 2);
          const px = Math.max(15, Math.min(x * 4, W - 15));
          const py = Math.max(15, Math.min(H - 30 - (yy + 80) * 3, H - 15));
          ctx.fillStyle = "#818cf8";
          ctx.beginPath();
          ctx.arc(px, py, 8, 0, 2 * Math.PI);
          ctx.fill();
          break;
        }
        case "shm": {
          const cx = W / 2;
          const amplitudePx = (params.amplitude ?? 1) * 40;
          const omega = (scene as Record<string, number>).omega ?? 1;
          const xOff = amplitudePx * Math.cos(omega * t);
          ctx.strokeStyle = "#a1a1aa";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx - 80, 40);
          ctx.lineTo(cx + xOff, 40);
          ctx.moveTo(cx + xOff, 40);
          ctx.lineTo(cx + xOff, H - 90);
          ctx.stroke();
          ctx.fillStyle = "#818cf8";
          ctx.beginPath();
          ctx.arc(cx + xOff, H - 90, 16, 0, 2 * Math.PI);
          ctx.fill();
          break;
        }
        case "pendulum": {
          const cx = W / 2, cy = 60;
          const L = (params.length ?? 1) * 60;
          const omega = (scene as Record<string, number>).omega ?? 0.5;
          const angle = ((params.angle0 ?? 20) * (Math.PI / 180)) * Math.cos(omega * t);
          const bx = cx + L * Math.sin(angle);
          const by = cy + L * Math.cos(angle);
          ctx.strokeStyle = "#a1a1aa";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(bx, by);
          ctx.stroke();
          ctx.fillStyle = "#818cf8";
          ctx.beginPath();
          ctx.arc(bx, by, 14, 0, 2 * Math.PI);
          ctx.fill();
          break;
        }
        case "waves": {
          const y0 = H / 2;
          const k = (scene as Record<string, number>).k ?? 1;
          const amplitudePx = (params.amplitude ?? 1) * 30;
          const omega = (scene as Record<string, number>).omega ?? 1;
          ctx.strokeStyle = "#818cf8";
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 2) {
            const yy = y0 + amplitudePx * Math.sin(k * x - omega * t);
            if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
          }
          ctx.stroke();
          break;
        }
      }

      ctx.restore();
      animId.current = requestAnimationFrame(loop);
    };

    animId.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId.current);
  }, [id, params, scene]);

  return <canvas ref={canvasRef} className="w-full rounded-lg border border-zinc-800" style={{ aspectRatio: "16/10" }} />;
}

export default function SimPage() {
  const { id } = useParams<{ id: string }>();
  const sim = sims.find((s) => s.id === id);
  if (!sim) notFound();

  const title = sim!.title;
  const simParams = sim!.params;
  const category = sim!.category;
  const formulaKey = sim!.formulaKey;
  const simId = sim!.id;

  const [vals, setVals] = useState<Record<string, number>>(
    Object.fromEntries(simParams.map((p) => [p.key, p.default])),
  );
  const results = compute(id, vals);

  const [chatOpen, setChatOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [aiMsg, setAiMsg] = useState("");
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [quiz, setQuiz] = useState<{ question: string; choices: string[]; answerIndex: number; explanation: string } | null>(null);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);

  async function askAi() {
    if (!aiMsg.trim()) return;
    setLoadingAi(true);
    const res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: title, question: aiMsg, history: messages }),
    });
    const data = await res.json();
    if (data.answer) {
      setMessages((p) => [...p, { role: "user", content: aiMsg }, { role: "assistant", content: data.answer }]);
    }
    setAiMsg("");
    setLoadingAi(false);
  }

  async function generateQuiz() {
    setQuizAnswer(null);
    const res = await fetch("/api/quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: title }) });
    const data = await res.json();
    setQuiz(data);
    setQuizOpen(true);
  }

  async function downloadReport() {
    setReportLoading(true);
    const res = await fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `${title} Lab Report`,
        topic: title,
        parameters: simParams.map((p) => `${p.label}: ${vals[p.key]} ${p.unit}`).join("\n"),
        results: Object.entries(results)
          .map(([k, v]) => `${k}: ${typeof v === "number" ? v.toFixed(4) : String(v)}`)
          .join("\n"),
      }),
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lab-report-${simId}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
    setReportLoading(false);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Canvas */}
        <div>
          <SimCanvas id={simId} params={vals} scene={results} />
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
            {simParams.map((p) => (
              <div key={p.key}>
                <label className="flex justify-between text-xs text-zinc-400 mb-1">
                  <span>{p.label}</span>
                  <span className="font-mono">{vals[p.key] ?? p.default}{p.unit}</span>
                </label>
                <input
                  type="range"
                  min={p.min} max={p.max} step={p.step}
                  value={vals[p.key] ?? p.default}
                  onChange={(e) => setVals((prev) => ({ ...prev, [p.key]: +e.target.value }))}
                  className="w-full accent-indigo-500"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
            <h3 className="font-semibold text-sm mb-2">Results</h3>
            <p className="text-xs text-zinc-400 mb-2">{category} — {formulaKey}</p>
            {Object.entries(results).map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm py-0.5">
                <span className="text-zinc-400">{k}</span>
                <span className="font-mono text-indigo-300">{typeof v === "number" ? v.toFixed(4) : String(v)}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <button onClick={() => setChatOpen((v) => !v)} className="w-full rounded-md border border-zinc-700 bg-zinc-900 py-2 text-sm hover:bg-zinc-800 transition">💬 AI Tutor</button>
            <button onClick={generateQuiz} className="w-full rounded-md border border-zinc-700 bg-zinc-900 py-2 text-sm hover:bg-zinc-800 transition">📝 Quiz</button>
            <button onClick={downloadReport} disabled={reportLoading} className="w-full rounded-md bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60 transition">
              {reportLoading ? "Generating..." : "📄 Download Report"}
            </button>
          </div>
        </div>
      </div>

      {/* AI Chat Panel */}
      {chatOpen && (
        <div className="mt-6 rounded-lg border border-zinc-700 bg-zinc-900 p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold">AI Tutor</h3>
            <button onClick={() => setChatOpen(false)} className="text-xs text-zinc-500">close</button>
          </div>
          <div className="max-h-64 overflow-y-auto space-y-3 mb-4">
            {messages.map((m, i) => (
              <div key={i} className={`text-sm ${m.role === "user" ? "text-zinc-300" : "text-indigo-300"}`}>
                <p className="font-medium text-xs text-zinc-500">{m.role === "user" ? "You" : "Tutor"}</p>
                <p>{m.content}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={aiMsg} onChange={(e) => setAiMsg(e.target.value)} onKeyDown={(e) => e.key === "Enter" && askAi()} placeholder="Ask about this simulation..." className="flex-1 rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
            <button onClick={askAi} disabled={loadingAi} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{loadingAi ? "..." : "Send"}</button>
          </div>
        </div>
      )}

      {/* Quiz Panel */}
      {quizOpen && quiz && (
        <div className="mt-6 rounded-lg border border-zinc-700 bg-zinc-900 p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Practice Quiz</h3>
            <button onClick={() => setQuizOpen(false)} className="text-xs text-zinc-500">close</button>
          </div>
          <p className="mb-4 text-sm">{quiz.question}</p>
          <div className="space-y-2">
            {quiz.choices.map((c, i) => (
              <button
                key={i}
                onClick={() => setQuizAnswer(i)}
                className={`w-full text-left rounded-md border px-3 py-2 text-sm transition-colors ${
                  quizAnswer === null
                    ? "border-zinc-700 hover:border-indigo-500"
                    : quizAnswer === i
                    ? i === quiz.answerIndex ? "border-green-500 bg-green-950 text-green-300" : "border-red-500 bg-red-950 text-red-300"
                    : i === quiz.answerIndex ? "border-green-600" : "border-zinc-700"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          {quizAnswer !== null && <p className="mt-3 text-sm text-zinc-400">{quiz.explanation}</p>}
        </div>
      )}
    </div>
  );
}