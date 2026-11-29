import "server-only";
import { createPublicClient } from "@/lib/supabase/public-client";
import { getAllProducts } from "@/lib/catalog";
import { fetchCruises } from "@/lib/cruise-data";
import { fetchTours } from "@/lib/tour-data";
import { cruiseQuoteText, CRUISE_CATEGORY_LABEL } from "@/lib/cruise-types";
import { dayText, dm, flagOf, HOTLINE, isFull, todayVN, tourHead, upcoming } from "@/lib/tour-utils";
import { groupKeyOf } from "@/lib/hotel-group";
import { PRODUCT_TYPE_LABEL, type Product } from "@/lib/types";

// ---------------------------------------------------------------------------
// DANH MỤC GỬI KHÁCH CHO CRM VIVATRIP (Tin nhắn khách → 🏠 Sản phẩm)
// 4 loại: villa · resort (khách sạn + resort + homestay) · cruise (du thuyền) · tour (tour nước ngoài).
// Chỉ trả thông tin ĐÃ CÔNG KHAI trên các trang /products, /cruises, /tours — KHÔNG có giá, KHÔNG có đối tác / giá mua.
// ---------------------------------------------------------------------------
export type CrmCat = "villa" | "resort" | "cruise" | "tour";
export const CRM_CATS: CrmCat[] = ["villa", "resort", "cruise", "tour"];
export interface CrmCatalogItem { id: string; name: string; loc: string; sub: string; thumb: string | null }
export interface CrmItem { id: string; cat: CrmCat; name: string; images: string[]; text: string }

const TTL = 60_000;
const memo = new Map<CrmCat, { at: number; items: CrmCatalogItem[] }>();
const inflight = new Map<CrmCat, Promise<CrmCatalogItem[]>>();
const coll = new Intl.Collator("vi");

const join = (...a: (string | null | undefined | false)[]) => a.filter((x) => x && String(x).trim()).join(" · ");

export async function crmCatalog(cat: CrmCat): Promise<CrmCatalogItem[]> {
  const hit = memo.get(cat);
  if (hit && Date.now() - hit.at < TTL) return hit.items;
  // Nhiều máy CRM hỏi cùng lúc khi hết hạn → chỉ tải 1 lần
  let p = inflight.get(cat);
  if (!p) { p = loadCatalog(cat).finally(() => inflight.delete(cat)); inflight.set(cat, p); }
  return p;
}

async function loadCatalog(cat: CrmCat): Promise<CrmCatalogItem[]> {
  let items: CrmCatalogItem[] = [];
  if (cat === "villa" || cat === "resort") {
    const all = (await getAllProducts()).filter((p) => (cat === "villa" ? p.type === "villa" : p.type !== "villa"));
    // Resort / khách sạn: cùng 1 khách sạn ở nhiều đối tác → gộp 1 dòng (giống ô tìm nhanh /api/products/names), mở bên rẻ nhất
    const price = (p: Product) => (p.price_weekday ?? p.price ?? 1e12) as number;
    const groups = new Map<string, Product[]>();
    for (const p of all) { const k = cat === "villa" ? p.id : groupKeyOf(p); groups.set(k, [...(groups.get(k) ?? []), p]); }
    items = [...groups.values()].map((list) => {
      const p = [...list].sort((a, b) => price(a) - price(b))[0];
      return {
        id: p.id,
        name: p.product_name,
        loc: join(p.area, p.sub_region),
        sub: cat === "villa"
          ? join(p.bedrooms ? `${p.bedrooms}PN` : "", p.max_guests ? `${p.max_guests} khách` : p.standard_guests ? `${p.standard_guests} khách` : "", p.pool && "hồ bơi", p.near_beach && "sát biển")
          : join(PRODUCT_TYPE_LABEL[p.type], p.star ? `${p.star}⭐` : ""),
        thumb: p.thumbnail_url ?? list.find((x) => x.thumbnail_url)?.thumbnail_url ?? null,
      };
    });
  } else if (cat === "cruise") {
    const cs = await fetchCruises(createPublicClient(), { onlyActive: true });
    items = cs.map((c) => ({
      id: c.id,
      name: c.name,
      loc: "",
      sub: join(c.duration_label ?? CRUISE_CATEGORY_LABEL[c.category], c.star ? `${c.star}⭐` : "", c.cabin_count ? `${c.cabin_count} cabin` : ""),
      thumb: c.images[0]?.url ?? null,
    }));
  } else {
    const { tours, error } = await fetchTours(createPublicClient(), { lite: true, fromDate: todayVN() });
    if (error) throw new Error(error);
    items = tours.map((t) => ({
      id: t.id,
      name: `${flagOf(t)} ${t.name}`,
      loc: join(t.country, t.route_text),
      sub: join(t.days ? `${t.days}N${t.nights ?? t.days - 1}Đ` : "", t.from_city ? `từ ${t.from_city}` : "", t.airline),
      thumb: t.cover_url || t.images?.[0] || null,
    }));
  }
  items.sort((a, b) => coll.compare(a.name, b.name));
  if (items.length) memo.set(cat, { at: Date.now(), items }); // rỗng = có thể lỗi đọc DB → không nhớ
  return items;
}

/** Du thuyền / tour: ảnh + nội dung gửi khách (KHÔNG giá). Villa / resort: CRM dùng trang /products/<id> như cũ. */
export async function crmItem(cat: CrmCat, id: string): Promise<CrmItem | null> {
  const sb = createPublicClient();
  if (cat === "cruise") {
    const [c] = await fetchCruises(sb, { ids: [id], onlyActive: true });
    if (!c) return null;
    return { id, cat, name: c.name, images: c.images.map((x) => x.url).filter(Boolean), text: cruiseQuoteText(c) };
  }
  if (cat === "tour") {
    const { tours } = await fetchTours(sb, { ids: [id], fromDate: todayVN() });
    const t = tours[0];
    if (!t) return null;
    const ups = upcoming(t.departures, todayVN()).filter((d) => !isFull(d));
    const parts = [tourHead(t)];
    if (t.highlights?.length) parts.push("✨ ĐIỂM NHẤN\n" + t.highlights.map((h) => "✅ " + h).join("\n"));
    if (ups.length) parts.push("📅 Khởi hành: " + ups.slice(0, 10).map((d) => dm(d.depart_date)).join(", ") + (ups.length > 10 ? "…" : ""));
    if (t.itinerary?.length) parts.push("🗓️ LỊCH TRÌNH\n\n" + t.itinerary.map(dayText).join("\n\n"));
    if (t.includes?.length) parts.push("✔️ BAO GỒM\n" + t.includes.map((x) => "• " + x).join("\n"));
    parts.push(`☎️ ${HOTLINE}`);
    return { id, cat, name: t.name, images: (t.images ?? []).filter(Boolean), text: parts.join("\n\n") };
  }
  return null;
}
