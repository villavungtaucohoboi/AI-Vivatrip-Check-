import { NextRequest, NextResponse } from "next/server";
import { sanitizeAiRequest } from "@/lib/ai-quote";
import { generateAiQuote } from "@/lib/ai-quote-server";
import { insertQuote, nowVN } from "@/lib/quote-db";

// TẠO BÁO GIÁ BẰNG AI (chỉ Sale — /api/quotes/* đã được middleware khoá bằng mật khẩu sale / phiên Admin).
// Giá luôn do code tính (giá thu về + lợi nhuận sale nhập); AI chỉ chọn phương án + viết lịch trình.
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  const s = sanitizeAiRequest(await req.json().catch(() => null));
  if (!s.ok) return NextResponse.json({ error: s.error }, { status: 400 });
  try {
    const today = nowVN().toISOString().slice(0, 10);
    const r = await generateAiQuote(s.value, today);
    const saved = await insertQuote(r.quote);
    if ("error" in saved) return NextResponse.json({ error: saved.error }, { status: 500 });
    return NextResponse.json({ quote: saved.quote, usedAI: r.usedAI, aiError: r.aiError, candidateCount: r.candidateCount });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Lỗi tạo báo giá" }, { status: 500 });
  }
}
