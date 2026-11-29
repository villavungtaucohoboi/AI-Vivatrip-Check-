import type { SupabaseClient } from "@supabase/supabase-js";
import type { Tour, TourDeparture, TourWithDeps } from "@/lib/tour-types";

/** Cột nặng (lịch trình, bao gồm…) — danh sách /tours KHÔNG tải, bấm vào tour mới tải qua /api/tours/[id] */
export const TOUR_DETAIL_COLS = "itinerary,includes,excludes,visa_notes,sale_terms,images,image_captions,image_credits";
const DEP_LITE_COLS: string = "tour_id,depart_date,adult,old_adult,child,infant,com,seats,sold,tag";
const LITE_COLS =
  "id,code,name,country,from_city,days,nights,airline,flights,route_text,places,highlights,partner,partner_file,source_link,group_label,cover_url,images,single_usd,tips_usd,visa_discount,route_key,hidden,updated_at";

/** Tải tour + ngày khởi hành. fromDate: chỉ lấy ngày SAU ngày này (ngày đã qua tự ẩn). lite: bỏ cột nặng (để trống). */
export async function fetchTours(
  supabase: SupabaseClient,
  opts: { includeHidden?: boolean; fromDate?: string; lite?: boolean; ids?: string[] } = {}
): Promise<{ tours: TourWithDeps[]; error?: string }> {
  let q = supabase.from("tours").select(opts.lite ? LITE_COLS : "*").order("country").order("name");
  if (!opts.includeHidden) q = q.eq("hidden", false);
  if (opts.ids) q = q.in("id", opts.ids);
  const { data: tours, error } = (await q) as unknown as { data: Tour[] | null; error: { message: string } | null };
  if (error) return { tours: [], error: /does not exist|schema cache/i.test(error.message) ? "Chưa chạy SQL 0030_tours.sql trên Supabase." : error.message };
  const ids = (tours ?? []).map((t) => t.id as string);
  const deps: TourDeparture[] = [];
  // Supabase trả tối đa 1.000 dòng/lần → lấy theo nhóm tour nhỏ + phân trang, chạy song song, không mất ngày nào.
  const PAGE = 1000;
  const loadGroup = async (group: string[]) => {
    const out: TourDeparture[] = [];
    for (let from = 0; ; from += PAGE) {
      // lite: bỏ id/created_at… (mỗi ngày khởi hành bớt ~100 byte × ~2.800 ngày)
      let dq = supabase
        .from("tour_departures")
        .select(opts.lite ? DEP_LITE_COLS : "*")
        .in("tour_id", group)
        .order("depart_date")
        .order("id");
      if (opts.fromDate) dq = dq.gt("depart_date", opts.fromDate);
      const { data, error: e } = await dq.range(from, from + PAGE - 1);
      if (e) throw new Error(e.message);
      out.push(...((data ?? []) as unknown as TourDeparture[]));
      if (!data || data.length < PAGE) break;
    }
    return out;
  };
  const groups: string[][] = [];
  for (let i = 0; i < ids.length; i += 60) groups.push(ids.slice(i, i + 60));
  try {
    for (const part of await Promise.all(groups.map(loadGroup))) deps.push(...part);
  } catch (e) {
    return { tours: [], error: e instanceof Error ? e.message : "Lỗi tải ngày khởi hành" };
  }
  const by = new Map<string, TourDeparture[]>();
  for (const d of deps) {
    const { tour_id, ...rest } = d;
    const row = opts.lite ? rest : d;
    by.set(tour_id!, [...(by.get(tour_id!) ?? []), { ...row, depart_date: String(d.depart_date).slice(0, 10) }]);
  }
  return {
    tours: ((tours ?? []) as Tour[]).map((t) => ({
      ...t,
      places: t.places ?? [],
      highlights: t.highlights ?? [],
      images: t.images ?? [],
      image_credits: t.image_credits ?? [],
      image_captions: t.image_captions ?? [],
      itinerary: Array.isArray(t.itinerary) ? t.itinerary : [],
      includes: t.includes ?? [],
      excludes: t.excludes ?? [],
      visa_notes: t.visa_notes ?? [],
      sale_terms: t.sale_terms ?? [],
      departures: by.get(t.id) ?? [],
    })),
  };
}
