import { NextResponse } from "next/server";
import { crmItem, type CrmCat } from "@/lib/crm-catalog";

// CRM Vivatrip: ảnh + nội dung gửi khách (KHÔNG giá) của 1 du thuyền / tour / khách sạn – resort. Villa: CRM đọc /products/<id> như cũ.
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams, cat = sp.get("cat") as CrmCat, id = sp.get("id") ?? "";
  if (!["cruise", "tour", "resort"].includes(cat) || !/^[\w-]{1,64}$/.test(id)) return NextResponse.json({ error: "cat (cruise | tour | resort) và id không hợp lệ" }, { status: 400 });
  try {
    const it = await crmItem(cat, id);
    if (!it) return NextResponse.json({ error: "Không tìm thấy" }, { status: 404 });
    return NextResponse.json(it, { headers: { "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Lỗi tải" }, { status: 500 });
  }
}
