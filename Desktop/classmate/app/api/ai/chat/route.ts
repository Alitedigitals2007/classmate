import { NextResponse } from "next/server";
import { z } from "zod";
import { chat, fallbackExplain, type ChatMessage } from "@/lib/ai";

const schema = z.object({
  topic: z.string().min(1).max(60),
  question: z.string().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      }),
    )
    .max(20)
    .optional(),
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

  const messages: ChatMessage[] = (parsed.data.history ?? []).map((m) => ({
    role: m.role,
    content: m.content,
  }));
  messages.push({ role: "user", content: parsed.data.question });

  const answer = await chat(messages, {
    system: `You are an AI tutor in a virtual lab. Topic: ${parsed.data.topic}. 
Explain clearly, show formulas when relevant, and end with one follow-up question.`,
  });

  if (answer) return NextResponse.json({ answer });
  return NextResponse.json({ answer: fallbackExplain(parsed.data.topic) });
}