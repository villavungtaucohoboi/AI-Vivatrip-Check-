// Phần nặng của 1 tour (lịch trình, bao gồm/không bao gồm, ảnh…) — trang /tours chỉ tải khi sale bấm vào tour.
import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public-client";
import { TOUR_DETAIL_COLS } from "@/lib/tour-data";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Sai mã tour" }, { status: 400 });
  const { data, error } = await createPublicClient().from("tours").select(TOUR_DETAIL_COLS).eq("id", id).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Không tìm thấy tour" }, { status: 404 });
  return NextResponse.json(data, { headers: { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=300" } });
}
