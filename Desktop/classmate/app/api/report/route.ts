import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { z } from "zod";

const schema = z.object({
  title: z.string().min(1).max(120),
  topic: z.string().min(1).max(60),
  data: z.record(z.string(), z.unknown()).optional(),
  notes: z.string().max(4000).optional(),
  results: z.string().max(4000).optional(),
  parameters: z.string().max(2000).optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  let parsed;
  try {
    parsed = schema.safeParse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const pdfDoc = await PDFDocument.create();
  const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const page = pdfDoc.addPage([595, 842]); // A4

  const lines: string[] = [];
  lines.push(`AI Virtual Lab Report`);
  lines.push(`Title: ${parsed.data.title}`);
  lines.push(`Topic: ${parsed.data.topic}`);
  lines.push(`Generated: ${new Date().toISOString().slice(0, 16)}`);
  lines.push(`User: ${session.user.email ?? session.user.name ?? "user"}`);
  lines.push("");

  if (parsed.data.parameters) {
    lines.push("Parameters:");
    for (const l of parsed.data.parameters.split("\n")) lines.push(`  ${l}`);
    lines.push("");
  }

  if (parsed.data.notes) {
    lines.push("Notes:");
    for (const l of parsed.data.notes.split("\n")) lines.push(`  ${l}`);
    lines.push("");
  }

  if (parsed.data.results) {
    lines.push("Results:");
    for (const l of parsed.data.results.split("\n")) lines.push(`  ${l}`);
    lines.push("");
  }

  let yStart = 780;
  const fontSize = 11;
  const lineHeight = 16;
  for (const line of lines) {
    const trimmed = line.slice(0, 100);
    pdfDoc.getPage(0).drawText(trimmed, {
      x: 50,
      y: yStart,
      size: fontSize,
      font: timesRoman,
      color: rgb(0, 0, 0),
    });
    yStart -= lineHeight;
    if (yStart < 50) {
      pdfDoc.addPage([595, 842]);
      yStart = 780;
    }
  }

  const pdfBytes = await pdfDoc.save();
  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="lab-report-${encodeURIComponent(parsed.data.topic)}.pdf"`,
    },
  });
}