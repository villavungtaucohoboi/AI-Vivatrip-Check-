import { NextRequest, NextResponse } from "next/server";
import { buildImagePrompt, generateImage, type AIImageStyle } from "@/lib/ai-image";

// Vẽ ảnh minh hoạ bằng ChatGPT (Sale/Admin — /api/quotes/* đã khoá bằng middleware).
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => null)) as { subject?: unknown; style?: unknown; extra?: unknown; folder?: unknown } | null;
  const subject = typeof b?.subject === "string" ? b.subject.trim() : "";
  if (subject.length < 2) return NextResponse.json({ error: "Thiếu nội dung cần vẽ" }, { status: 400 });
  const style: AIImageStyle = b?.style === "cover" ? "cover" : "photo";
  const extra = typeof b?.extra === "string" ? b.extra : "";
  const folder = typeof b?.folder === "string" && b.folder.trim() ? b.folder : "quote";
  const r = await generateImage(buildImagePrompt(subject, style, extra), folder);
  if (!r.url) return NextResponse.json({ error: r.error }, { status: 502 });
  return NextResponse.json({ url: r.url });
}
