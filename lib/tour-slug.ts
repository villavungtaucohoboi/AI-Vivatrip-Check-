import "server-only";
import { createPublicClient } from "@/lib/supabase/public-client";
import { fetchAll } from "@/lib/fetch-all";
import type { Tour, TourDeparture, TourWithDeps } from "@/lib/tour-types";
import { todayVN } from "@/lib/tour-utils";
import { slugBase, slugFor, type LtLite } from "@/lib/tour-slug-core";

export { slugBase, slugFor };

// LINK LỊCH TRÌNH GỬI KHÁCH: /lt/<tên-tour>-<N>n<Đ>d — vd "dubai-6n5d".
// Trùng tên (nhiều tour cùng tên + số ngày) → thêm 6 ký tự đầu mã tour: "dubai-6n5d-dda9d6" (link không bao giờ nhầm tour).

type Lite = LtLite;

let memo: { at: number; list: Lite[] } | null = null;
export async function liteTours(): Promise<Lite[]> {
  if (memo && Date.now() - memo.at < 60_000) return memo.list;
  const sb = createPublicClient();
  const list = await fetchAll<Lite>((a, b) => sb.from("tours").select("id,name,country,days,nights,from_city").eq("hidden", false).order("country").order("name").order("id").range(a, b));
  memo = { at: Date.now(), list };
  return list;
}

/** Tìm tour theo link. Trả 1 tour, hoặc danh sách để chọn khi tên gọn bị trùng (tour mới thêm sau khi đã gửi link). */
export async function findBySlug(slug: string): Promise<{ one?: Lite; many?: Lite[] }> {
  const all = await liteTours();
  const m = slug.match(/^(.*)-([0-9a-f]{6})$/);
  if (m) {
    const hit = all.find((t) => t.id.startsWith(m[2]) && slugBase(t) === m[1]);
    if (hit) return { one: hit };
  }
  const same = all.filter((t) => slugBase(t) === slug);
  if (same.length === 1) return { one: same[0] };
  if (same.length > 1) return { many: same };
  return {};
}

/** Đủ dữ liệu 1 tour để in lịch trình (ngày khởi hành sau hôm nay) */
export async function loadTourFull(id: string): Promise<TourWithDeps | null> {
  const sb = createPublicClient();
  const { data: t } = await sb.from("tours").select("*").eq("id", id).eq("hidden", false).maybeSingle();
  if (!t) return null;
  const { data: deps } = await sb.from("tour_departures").select("*").eq("tour_id", id).gt("depart_date", todayVN()).order("depart_date").limit(500);
  const x = t as Tour;
  return {
    ...x,
    places: x.places ?? [],
    highlights: x.highlights ?? [],
    images: x.images ?? [],
    image_credits: x.image_credits ?? [],
    image_captions: x.image_captions ?? [],
    itinerary: Array.isArray(x.itinerary) ? x.itinerary : [],
    includes: x.includes ?? [],
    excludes: x.excludes ?? [],
    visa_notes: x.visa_notes ?? [],
    sale_terms: [],
    departures: ((deps ?? []) as TourDeparture[]).map((d) => ({ ...d, depart_date: String(d.depart_date).slice(0, 10) })),
  };
}
