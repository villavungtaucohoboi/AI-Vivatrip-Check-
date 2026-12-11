import { NextRequest, NextResponse } from "next/server";
import { extractJSON, searchWithGemini } from "@/lib/ai-text";

// Tra cứu thông tin điểm tham quan bằng Gemini + Google Search (Admin). Chỉ gợi ý — Admin xem lại rồi mới Lưu.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Out = { description?: string; highlights?: string[]; ticket_adult?: number | null; ticket_child?: number | null; ticket_note?: string; duration_note?: string };

export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => null)) as { name?: string; area?: string } | null;
  const name = (b?.name ?? "").trim().slice(0, 120);
  const area = (b?.area ?? "").trim().slice(0, 80);
  if (!name) return NextResponse.json({ error: "Nhập tên điểm tham quan trước" }, { status: 400 });
  const r = await searchWithGemini(
    `Tìm trên Google thông tin MỚI NHẤT về điểm tham quan "${name}"${area ? ` (khu vực ${area}, Việt Nam)` : " (Việt Nam)"} để làm báo giá tour cho đoàn khách.
Trả về DUY NHẤT 1 object JSON (không giải thích), tiếng Việt có dấu:
{"description": "2–3 câu giới thiệu hấp dẫn, đúng sự thật", "highlights": ["3–5 điểm nổi bật ngắn"], "ticket_adult": số tiền vé người lớn VND hoặc 0 nếu miễn phí hoặc null nếu không rõ, "ticket_child": số hoặc null, "ticket_note": "ghi rõ nguồn/năm của giá vé, vé gồm gì", "duration_note": "thời gian tham quan nên dành, VD 2–3 giờ"}`
  );
  if (!r.text) return NextResponse.json({ error: r.error }, { status: 502 });
  const j = extractJSON<Out>(r.text);
  if (!j) return NextResponse.json({ error: "Gemini trả kết quả không đọc được — thử lại" }, { status: 502 });
  const num = (v: unknown) => (typeof v === "number" && isFinite(v) && v >= 0 ? Math.round(v) : null);
  return NextResponse.json({
    info: {
      description: String(j.description ?? "").slice(0, 800),
      highlights: Array.isArray(j.highlights) ? j.highlights.map(String).slice(0, 6) : [],
      ticket_adult: num(j.ticket_adult),
      ticket_child: num(j.ticket_child),
      ticket_note: String(j.ticket_note ?? "").slice(0, 200),
      duration_note: String(j.duration_note ?? "").slice(0, 60),
    },
    sources: r.sources,
  });
}
