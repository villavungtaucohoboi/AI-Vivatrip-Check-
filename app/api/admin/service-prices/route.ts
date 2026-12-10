import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_SERVICE_PRICES } from "@/lib/ai-quote";
import { sanitizeServicePrices } from "@/lib/attraction-sanitize";
import { createServiceClient } from "@/lib/supabase/service";

// "Bảng giá dịch vụ tham khảo" (giá thu về nội bộ cho báo giá AI) — chỉ Admin, bảng khoá RLS.
export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest) {
  const rows = sanitizeServicePrices(await req.json().catch(() => null), new Set(DEFAULT_SERVICE_PRICES.map((r) => r.key)));
  if (!rows.length) return NextResponse.json({ error: "Không có dòng hợp lệ." }, { status: 400 });
  const sort = new Map(DEFAULT_SERVICE_PRICES.map((r) => [r.key, r]));
  const now = new Date().toISOString();
  const { error } = await createServiceClient()
    .from("quote_service_prices")
    .upsert(rows.map((r) => ({ ...r, grp: sort.get(r.key)?.grp ?? "Khác", sort: sort.get(r.key)?.sort ?? 0, updated_at: now })), { onConflict: "key" });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
