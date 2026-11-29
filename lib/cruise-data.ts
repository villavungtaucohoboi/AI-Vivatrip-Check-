import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchAll } from "@/lib/fetch-all";
import type { Cruise, CruiseCabin, CruiseChildPrice, CruiseFile, CruiseImage, CruiseMeal } from "@/lib/cruise-types";

/** Lấy danh sách du thuyền kèm hạng cabin + file đính kèm (dùng chung cho trang Sale và Admin). */
export async function fetchCruises(supabase: SupabaseClient, opts: { onlyActive?: boolean; ids?: string[] } = {}): Promise<Cruise[]> {
  let q = supabase.from("cruises").select("*").order("category").order("sort_order").order("name");
  if (opts.onlyActive) q = q.eq("is_active", true);
  if (opts.ids) q = q.in("id", opts.ids);
  const { data: rows } = await q;
  const list = rows ?? [];
  if (list.length === 0) return [];

  const ids = list.map((c) => c.id as string);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- kiểu từng bảng ép ở dưới như cũ
  // Đọc ĐỦ theo trang (bảng ảnh / cabin có thể > 1.000 dòng — Supabase cắt im lặng)
  const all = (t: string, ord: string) => fetchAll<any>((a, b) => supabase.from(t).select("*").in("cruise_id", ids).order(ord).order("id").range(a, b));
  const [cabins, files, childs, imgs] = await Promise.all([
    all("cruise_cabins", "sort_order"),
    all("cruise_files", "created_at"),
    all("cruise_child_prices", "sort_order"),
    all("cruise_images", "sort_order"),
  ]);

  return list.map((c) => ({
    id: c.id,
    category: c.category,
    name: c.name,
    duration_label: c.duration_label,
    star: c.star,
    variant: c.variant ?? null,
    price_adult: Number(c.price_adult),
    price_child: Number(c.price_child),
    discount_percent: Number(c.discount_percent),
    meals: (Array.isArray(c.meals) ? c.meals : []) as CruiseMeal[],
    services: (Array.isArray(c.services) ? c.services : []) as string[],
    itinerary: c.itinerary ?? "",
    note: c.note,
    sort_order: c.sort_order,
    is_active: c.is_active,
    capacity: c.capacity ?? null,
    cabin_count: c.cabin_count ?? null,
    itinerary_url: c.itinerary_url ?? null,
    child_prices: ((childs ?? []) as (CruiseChildPrice & { cruise_id: string })[])
      .filter((x) => x.cruise_id === c.id)
      .map((x) => ({ id: x.id, age_label: x.age_label, age_from: x.age_from ?? null, age_to: x.age_to ?? null, price: Number(x.price) })),
    images: ((imgs ?? []) as (CruiseImage & { cruise_id: string })[])
      .filter((x) => x.cruise_id === c.id)
      .map((x) => ({ id: x.id, url: x.url })),
    cabins: ((cabins ?? []) as CruiseCabin[])
      .filter((x) => x.cruise_id === c.id)
      .map((x) => ({ ...x, price: Number(x.price) })),
    files: ((files ?? []) as CruiseFile[])
      .filter((f) => f.cruise_id === c.id)
      .map((f) => ({ ...f, file_size: Number(f.file_size) })),
  }));
}

export async function fetchCruiseById(supabase: SupabaseClient, id: string): Promise<Cruise | null> {
  // Chỉ tải đúng 1 du thuyền (trước đây tải cả kho rồi lọc)
  return (await fetchCruises(supabase, { ids: [id] }))[0] ?? null;
}
