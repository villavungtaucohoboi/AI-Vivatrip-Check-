import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { createServiceClient as createClient } from "@/lib/supabase/service"; // ghi bằng khoá máy chủ (RLS chặn ghi công khai)
import type { ImportRow } from "@/lib/types";
import { titleCaseName } from "@/lib/name-case";
import { normalizeAreaName } from "@/lib/normalize-area";
import { isAdminSession } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  if (!(await isAdminSession())) return NextResponse.json({ error: "Chưa đăng nhập Admin" }, { status: 401 });
  const { rows }: { rows: ImportRow[] } = await req.json().catch(() => ({ rows: [] }));

  if (!Array.isArray(rows) || rows.length === 0) {
    return NextResponse.json({ error: "Không có dòng dữ liệu hợp lệ để import" }, { status: 400 });
  }

  const supabase = await createClient();

  const payload = rows.map((r) => ({
    product_code: r.product_code,
    product_name: titleCaseName(r.product_name),
    type: r.type,
    area: normalizeAreaName(r.area),
    sub_region: r.sub_region?.trim() ? normalizeAreaName(r.sub_region) : null,
    address: r.address ?? null,
    bedrooms: r.bedrooms ?? null,
    beds: r.beds ?? null,
    standard_guests: r.standard_guests ?? null,
    max_guests: r.max_guests ?? null,
    price: r.type === "hotel" ? r.price ?? null : r.price_weekday ?? null,
    price_weekday: r.type === "hotel" ? null : r.price_weekday ?? null,
    price_friday_sunday: r.type === "hotel" ? null : r.price_friday_sunday ?? null,
    price_saturday_holiday: r.type === "hotel" ? null : r.price_saturday_holiday ?? null,
    discount_scheme: r.type === "hotel" ? "uniform" : (r.discount_scheme as "uniform" | "by_day_type") || "uniform",
    discount_type: r.type === "hotel" ? "percent" : (r.discount_type as "percent" | "amount") || "percent",
    discount_value: r.type === "hotel" ? 0 : r.discount_value ?? 0,
    discount_weekday_type:
      r.type === "hotel" ? "percent" : (r.discount_weekday_type as "percent" | "amount") || "percent",
    discount_weekday_value: r.type === "hotel" ? 0 : r.discount_weekday_value ?? 0,
    discount_friday_sunday_type:
      r.type === "hotel" ? "percent" : (r.discount_friday_sunday_type as "percent" | "amount") || "percent",
    discount_friday_sunday_value: r.type === "hotel" ? 0 : r.discount_friday_sunday_value ?? 0,
    discount_saturday_holiday_type:
      r.type === "hotel" ? "percent" : (r.discount_saturday_holiday_type as "percent" | "amount") || "percent",
    discount_saturday_holiday_value: r.type === "hotel" ? 0 : r.discount_saturday_holiday_value ?? 0,
    pool: !!r.pool,
    near_beach: !!r.near_beach,
    sea_view: !!r.sea_view,
    near_lake: !!r.near_lake,
    karaoke: !!r.karaoke,
    bbq: !!r.bbq,
    pickleball: !!r.pickleball,
    note: r.note ?? null,
  }));

  const { error } = await supabase.from("products").upsert(payload, { onConflict: "product_code" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/admin/products");
  revalidatePath("/search");
  revalidateTag("products");

  return NextResponse.json({ ok: true, processed: payload.length });
}
