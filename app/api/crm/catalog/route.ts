import { NextResponse } from "next/server";
import { CRM_CATS, crmCatalog, type CrmCat } from "@/lib/crm-catalog";

// CRM Vivatrip (Tin nhắn khách → 🏠 Sản phẩm): danh sách đầy đủ 1 loại để sale bấm chọn / gõ tìm ngay trên máy (không giá).
export async function GET(req: Request) {
  const cat = new URL(req.url).searchParams.get("cat") as CrmCat;
  if (!CRM_CATS.includes(cat)) return NextResponse.json({ error: "cat phải là villa | resort | cruise | tour" }, { status: 400 });
  try {
    const items = await crmCatalog(cat);
    return NextResponse.json({ cat, items }, { headers: { "Cache-Control": items.length ? "public, max-age=0, s-maxage=60, stale-while-revalidate=300" : "no-store" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Lỗi tải danh mục" }, { status: 500 });
  }
}
