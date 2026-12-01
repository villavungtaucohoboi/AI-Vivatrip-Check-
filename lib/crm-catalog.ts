import "server-only";
import { createPublicClient } from "@/lib/supabase/public-client";
import { getAllProducts, getAllRates } from "@/lib/catalog";
import { fetchCruises } from "@/lib/cruise-data";
import { fetchTours } from "@/lib/tour-data";
import { cruiseQuoteText, CRUISE_CATEGORY_LABEL, priceAfterPercent } from "@/lib/cruise-types";
import { dm, flagOf, HOTLINE, isFull, kk, left, minFrom, todayVN, tourHead, upcoming, vnd, WD, weekday } from "@/lib/tour-utils";
import { calculateDiscount, getDiscountForTier, TIER_LABEL } from "@/lib/pricing";
import { getPeriods, minRatePrice, priceColumns, slotPrice } from "@/lib/resort-pricing";
import { groupKeyOf } from "@/lib/hotel-group";
import { resortQuoteText } from "@/lib/resort-text";
import { attractionsOf } from "@/lib/tour-pdf-layout";
import { liteTours, slugFor } from "@/lib/tour-slug";
import { fetchAll } from "@/lib/fetch-all";
import { transportOf } from "@/lib/tour-transport";
import { PRODUCT_TYPE_LABEL, type HotelRate, type PriceTier, type Product } from "@/lib/types";

// ---------------------------------------------------------------------------
// DANH MỤC GỬI KHÁCH CHO CRM VIVATRIP (Tin nhắn khách → 🏠 Sản phẩm)
// 4 loại: villa · resort (khách sạn + resort + homestay) · cruise (du thuyền) · tour (tour nước ngoài).
// Chỉ trả thông tin ĐÃ CÔNG KHAI trên các trang /products, /cruises, /tours: giá BÁN thấp nhất (để sale xem / sắp xếp, CRM không gửi khách) — KHÔNG có đối tác / giá mua.
// ---------------------------------------------------------------------------
export type CrmCat = "villa" | "resort" | "cruise" | "tour";
export const CRM_CATS: CrmCat[] = ["villa", "resort", "cruise", "tour"];
export interface CrmCatalogItem { id: string; name: string; loc: string; sub: string; thumb: string | null; /** du thuyền: day | night (lọc Trong ngày / Qua đêm) */ grp?: string; /** giá bán thấp nhất (đ) — CHỈ để sale xem / sắp xếp trong CRM, không gửi khách */ price?: number | null; /** tour: ngày khởi hành còn chỗ "18/12, 25/12…" */ dates?: string; /** tour: các tháng có ngày khởi hành còn chỗ "2026-12" */ months?: string[]; /** tour: phương tiện chính — plane | bus | train (đoán từ hãng bay, tên, tuyến, lịch trình ngày 1) */ tr?: string[] }
export interface CrmItem { id: string; cat: CrmCat; name: string; images: string[]; text: string; /** tour: link lịch trình gửi khách (baogia.vivatrip.vn/lt/…) */ link?: string }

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
    const rateBy = new Map<string, HotelRate[]>();
    if (cat === "resort") for (const r of await getAllRates()) rateBy.set(r.product_id, [...(rateBy.get(r.product_id) ?? []), r]);
    const sellFrom = (p: Product): number | null => {
      if (p.type === "villa") {
        const v = TIERS.map(({ tier, col }) => { const b = p[col] as number | null; if (b == null) return null; const d = getDiscountForTier(p, tier); return calculateDiscount(b, d.type, d.value).finalPrice; }).filter((x): x is number => x != null && x > 0);
        return v.length ? Math.min(...v) : p.price || null;
      }
      const v = (rateBy.get(p.id) ?? []).map((r) => minRatePrice(r, p)).filter((x): x is number => x != null && x > 0);
      return v.length ? Math.min(...v) : p.price || null;
    };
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
        price: sellFrom(p),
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
      grp: c.category,
      price: (() => { const v = [c.price_adult, ...c.cabins.map((x) => x.price)].filter((x) => x > 0).map((x) => priceAfterPercent(x, c.discount_percent)); return v.length ? Math.min(...v) : null; })(),
    }));
  } else {
    const sb2 = createPublicClient();
    const [{ tours, error }, day1] = await Promise.all([
      fetchTours(sb2, { lite: true, fromDate: todayVN() }),
      fetchAll<{ id: string; d1: unknown }>((a, b) => sb2.from("tours").select("id, d1:itinerary->0").eq("hidden", false).order("id").range(a, b)).catch(() => []),
    ]);
    if (error) throw new Error(error);
    const D1 = new Map(day1.map((x) => [x.id, JSON.stringify(x.d1 ?? "")]));
    items = tours.map((t) => ({
      id: t.id,
      name: `${flagOf(t)} ${t.name}`,
      loc: join(t.country, t.route_text),
      sub: join(t.days ? `${t.days}N${t.nights ?? t.days - 1}Đ` : "", t.from_city ? `từ ${t.from_city}` : "", t.airline),
      thumb: t.cover_url || t.images?.[0] || null,
      price: minFrom(t.departures, todayVN()),
      dates: (() => { const u = upcoming(t.departures, todayVN()).filter((d) => !isFull(d)); return u.slice(0, 8).map((d) => dm(d.depart_date)).join(", ") + (u.length > 8 ? "…" : ""); })(),
      tr: transportOf(t, D1.get(t.id) ?? ""),
      months: [...new Set(upcoming(t.departures, todayVN()).filter((d) => !isFull(d)).map((d) => d.depart_date.slice(0, 7)))], // CRM lọc theo tháng khởi hành (đủ, không cắt)
    }));
  }
  items.sort((a, b) => coll.compare(a.name, b.name));
  if (items.length) memo.set(cat, { at: Date.now(), items }); // rỗng = có thể lỗi đọc DB → không nhớ
  return items;
}

/** Du thuyền / tour: ảnh + nội dung gửi khách (KHÔNG giá). Villa / resort: CRM dùng trang /products/<id> như cũ. */
export async function crmItem(cat: CrmCat, id: string): Promise<CrmItem | null> {
  const sb = createPublicClient();
  if (cat === "resort") {
    // 1/12: khách sạn / resort / homestay — ĐÚNG đoạn "mô tả gửi khách" (không giá) như nút copy trên web Check (resortQuoteText, có phần mô tả)
    const p = (await getAllProducts()).find((x) => x.id === id && x.type !== "villa");
    if (!p) return null;
    const rates = (await getAllRates()).filter((r) => r.product_id === id);
    const { data: imgs } = await sb.from("product_images").select("image_url, sort_order").eq("product_id", id).order("sort_order");
    const images = [...new Set([...(imgs ?? []).map((x) => x.image_url as string), p.thumbnail_url ?? ""].filter(Boolean))];
    return { id, cat, name: p.product_name, images, text: resortQuoteText(p, rates) };
  }
  if (cat === "cruise") {
    const [c] = await fetchCruises(sb, { ids: [id], onlyActive: true });
    if (!c) return null;
    return { id, cat, name: c.name, images: c.images.map((x) => x.url).filter(Boolean), text: cruiseQuoteText(c) };
  }
  if (cat === "tour") {
    const { tours } = await fetchTours(sb, { ids: [id], fromDate: todayVN() });
    const t = tours[0];
    if (!t) return null;
    // GỬI KHÁCH = ảnh + TÓM TẮT ƯU ĐIỂM (không giá); lịch trình từng ngày nằm ở link /lt/<tên> (sale tick "gửi kèm" trong CRM)
    const ups = upcoming(t.departures, todayVN()).filter((d) => !isFull(d));
    const parts = [tourHead(t)];
    if (t.highlights?.length) parts.push("✨ ĐIỂM NHẤN CHUYẾN ĐI\n" + t.highlights.map((h) => "✅ " + h).join("\n"));
    const spots = attractionsOf(t.itinerary ?? [], t.from_city, 8);
    if (spots.length) parts.push("📍 Tham quan: " + spots.join(" · "));
    if (ups.length) parts.push("📅 Khởi hành: " + ups.slice(0, 10).map((d) => dm(d.depart_date)).join(", ") + (ups.length > 10 ? "…" : ""));
    parts.push(`☎️ ${HOTLINE}`);
    const all = await liteTours();
    const lite = all.find((x) => x.id === t.id);
    const link = lite ? `https://${(process.env.QUOTE_HOST || "baogia.vivatrip.vn").replace(/^https?:\/\//, "")}/lt/${slugFor(lite, all)}` : undefined;
    // "7N6Đ" → "7 ngày 6 đêm": CRM có bộ lọc "tự bỏ dòng có giá" hiểu "6Đ" là 6 đồng → mất dòng tên tour
    const text = parts.join("\n\n").replace(/\b(\d{1,2})N(\d{1,2})Đ(?![\p{L}\d])/gu, "$1 ngày $2 đêm").replace(/(\d{1,2} ngày \d{1,2} đêm)(\s+\1)+/g, "$1"); // tên tour đã có "5N5Đ" + tourHead thêm lần nữa → bỏ lặp
    return { id, cat, name: t.name, images: (t.images ?? []).filter(Boolean), text, link };
  }
  return null;
}

// ---------------------------------------------------------------------------
// BẢNG GIÁ CHỈ ĐỂ SALE XEM trong CRM (không gửi khách). Giá BÁN (đã trừ chiết khấu) — KHÔNG có giá mua / đối tác.
// ---------------------------------------------------------------------------
export interface CrmPriceTable { title?: string; head: string[]; rows: string[][] }
export interface CrmPrice { name: string; tables: CrmPriceTable[]; notes: string[] }
export type CrmPriceCat = "product" | "cruise" | "tour";

const TIERS: { tier: PriceTier; col: "price_weekday" | "price_friday_sunday" | "price_saturday_holiday" }[] = [
  { tier: "weekday", col: "price_weekday" },
  { tier: "friday_sunday", col: "price_friday_sunday" },
  { tier: "saturday_holiday", col: "price_saturday_holiday" },
];

export async function crmPrice(cat: CrmPriceCat, id: string): Promise<CrmPrice | null> {
  if (cat === "product") {
    const p = (await getAllProducts()).find((x) => x.id === id);
    if (!p) return null;
    const notes: string[] = [];
    if (p.type === "villa") {
      const rows: string[][] = [];
      let anyDisc = false;
      for (const { tier, col } of TIERS) {
        const base = p[col] as number | null;
        if (base == null) continue;
        const d = getDiscountForTier(p, tier);
        const fin = calculateDiscount(base, d.type, d.value).finalPrice;
        if (fin !== base) anyDisc = true;
        rows.push([TIER_LABEL[tier], vnd(base), vnd(fin)]);
      }
      if (!rows.length && p.price) rows.push(["Giá / đêm", vnd(p.price), vnd(p.price)]);
      const tables = rows.length ? [{ head: anyDisc ? ["Ngày", "Giá gốc", "Giá bán"] : ["Ngày", "Giá / đêm"], rows: anyDisc ? rows : rows.map((r) => [r[0], r[2]]) }] : [];
      if (p.standard_guests || p.max_guests) notes.push(`👥 Tiêu chuẩn ${p.standard_guests ?? "?"} khách${p.max_guests ? ` · tối đa ${p.max_guests}` : ""}`);
      if (p.extra_guest_fee) notes.push(`➕ Phụ thu khách thêm: ${vnd(p.extra_guest_fee)}/người`);
      return { name: p.product_name, tables, notes };
    }
    // Khách sạn / resort / homestay: hạng phòng × giai đoạn (giá đã trừ % ưu đãi)
    const rates = (await getAllRates()).filter((r) => r.product_id === id).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const cols = priceColumns(p, rates);
    const tables: CrmPriceTable[] = [];
    if (rates.length && cols.length) {
      tables.push({
        head: ["Hạng phòng", ...cols.map((c) => (c.sub ? `${c.title} · ${c.sub}` : c.title))],
        rows: rates.map((r) => [
          [r.room_type, r.rate_plan].filter(Boolean).join(" · ") + (r.breakfast ? " 🍳" : ""),
          ...cols.map((c) => kk(slotPrice(r, p, c.periodKey, c.weekend).final)),
        ]),
      });
      for (const per of getPeriods(p)) {
        if (!cols.some((c) => c.periodKey === per.key)) continue;
        const rg = per.holiday ? "theo lịch ngày lễ" : per.ranges.map((x) => `${x.from.slice(-5).split("-").reverse().join("/")}–${x.to.slice(-5).split("-").reverse().join("/")}`).join(", ");
        if (rg) notes.push(`📅 ${per.name}: ${rg}`);
      }
    } else if (p.price) {
      tables.push({ head: ["", "Giá"], rows: [["Giá phòng từ", vnd(p.price)]] });
    }
    if (rates.some((r) => r.breakfast)) notes.push("🍳 = gồm ăn sáng");
    if (p.perks) notes.push(`🎁 ${p.perks}`);
    if (p.surcharge_note) notes.push(`➕ ${p.surcharge_note}`);
    return { name: p.product_name, tables, notes };
  }
  const sb = createPublicClient();
  if (cat === "cruise") {
    const [c] = await fetchCruises(sb, { ids: [id], onlyActive: true });
    if (!c) return null;
    const pct = c.discount_percent;
    const money = (n: number) => { const v = priceAfterPercent(n, pct); return v === 0 ? "Miễn phí" : vnd(v); };
    const tables: CrmPriceTable[] = [];
    if (c.cabins.length) tables.push({ title: "Giá theo hạng cabin", head: pct > 0 ? ["Hạng cabin", "Giá gốc", `Giá bán (−${pct}%)`] : ["Hạng cabin", "Giá"], rows: c.cabins.map((x) => (pct > 0 ? [x.name, vnd(x.price), money(x.price)] : [x.name, money(x.price)])) });
    else tables.push({ head: pct > 0 ? ["", "Giá gốc", `Giá bán (−${pct}%)`] : ["", "Giá"], rows: [pct > 0 ? ["Người lớn", vnd(c.price_adult), money(c.price_adult)] : ["Người lớn", money(c.price_adult)]] });
    const kids = c.child_prices.length ? c.child_prices.map((x) => [`Trẻ em ${x.age_label}`, money(x.price)]) : c.price_child ? [["Trẻ em", money(c.price_child)]] : [];
    if (kids.length) tables.push({ title: "Trẻ em", head: ["Độ tuổi", "Giá"], rows: kids });
    const notes = [c.duration_label ?? CRUISE_CATEGORY_LABEL[c.category], c.note ?? ""].filter(Boolean).map((x) => "ℹ️ " + x);
    return { name: c.name, tables, notes };
  }
  const { tours } = await fetchTours(sb, { ids: [id], fromDate: todayVN() });
  const t = tours[0];
  if (!t) return null;
  const ups = upcoming(t.departures, todayVN()).slice(0, 30);
  const tables: CrmPriceTable[] = ups.length
    ? [{ title: "Giá / khách theo ngày khởi hành", head: ["Khởi hành", "Người lớn", "Trẻ em", "Em bé", "Còn chỗ"], rows: ups.map((d) => {
        const l = left(d);
        return [`${dm(d.depart_date)} ${WD[weekday(d.depart_date)]}${d.tag ? ` · ${d.tag}` : ""}`, kk(d.adult), kk(d.child), kk(d.infant), isFull(d) ? "HẾT" : l == null ? "—" : String(l)];
      }) }]
    : [];
  const notes: string[] = [];
  if (t.single_usd) notes.push(`➕ Phụ thu phòng đơn: ${t.single_usd} USD/đêm`);
  if (t.tips_usd) notes.push(`💵 Tip HDV: ${t.tips_usd} USD/khách`);
  if (t.visa_discount) notes.push(`🎟 Khách đã có visa: −${vnd(t.visa_discount)}`);
  if (!ups.length) notes.push("Chưa có ngày khởi hành sắp tới");
  return { name: t.name, tables, notes };
}
