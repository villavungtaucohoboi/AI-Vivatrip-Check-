// Tìm tour theo các điểm khách muốn đi (quét cả lịch trình từng ngày) — chạy trên server để trang /tours không phải tải toàn bộ lịch trình.
import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public-client";
import { norm, parseTourQuery } from "@/lib/tour-utils";
import type { TourDay } from "@/lib/tour-types";

type Row = { id: string; name: string; route_text: string | null; country: string; places: string[] | null; highlights: string[] | null; itinerary: TourDay[] | null };

// Bộ nhớ đệm trong 1 phiên máy chủ (60 giây) — đủ nhanh, không tốn truy vấn mỗi lần gõ
let cache: { at: number; rows: { id: string; hay: string }[] } | null = null;
async function hays() {
  if (cache && Date.now() - cache.at < 60_000) return cache.rows;
  const { data, error } = await createPublicClient().from("tours").select("id,name,route_text,country,places,highlights,itinerary").eq("hidden", false);
  if (error) throw new Error(error.message);
  const rows = ((data ?? []) as Row[]).map((t) => ({
    id: t.id,
    hay: norm(
      [t.name, t.route_text ?? "", t.country, ...(t.places ?? []), ...(t.highlights ?? []), ...(Array.isArray(t.itinerary) ? t.itinerary : []).flatMap((d) => [d.t, ...(d.items ?? [])])].join(" | ")
    ),
  }));
  cache = { at: Date.now(), rows };
  return rows;
}

export async function GET(req: Request) {
  const { terms } = parseTourQuery(new URL(req.url).searchParams.get("q") ?? "");
  if (!terms.length) return NextResponse.json({ terms, hits: {} });
  try {
    const hits: Record<string, boolean[]> = {};
    for (const r of await hays()) {
      const m = terms.map((term) => r.hay.includes(term));
      if (m.some(Boolean)) hits[r.id] = m;
    }
    return NextResponse.json({ terms, hits }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=60" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Lỗi tìm tour" }, { status: 500 });
  }
}
