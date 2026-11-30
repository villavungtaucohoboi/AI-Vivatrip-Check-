import { NextResponse } from "next/server";
import { crmPrice, type CrmPriceCat } from "@/lib/crm-catalog";

// CRM Vivatrip: bảng giá BÁN để sale xem ngay dưới nội dung gửi khách (không gửi khách). cat = product (villa / resort) | cruise | tour
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  const cat = u.get("cat") as CrmPriceCat, id = u.get("id") ?? "";
  if (!["product", "cruise", "tour"].includes(cat) || !/^[\w-]{1,64}$/.test(id)) return NextResponse.json({ error: "Tham số không hợp lệ" }, { status: 400 });
  try {
    const p = await crmPrice(cat, id);
    if (!p) return NextResponse.json({ error: "Không thấy sản phẩm" }, { status: 404 });
    return NextResponse.json(p, { headers: { "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Lỗi tải giá" }, { status: 500 });
  }
}
