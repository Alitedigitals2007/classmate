import { NextResponse } from "next/server";
import { z } from "zod";
import { chat, makePracticeQuestion } from "@/lib/ai";

const schema = z.object({
  topic: z.string().min(1).max(60),
});

export async function POST(req: Request) {
  let parsed;
  try {
    parsed = schema.safeParse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const systemPrompt = `You are an AI tutor. Generate ONE multiple-choice practice question about the lab topic "${parsed.data.topic}".
Respond ONLY with valid JSON of the form:
{"question":"...","choices":["A","B","C","D"],"answerIndex":0,"explanation":"..."}
Do not add any other text.`;

  const ai = await chat([{ role: "user", content: `Generate a question for ${parsed.data.topic}.` }], { system: systemPrompt });

  if (ai) {
    const m = ai.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        const obj = JSON.parse(m[0]);
        if (Array.isArray(obj.choices) && typeof obj.answerIndex === "number") {
          return NextResponse.json(obj);
        }
      } catch {
        // fall through
      }
    }
  }

  const fb = makePracticeQuestion(parsed.data.topic);
  return NextResponse.json({
    question: fb.question,
    choices: ["A", "B", "C", "D"],
    answerIndex: 0,
    explanation: fb.answer,
  });
}