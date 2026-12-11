// TẠO BÁO GIÁ BẰNG AI — phần logic THUẦN (không gọi mạng / DB → test được).
// Nguyên tắc:
//  - Ứng viên nơi ở, giá phòng, giá vé, xe, ăn… do CODE tính (giá thu về) từ kho + bảng giá tham khảo.
//  - AI chỉ CHỌN phương án (theo mã ứng viên), đặt tên chương trình, viết lịch trình & điểm nổi bật.
//    Mọi chữ AI trả về đều được lọc (bỏ giá tiền, link, thẻ HTML), mã không có trong danh sách bị bỏ.
//  - Không có AI → bản nháp theo quy tắc (ruleDays / pickRuleOptions).
//  - Giá bán = giá thu về + lợi nhuận sale nhập (lib/quote-profit.ts).
import { buildStayItems } from "@/lib/quote-fill";
import { calculateDiscount, getApplicablePrice, getDiscountForTier } from "@/lib/pricing";
import { applyProfit } from "@/lib/quote-profit";
import { groupKeyOf, hotelKey } from "@/lib/hotel-group";
import { filterVisible } from "@/lib/product-visibility";
import { matchPlaces, placeNorm } from "@/lib/vn-places";
import { DEFAULT_NOTES, newId, type QuoteDay, type QuoteGroup, type QuoteInput, type QuoteItem, type QuoteOption, type QuoteProfit } from "@/lib/quote-types";
import type { Holiday, HotelRate, Product } from "@/lib/types";

// ---------------------------------------------------------------- kiểu dữ liệu

import type { StayType } from "@/lib/ai-quote-options";
export { AREA_SUGGESTIONS, STAY_TYPE_LABEL, type StayType } from "@/lib/ai-quote-options";

export interface AiQuoteRequest {
  adults: number;
  children: number;
  date_from: string;
  date_to: string;
  area: string;
  stay_type: StayType;
  /** Ngân sách dự kiến / khách (đ), tuỳ chọn */
  budget: number | null;
  requests: string;
  profit: QuoteProfit;
  customer_name: string;
  company: string;
}

export interface Attraction {
  id: string;
  slug?: string | null;
  name: string;
  area: string;
  sub_area: string;
  description: string;
  highlights: string[];
  ticket_adult: number | null;
  ticket_child: number | null;
  ticket_note: string;
  duration_note: string;
  images: string[];
  active: boolean;
  sort: number;
}

export interface ServicePrice {
  key: string;
  grp: string;
  label: string;
  unit: string;
  price: number | null;
  note: string;
  sort: number;
}

/** Giá dịch vụ THAM KHẢO mặc định — dùng khi bảng quote_service_prices chưa có dòng đó (giống seed migration 0039) */
export const DEFAULT_SERVICE_PRICES: ServicePrice[] = [
  { key: "xe16", grp: "Vận chuyển", label: "Xe 16 chỗ", unit: "xe/ngày", price: 1_800_000, note: "Tham khảo", sort: 10 },
  { key: "xe29", grp: "Vận chuyển", label: "Xe 29 chỗ", unit: "xe/ngày", price: 2_800_000, note: "Tham khảo", sort: 20 },
  { key: "xe45", grp: "Vận chuyển", label: "Xe 45 chỗ", unit: "xe/ngày", price: 3_800_000, note: "Tham khảo", sort: 30 },
  { key: "an_sang", grp: "Ăn uống", label: "Bữa sáng", unit: "khách/bữa", price: 60_000, note: "Tham khảo", sort: 40 },
  { key: "an_trua", grp: "Ăn uống", label: "Bữa trưa thường", unit: "khách/bữa", price: 180_000, note: "Tham khảo", sort: 50 },
  { key: "an_toi", grp: "Ăn uống", label: "Bữa tối thường", unit: "khách/bữa", price: 220_000, note: "Tham khảo", sort: 60 },
  { key: "bbq", grp: "Ăn uống", label: "Tiệc BBQ", unit: "khách/bữa", price: 320_000, note: "Tham khảo", sort: 70 },
  { key: "gala", grp: "Ăn uống", label: "Gala dinner", unit: "khách/bữa", price: 450_000, note: "Tham khảo", sort: 80 },
  { key: "gala_setup", grp: "Sự kiện", label: "Âm thanh, ánh sáng, MC gala", unit: "gói", price: 8_000_000, note: "Tham khảo", sort: 90 },
  { key: "teambuilding", grp: "Sự kiện", label: "Tổ chức team building", unit: "khách", price: 150_000, note: "Tham khảo", sort: 100 },
  { key: "hdv", grp: "Khác", label: "Hướng dẫn viên", unit: "người/ngày", price: 800_000, note: "Tham khảo", sort: 110 },
  { key: "bao_hiem", grp: "Khác", label: "Bảo hiểm du lịch", unit: "khách", price: 20_000, note: "Tham khảo", sort: 120 },
  { key: "nuoc", grp: "Khác", label: "Nước uống trên xe", unit: "khách/ngày", price: 10_000, note: "Tham khảo", sort: 130 },
];

/** Bảng giá từ DB, thiếu dòng nào thì lấy mặc định */
export function priceMap(rows: ServicePrice[]): Map<string, ServicePrice> {
  const m = new Map(DEFAULT_SERVICE_PRICES.map((r) => [r.key, r]));
  for (const r of rows) m.set(r.key, r);
  return m;
}

export interface StayCandidate {
  /** Mã ngắn gửi AI: "c1", "c2"… */
  key: string;
  product: Product;
  /** Dòng "Nơi nghỉ" (giá thu về: unit_price = cost_price) */
  items: QuoteItem[];
  stayCost: number;
  perPax: number;
  /** Số phòng / số căn */
  units: number;
  breakfast: boolean;
  images: string[];
  /** 1 tiết kiệm · 2 tầm trung · 3 cao cấp (so trong danh sách ứng viên) */
  level: 1 | 2 | 3;
}

export type MealKey = "sang" | "trua" | "toi" | "bbq" | "gala";
export interface PlanDay {
  title: string;
  morning: string;
  afternoon: string;
  evening: string;
  meals: MealKey[];
  /** id điểm tham quan */
  attractions: string[];
}
export interface Plan {
  title: string;
  tagline: string;
  options: { key: string; highlights: string[] }[];
  days: PlanDay[];
}

// ---------------------------------------------------------------- tiện ích

const fold = (s: string) => placeNorm(s);
const isoDay = (iso: string, add: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + add));
  return t.toISOString().slice(0, 10);
};
export function nightsOf(from: string, to: string): number {
  const n = Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86_400_000);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 14) : 0;
}
export const paxTotal = (r: Pick<AiQuoteRequest, "adults" | "children">) => r.adults + r.children;
/** Số người cần giường: trẻ em ngủ ghép (2 trẻ = 1 chỗ) */
export const bedsNeeded = (r: Pick<AiQuoteRequest, "adults" | "children">) => r.adults + Math.ceil(r.children / 2);

export const wantsGala = (req: string) => /gala/i.test(req);
export const wantsBbq = (req: string) => /bbq|nướng|nuong/i.test(req);
export const wantsTeamBuilding = (req: string) => /team\s*-?\s*building|teambuilding|gắn kết|trò chơi tập thể/i.test(req);

/** Lọc chữ AI viết: bỏ thẻ HTML, link, con số giá tiền, ký tự điều khiển; cắt độ dài. */
export function cleanText(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v
    .replace(/<[^>]*>/g, " ")
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, "")
    .replace(/(?<![\p{L}\d])\d[\d.,]*\s*(?:triệu|nghìn|ngàn|đồng|vnđ|vnd|tr|k|đ|₫)(?![\p{L}\d])/giu, "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, max)
    .trim();
}

// ---------------------------------------------------------------- yêu cầu của sale

const int = (v: unknown, min: number, max: number): number | null => {
  // "2.500.000" / "2,500,000" → 2500000
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(/[^\d-]/g, "") || NaN);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n)));
};
const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export function sanitizeAiRequest(raw: unknown): { ok: true; value: AiQuoteRequest } | { ok: false; error: string } {
  const o = (raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const adults = int(o.adults, 0, 500) ?? 0;
  const children = int(o.children, 0, 300) ?? 0;
  if (adults < 1) return { ok: false, error: "Nhập số người lớn (ít nhất 1)." };
  if (!isDate(o.date_from) || !isDate(o.date_to)) return { ok: false, error: "Chọn ngày đi và ngày về." };
  const n = Math.round((Date.parse(o.date_to) - Date.parse(o.date_from)) / 86_400_000);
  if (n < 0) return { ok: false, error: "Ngày về phải sau ngày đi." };
  if (n > 14) return { ok: false, error: "Chương trình tối đa 14 đêm." };
  const area = typeof o.area === "string" ? o.area.trim().slice(0, 80) : "";
  if (!area) return { ok: false, error: "Nhập khu vực (VD Ba Vì, Tam Đảo…)." };
  const st = o.stay_type === "villa" || o.stay_type === "resort" || o.stay_type === "hotel" ? o.stay_type : "";
  const p = (o.profit && typeof o.profit === "object" ? o.profit : {}) as Record<string, unknown>;
  const mode = p.mode === "per_pax" ? "per_pax" : "pct";
  const pv = int(p.value, 0, mode === "pct" ? 500 : 100_000_000) ?? 0;
  const budget = int(o.budget, 0, 1_000_000_000);
  return {
    ok: true,
    value: {
      adults,
      children,
      date_from: o.date_from,
      date_to: o.date_to,
      area,
      stay_type: st,
      budget: budget && budget > 0 ? budget : null,
      requests: typeof o.requests === "string" ? o.requests.trim().slice(0, 1000) : "",
      profit: { mode, value: pv },
      customer_name: typeof o.customer_name === "string" ? o.customer_name.trim().slice(0, 200) : "",
      company: typeof o.company === "string" ? o.company.trim().slice(0, 200) : "",
    },
  };
}

// ---------------------------------------------------------------- khu vực

/** Hàm kiểm tra khu vực: theo danh bạ địa danh (lib/vn-places), không nhận ra thì so chữ không dấu. */
export function areaMatcher(area: string): { test: (a: string, other: string) => boolean; wider: ((a: string, other: string) => boolean) | null } {
  const m = matchPlaces(area);
  if (m) return { test: m.test, wider: m.wider?.test ?? null };
  const q = fold(area);
  return { test: (a, other) => !!q && (fold(a) === q || ` ${fold(`${a} ${other}`)} `.includes(` ${q} `)), wider: null };
}

export function attractionsInArea(all: Attraction[], area: string): Attraction[] {
  const m = areaMatcher(area);
  const on = all.filter((a) => a.active);
  const hit = (t: (a: string, o: string) => boolean) => on.filter((a) => t(a.area, `${a.sub_area} | ${a.name}`));
  let list = hit(m.test);
  if (!list.length && m.wider) list = hit(m.wider);
  return list.sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, "vi"));
}

// ---------------------------------------------------------------- nơi ở (giá thu về)

const typeOk = (p: Product, st: StayType) =>
  st === "" ? true : st === "villa" ? p.type === "villa" || p.type === "homestay" : p.type === st;

/** Ảnh cho slide: ảnh bìa trước, rồi ảnh của chính dòng, rồi ảnh các dòng cùng khách sạn (đối tác khác) — tối đa `max` */
export function pickGallery(cover: string | null | undefined, own: string[], siblings: string[], max = 6): string[] {
  const out: string[] = [];
  for (const u of [cover ?? "", ...own, ...siblings]) {
    const s = (u ?? "").trim();
    if (s && /^https?:\/\//i.test(s) && !out.includes(s)) out.push(s);
    if (out.length >= max) break;
  }
  return out;
}

const costItem = (it: QuoteItem, patch: Partial<QuoteItem> = {}): QuoteItem => ({ ...it, list_price: null, cost_price: it.unit_price, ...patch });

const dmOf = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Villa: giá THU VỀ từng đêm (sau chiết khấu), gom các đêm cùng giá thành 1 dòng */
export function villaNetItems(p: Product, holidays: Holiday[], from: string, to: string): QuoteItem[] {
  const [y, m, d] = from.split("-").map(Number);
  const n = Math.max(1, nightsOf(from, to));
  const groups = new Map<string, { price: number | null; dates: string[] }>();
  for (let i = 0; i < Math.min(n, 30); i++) {
    const day = new Date(y, m - 1, d + i);
    const iso = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    const { tier, price } = getApplicablePrice(p, day, holidays);
    let net: number | null = price;
    if (price != null) {
      const disc = getDiscountForTier(p, tier);
      net = disc?.value ? calculateDiscount(price, disc.type, disc.value).finalPrice : price;
    }
    const key = String(net);
    const g = groups.get(key) ?? { price: net, dates: [] };
    g.dates.push(iso);
    groups.set(key, g);
  }
  const many = groups.size > 1;
  return [...groups.values()].map((g) => ({
    id: newId(),
    group: "Nơi nghỉ" as QuoteGroup,
    name: many ? `${p.product_name} – đêm ${g.dates.map(dmOf).join(", ")}` : p.product_name,
    note: "",
    qty: 1,
    qty_unit: "villa",
    times: g.dates.length,
    times_unit: "đêm",
    unit_price: g.price,
    vat: false,
  }));
}

/** Giá ở của 1 sản phẩm cho đoàn (null = không chứa đủ / thiếu giá) */
export function stayFor(p: Product, rates: HotelRate[], holidays: Holiday[], req: AiQuoteRequest): Omit<StayCandidate, "key" | "images" | "level"> | null {
  const beds = bedsNeeded(req);
  const pax = paxTotal(req);
  const own = rates.filter((r) => r.product_id === p.id);
  if (own.length) {
    let best: { items: QuoteItem[]; total: number; rooms: number; breakfast: boolean } | null = null;
    for (const r of own) {
      const cap = r.capacity && r.capacity > 0 ? r.capacity : 2;
      const rooms = Math.ceil(beds / cap);
      if (rooms > 80) continue;
      const [it] = buildStayItems({ product: p, rate: r, holidays, from: req.date_from, to: req.date_to });
      if (!it || it.unit_price == null || it.unit_price <= 0) continue;
      const total = rooms * it.unit_price * (it.times ?? 1);
      if (!best || total < best.total) {
        best = { items: [costItem(it, { qty: rooms, note: [it.note, `${cap} khách/phòng`].filter(Boolean).join(" · ") })], total, rooms, breakfast: !!r.breakfast };
      }
    }
    if (!best) return null;
    return { product: p, items: best.items, stayCost: best.total, perPax: Math.round(best.total / Math.max(1, pax)), units: best.rooms, breakfast: best.breakfast };
  }
  if (p.type === "hotel") return null; // khách sạn chưa nhập hạng phòng → không tính được
  const cap = p.max_guests ?? p.standard_guests;
  if (!cap || cap < beds) return null;
  // Villa: giá thu về = giá SAU chiết khấu của từng đêm (giá niêm yết − CK theo khung ngày)
  const items = villaNetItems(p, holidays, req.date_from, req.date_to);
  if (!items.length || items.some((x) => x.unit_price == null || x.unit_price <= 0)) return null;
  const nights = items.reduce((a, x) => a + (x.times ?? 1), 0);
  const out = items.map((x) => costItem(x));
  // Phụ thu khách thêm (quá số khách tiêu chuẩn)
  const extra = p.standard_guests && p.extra_guest_fee ? Math.max(0, beds - p.standard_guests) : 0;
  if (extra > 0 && p.extra_guest_fee) {
    out.push({ id: newId(), group: "Nơi nghỉ", name: "Phụ thu khách thêm", note: "", qty: extra, qty_unit: "khách", times: nights, times_unit: "đêm", unit_price: p.extra_guest_fee, list_price: null, cost_price: p.extra_guest_fee, vat: false });
  }
  const total = out.reduce((a, x) => a + (x.qty ?? 1) * (x.times ?? 1) * (x.unit_price ?? 0), 0);
  return { product: p, items: out, stayCost: total, perPax: Math.round(total / Math.max(1, pax)), units: 1, breakfast: false };
}

/** Khách sạn / resort cùng tên (hoặc cùng group_key) + khu vực = 1 nhóm (nhiều đối tác); villa đứng riêng */
export const stayGroupKey = (p: Product) => (p.type === "hotel" || p.type === "resort" ? `h|${groupKeyOf(p)}|${hotelKey(p.area ?? "")}` : `p|${p.id}`);

/**
 * Ứng viên nơi ở trong khu vực, đủ chỗ cho đoàn, có giá đúng ngày. Khách sạn nhiều đối tác → giữ dòng rẻ nhất,
 * ảnh lấy cả của các dòng cùng khách sạn. Sắp theo giá / khách tăng dần.
 */
export function buildStayCandidates(a: {
  products: Product[];
  rates: HotelRate[];
  holidays: Holiday[];
  req: AiQuoteRequest;
  imagesByProduct: Map<string, string[]>;
}): StayCandidate[] {
  const { products, rates, holidays, req, imagesByProduct } = a;
  if (nightsOf(req.date_from, req.date_to) < 1) return [];
  const m = areaMatcher(req.area);
  const visible = filterVisible(products).filter((p) => typeOk(p, req.stay_type));
  const inArea = (t: (a: string, o: string) => boolean) => visible.filter((p) => t(p.area ?? "", [p.sub_region, p.address, p.product_name].filter(Boolean).join(" | ")));
  let pool = inArea(m.test);
  if (!pool.length && m.wider) pool = inArea(m.wider);

  const groupOf = stayGroupKey;
  const members = new Map<string, Product[]>();
  for (const p of pool) members.set(groupOf(p), [...(members.get(groupOf(p)) ?? []), p]);

  const best = new Map<string, Omit<StayCandidate, "key" | "images" | "level">>();
  for (const p of pool) {
    const s = stayFor(p, rates, holidays, req);
    if (!s) continue;
    const g = groupOf(p);
    const cur = best.get(g);
    if (!cur || s.stayCost < cur.stayCost) best.set(g, s);
  }
  const list = [...best.entries()].map(([g, s]) => {
    const sib = (members.get(g) ?? []).filter((x) => x.id !== s.product.id);
    const siblingCover = sib.map((x) => x.thumbnail_url ?? "").filter(Boolean);
    const images = pickGallery(s.product.thumbnail_url, imagesByProduct.get(s.product.id) ?? [], [...siblingCover, ...sib.flatMap((x) => imagesByProduct.get(x.id) ?? [])]);
    return { ...s, images };
  });
  list.sort((x, y) => x.perPax - y.perPax || y.images.length - x.images.length);
  return list.map((s, i) => ({ ...s, key: `c${i + 1}`, level: (1 + Math.min(2, Math.floor((i / Math.max(1, list.length)) * 3))) as 1 | 2 | 3 }));
}

/** Chọn 2–3 phương án ở các mức giá khác nhau (không có AI / AI chọn thiếu). Có ngân sách → bám quanh ngân sách. */
export function pickRuleOptions(cands: StayCandidate[], budgetPerPax: number | null, servicePerPax = 0, n = 3): StayCandidate[] {
  // ưu tiên nơi có nhiều ảnh (slide đẹp) nếu đủ
  const rich = cands.filter((c) => c.images.length >= 3);
  const withImg = cands.filter((c) => c.images.length > 0);
  const list = rich.length >= n ? rich : withImg.length >= n ? withImg : cands;
  if (list.length <= n) return [...list];
  let idx: number[];
  if (budgetPerPax) {
    const target = budgetPerPax - servicePerPax;
    let i = 0;
    for (let k = 1; k < list.length; k++) if (Math.abs(list[k].perPax - target) < Math.abs(list[i].perPax - target)) i = k;
    const step = Math.max(1, Math.floor(list.length / 6));
    let lo = i - step;
    let hi = i + step;
    if (lo < 0) [lo, hi] = [0, Math.min(list.length - 1, hi - lo)];
    if (hi > list.length - 1) [lo, hi] = [Math.max(0, lo - (hi - (list.length - 1))), list.length - 1];
    idx = [i, lo, hi];
  } else {
    idx = [0.15, 0.5, 0.85].map((q) => Math.min(list.length - 1, Math.floor(list.length * q)));
  }
  const out: StayCandidate[] = [];
  for (const k of idx) if (!out.includes(list[k])) out.push(list[k]);
  for (const c of list) if (out.length < Math.min(n, list.length) && !out.includes(c)) out.push(c);
  return out.slice(0, n).sort((a, b) => a.perPax - b.perPax);
}

/** Tối đa `max` ứng viên trải đều các mức giá (gửi AI chọn) */
export function spreadCandidates(cands: StayCandidate[], max = 15): StayCandidate[] {
  if (cands.length <= max) return cands;
  const out: StayCandidate[] = [];
  for (let i = 0; i < max; i++) {
    const c = cands[Math.round((i * (cands.length - 1)) / (max - 1))];
    if (!out.includes(c)) out.push(c);
  }
  return out;
}

// ---------------------------------------------------------------- lịch trình theo quy tắc

const DINNER: MealKey[] = ["gala", "bbq", "toi"];

/** Bữa ăn mặc định từng ngày + tiệc theo yêu cầu (BBQ đêm đầu, gala đêm cuối) */
export function ruleMeals(dayCount: number, requests: string): MealKey[][] {
  const nights = dayCount - 1;
  const meals: MealKey[][] = Array.from({ length: dayCount }, (_, i) => {
    if (dayCount === 1) return ["trua"];
    if (i === 0) return ["trua", "toi"];
    if (i === dayCount - 1) return ["sang", "trua"];
    return ["sang", "trua", "toi"];
  });
  const setDinner = (i: number, k: MealKey) => {
    if (i < 0 || i >= dayCount || i >= nights) return;
    meals[i] = [...meals[i].filter((m) => !DINNER.includes(m)), k];
  };
  if (wantsGala(requests)) setDinner(nights - 1, "gala");
  if (wantsBbq(requests) && !(wantsGala(requests) && nights === 1)) setDinner(0, "bbq");
  return meals;
}

const short = (s: string, n = 140) => (s.length > n ? s.slice(0, s.lastIndexOf(" ", n) > 40 ? s.lastIndexOf(" ", n) : n).trim() + "…" : s);

export function ruleDays(req: AiQuoteRequest, attractions: Attraction[]): PlanDay[] {
  const dayCount = nightsOf(req.date_from, req.date_to) + 1;
  const meals = ruleMeals(dayCount, req.requests);
  const tb = wantsTeamBuilding(req.requests);
  const pool = [...attractions];
  const take = () => pool.shift() ?? null;
  const visit = (a: Attraction) => `Tham quan ${a.name}${a.description ? ` — ${short(a.description)}` : ""}`;
  const dinnerText = (m: MealKey[]) =>
    m.includes("gala") ? "Gala dinner gắn kết tập thể với âm thanh, ánh sáng, MC chuyên nghiệp." : m.includes("bbq") ? "Tiệc BBQ ngoài trời, giao lưu, sinh hoạt tự do." : m.includes("toi") ? "Ăn tối, nghỉ ngơi, tự do khám phá về đêm." : "Nghỉ ngơi.";
  const days: PlanDay[] = [];
  for (let i = 0; i < dayCount; i++) {
    const first = i === 0;
    const last = i === dayCount - 1;
    const atts: Attraction[] = [];
    let morning: string;
    let afternoon: string;
    if (dayCount === 1) {
      const a = take();
      morning = `Xe đón đoàn tại điểm hẹn, khởi hành đi ${req.area}.${a ? ` ${visit(a)}.` : ""}`;
      if (a) atts.push(a);
      const b = take();
      afternoon = `${b ? `${visit(b)}. ` : ""}${tb ? "Chương trình team building gắn kết tập thể. " : ""}Lên xe trở về, kết thúc chương trình.`;
      if (b) atts.push(b);
    } else if (first) {
      morning = `Xe đón đoàn tại điểm hẹn, khởi hành đi ${req.area}. Dừng chân nghỉ ngơi trên đường.`;
      const a = tb && dayCount === 2 ? null : take();
      if (a) atts.push(a);
      afternoon = `Nhận phòng, nghỉ ngơi.${tb && dayCount === 2 ? " Chương trình team building gắn kết tập thể." : a ? ` ${visit(a)}.` : ""}`;
    } else if (last) {
      const a = take();
      if (a) atts.push(a);
      morning = `Ăn sáng. ${a ? `${visit(a)}.` : "Tự do thư giãn, tận hưởng không gian nơi nghỉ."} Trả phòng.`;
      afternoon = "Lên xe trở về, kết thúc chương trình. Hẹn gặp lại Quý khách!";
    } else {
      const a = i === 1 && tb ? null : take();
      const b = take();
      if (a) atts.push(a);
      if (b) atts.push(b);
      morning = `Ăn sáng. ${i === 1 && tb ? "Chương trình team building gắn kết tập thể." : a ? `${visit(a)}.` : "Tự do thư giãn."}`;
      afternoon = b ? `${visit(b)}.` : "Tự do nghỉ ngơi, tham gia các hoạt động tại nơi nghỉ.";
    }
    const place = atts.map((x) => x.name).slice(0, 2).join(" – ");
    days.push({
      title: `Ngày ${i + 1}: ${first ? `Khởi hành – ${place || req.area}` : last ? `${place || req.area} – Trở về` : place || `Khám phá ${req.area}`}`,
      morning,
      afternoon,
      evening: last && dayCount > 1 ? "" : dinnerText(meals[i]),
      meals: meals[i],
      attractions: atts.map((x) => x.id),
    });
  }
  return days;
}

// ---------------------------------------------------------------- lời nhắc AI + lọc kết quả

export function buildAiPrompt(a: { req: AiQuoteRequest; cands: StayCandidate[]; attractions: Attraction[]; dayCount: number }): string {
  const { req, cands, attractions, dayCount } = a;
  const lv = ["", "tiết kiệm", "tầm trung", "cao cấp"];
  const feats = (p: Product) =>
    [p.pool && "bể bơi", p.bbq && "BBQ", p.karaoke && "karaoke", p.pickleball && "pickleball", p.sea_view && "view biển", p.near_beach && "gần biển", p.near_lake && "gần hồ"].filter(Boolean).join(", ");
  const perks = (p: Product) => (p.perks ?? "").split(/\r?\n/).map((l) => l.replace(/^[\s\-•●*+✓✔]+/, "").trim()).filter(Boolean).slice(0, 3).join("; ").slice(0, 160);
  const data = {
    doan: { nguoi_lon: req.adults, tre_em: req.children, ngay_di: req.date_from, ngay_ve: req.date_to, so_ngay: dayCount, khu_vuc: req.area, yeu_cau_them: req.requests || "(không)" },
    noi_o: cands.map((c) => ({
      ma: c.key,
      ten: c.product.product_name,
      loai: c.product.type,
      khu: [c.product.area, c.product.sub_region].filter(Boolean).join(" · "),
      muc_gia: lv[c.level],
      sao: c.product.star ?? undefined,
      tien_ich: feats(c.product) || undefined,
      uu_diem: perks(c.product) || undefined,
    })),
    diem_tham_quan: attractions.slice(0, 25).map((x) => ({ ma: x.id, ten: x.name, khu: [x.area, x.sub_area].filter(Boolean).join(" · "), thoi_gian: x.duration_note || undefined, mo_ta: x.description.slice(0, 160) })),
  };
  return `Bạn là chuyên viên điều hành tour đoàn của VivaTrip (công ty du lịch ở Hà Nội). Hãy thiết kế chương trình cho đoàn khách dưới đây.
YÊU CẦU:
- Chọn 2 hoặc 3 nơi ở trong danh sách "noi_o" (dùng đúng "ma"), ở CÁC MỨC GIÁ KHÁC NHAU (tiết kiệm / tầm trung / cao cấp), hợp với yêu cầu đoàn.
- Mỗi nơi ở viết 2–3 điểm nổi bật ngắn (≤ 12 chữ/điểm), hấp dẫn, dựa trên tiện ích / ưu điểm đã cho, KHÔNG bịa.
- Đặt tên chương trình ngắn, hấp dẫn (≤ 60 ký tự, VD "Ba Vì 2N1Đ – Gắn kết & Bứt phá") và 1 câu giới thiệu (≤ 140 ký tự).
- Lịch trình đúng ${dayCount} ngày: mỗi ngày có tiêu đề bắt đầu "Ngày N: …", buổi sáng / chiều / tối (1–2 câu mỗi buổi, văn phong mời gọi), các bữa ăn, các điểm tham quan (dùng đúng "ma" trong "diem_tham_quan", tối đa 2 điểm/ngày, hợp lý về quãng đường). Ngày đầu khởi hành từ điểm hẹn; ngày cuối trả phòng và trở về.
- Bữa ăn chỉ dùng các mã: "sang", "trua", "toi", "bbq", "gala" (mỗi ngày tối đa 1 bữa tối: toi HOẶC bbq HOẶC gala). Có yêu cầu gala / BBQ / team building thì đưa vào lịch trình.
- TUYỆT ĐỐI KHÔNG ghi giá tiền, số tiền, đường link.
- Chỉ trả về JSON hợp lệ, không giải thích, đúng dạng:
{"title":"...","tagline":"...","options":[{"ma":"c1","highlights":["...","..."]}],"days":[{"title":"Ngày 1: ...","morning":"...","afternoon":"...","evening":"...","meals":["trua","toi"],"attractions":["<ma>"]}]}

DỮ LIỆU:
${JSON.stringify(data)}`;
}

const MEAL_ALIAS: Record<string, MealKey> = { sang: "sang", trua: "trua", toi: "toi", bbq: "bbq", gala: "gala", "an sang": "sang", "an trua": "trua", "an toi": "toi", "gala dinner": "gala", "tiec bbq": "bbq" };

export function sanitizeMeals(v: unknown): MealKey[] {
  const raw = (Array.isArray(v) ? v : []).map((x) => MEAL_ALIAS[fold(String(x ?? ""))]).filter(Boolean) as MealKey[];
  const set = [...new Set(raw)];
  const dinner = DINNER.find((d) => set.includes(d));
  const order: MealKey[] = ["sang", "trua"];
  return [...order.filter((m) => set.includes(m)), ...(dinner ? [dinner] : [])];
}

/**
 * Lọc kết quả AI. Mã nơi ở / điểm tham quan không có trong danh sách → bỏ; ngày thiếu → lấy ngày theo quy tắc;
 * chữ bỏ giá tiền / link. Yêu cầu gala mà AI quên → thêm đêm gala theo quy tắc.
 */
export function sanitizePlan(raw: unknown, ctx: { candKeys: Set<string>; attractionIds: Set<string>; fallback: PlanDay[]; requests: string }): Plan {
  const o = (raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const options: Plan["options"] = [];
  for (const x of Array.isArray(o.options) ? o.options : []) {
    const r = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
    const key = String(r.ma ?? r.key ?? r.id ?? "").trim();
    if (!ctx.candKeys.has(key) || options.some((y) => y.key === key)) continue;
    options.push({ key, highlights: (Array.isArray(r.highlights) ? r.highlights : []).map((h) => cleanText(h, 90)).filter(Boolean).slice(0, 3) });
    if (options.length >= 3) break;
  }
  const rawDays = Array.isArray(o.days) ? o.days : [];
  const days: PlanDay[] = ctx.fallback.map((fb, i) => {
    const r = (rawDays[i] && typeof rawDays[i] === "object" ? rawDays[i] : null) as Record<string, unknown> | null;
    if (!r) return fb;
    let title = cleanText(r.title, 120);
    if (title && !/^ngày\s*\d+/i.test(title)) title = `Ngày ${i + 1}: ${title}`;
    const meals = sanitizeMeals(r.meals);
    const atts = [...new Set((Array.isArray(r.attractions) ? r.attractions : []).map((a) => String(a ?? "").trim()).filter((a) => ctx.attractionIds.has(a)))].slice(0, 3);
    const day: PlanDay = {
      title: title || fb.title,
      morning: cleanText(r.morning, 600) || fb.morning,
      afternoon: cleanText(r.afternoon, 600) || fb.afternoon,
      evening: cleanText(r.evening, 600),
      meals: meals.length ? meals : fb.meals,
      attractions: atts,
    };
    return day;
  });
  if (wantsGala(ctx.requests) && !days.some((d) => d.meals.includes("gala"))) {
    const rule = ruleMeals(days.length, ctx.requests);
    rule.forEach((m, i) => {
      if (m.includes("gala")) days[i] = { ...days[i], meals: [...days[i].meals.filter((x) => !DINNER.includes(x)), "gala"] };
    });
  }
  return { title: cleanText(o.title, 90), tagline: cleanText(o.tagline, 180), options, days };
}

// ---------------------------------------------------------------- dịch vụ (giá thu về)

/** Xe theo số chỗ cần (khách + HDV): ≤15 → 16 chỗ, ≤28 → 29 chỗ, còn lại xe 45 chỗ (nhiều xe nếu cần) */
export function busPlan(seats: number): { key: "xe16" | "xe29" | "xe45"; count: number; seats: number } {
  if (seats <= 15) return { key: "xe16", count: 1, seats: 16 };
  if (seats <= 28) return { key: "xe29", count: 1, seats: 29 };
  return { key: "xe45", count: Math.max(1, Math.ceil(seats / 44)), seats: 45 };
}

const svc = (group: QuoteGroup, name: string, price: number | null | undefined, qty: number, qty_unit: string, times: number | null, times_unit: string, vat: boolean, note = ""): QuoteItem => ({
  id: newId(),
  group,
  name,
  note,
  qty,
  qty_unit,
  times,
  times_unit,
  unit_price: price ?? null,
  list_price: null,
  cost_price: price ?? null,
  vat,
});

/**
 * Ảnh cho 1 ngày lịch trình (slide trình chiếu): CHỈ lấy ảnh điểm tham quan, xen kẽ giữa các điểm
 * (điểm 1 ảnh 1, điểm 2 ảnh 1, … rồi ảnh 2…) — tối đa 3 ảnh / điểm, 6 ảnh / ngày.
 * Ngày không có ảnh điểm tham quan → để trống, slide tự mượn ảnh nơi ở (lib/quote-slides.ts).
 */
export function dayImages(atts: Pick<Attraction, "images">[]): string[] {
  const out: string[] = [];
  for (let k = 0; k < 3; k++) for (const a of atts) if (a.images[k] && !out.includes(a.images[k])) out.push(a.images[k]);
  return out.slice(0, 6);
}

export function buildServiceItems(a: { req: AiQuoteRequest; days: PlanDay[]; prices: Map<string, ServicePrice>; attractions: Map<string, Attraction>; breakfastIncluded: boolean }): QuoteItem[] {
  const { req, days, prices, attractions, breakfastIncluded } = a;
  const pax = paxTotal(req);
  const dayCount = days.length;
  const P = (k: string) => prices.get(k)?.price ?? null;
  const items: QuoteItem[] = [];
  const hdv = pax >= 10;

  const bus = busPlan(pax + (hdv ? 1 : 0));
  items.push(svc("Vận chuyển", `Xe ${bus.seats} chỗ đưa đón theo chương trình`, P(bus.key), bus.count, "xe", dayCount, "ngày", true, "Gồm xăng, cầu đường, lái xe"));

  const count = (k: MealKey) => days.filter((d) => d.meals.includes(k)).length;
  const meal = (k: MealKey, key: string, name: string, note: string) => {
    const n = count(k);
    if (n > 0) items.push(svc("Ăn uống & vui chơi", name, P(key), pax, "khách", n, "bữa", true, note));
  };
  if (!breakfastIncluded) meal("sang", "an_sang", "Bữa sáng", "");
  meal("trua", "an_trua", "Bữa trưa", "Chưa gồm đồ uống");
  meal("toi", "an_toi", "Bữa tối", "Chưa gồm đồ uống");
  meal("bbq", "bbq", "Tiệc BBQ", "Chưa gồm đồ uống");
  meal("gala", "gala", "Gala dinner", "Chưa gồm đồ uống");
  if (count("gala") > 0) items.push(svc("Ăn uống & vui chơi", "Âm thanh, ánh sáng, MC gala", P("gala_setup"), 1, "gói", count("gala"), "đêm", true));
  if (wantsTeamBuilding(req.requests)) items.push(svc("Ăn uống & vui chơi", "Tổ chức team building", P("teambuilding"), pax, "khách", null, "", true, "Gồm quản trò, đạo cụ"));

  const seen = new Set<string>();
  for (const d of days)
    for (const id of d.attractions) {
      if (seen.has(id)) continue;
      seen.add(id);
      const at = attractions.get(id);
      if (!at) continue;
      if ((at.ticket_adult ?? 0) > 0 && req.adults > 0) items.push(svc("Ăn uống & vui chơi", `Vé ${at.name}`, at.ticket_adult, req.adults, "người lớn", null, "", false));
      if ((at.ticket_child ?? 0) > 0 && req.children > 0) items.push(svc("Ăn uống & vui chơi", `Vé ${at.name} (trẻ em)`, at.ticket_child, req.children, "trẻ em", null, "", false));
    }

  if (hdv) items.push(svc("Ăn uống & vui chơi", "Hướng dẫn viên suốt tuyến", P("hdv"), 1, "người", dayCount, "ngày", true));
  items.push(svc("Khác", "Nước uống trên xe", P("nuoc"), pax, "khách", dayCount, "ngày", true));
  items.push(svc("Khác", "Bảo hiểm du lịch", P("bao_hiem"), pax, "khách", null, "", true, "Mức bồi thường tối đa theo hợp đồng bảo hiểm"));
  return items;
}

// ---------------------------------------------------------------- ghép báo giá

const MEAL_LABEL: Record<MealKey, string> = { sang: "Sáng", trua: "Trưa", toi: "Tối", bbq: "Tối (BBQ)", gala: "Tối (Gala dinner)" };
export const mealsText = (m: MealKey[]) => m.map((k) => MEAL_LABEL[k]).join(", ");

export function paxText(adults: number, children: number): string {
  return [`${adults} người lớn`, children > 0 ? `${children} trẻ em` : ""].filter(Boolean).join(", ");
}

/** Điểm nổi bật mặc định khi AI không viết: ưu điểm (perks) → tiện ích */
export function fallbackHighlights(c: StayCandidate): string[] {
  const p = c.product;
  const perks = (p.perks ?? "").split(/\r?\n/).map((l) => l.replace(/^[\s\-•●*+✓✔]+/, "").trim()).filter(Boolean);
  const feats = [
    p.type === "villa" && p.bedrooms ? `Villa ${p.bedrooms} phòng ngủ${p.pool ? ", bể bơi riêng" : ""}` : "",
    c.breakfast ? "Gồm ăn sáng tại nơi nghỉ" : "",
    p.bbq ? "Có khu nướng BBQ" : "",
    p.karaoke ? "Có karaoke" : "",
    p.near_lake ? "Gần hồ, không gian thoáng" : "",
    p.sea_view ? "View biển" : "",
  ].filter(Boolean);
  return [...perks, ...feats].map((s) => cleanText(s, 90)).filter(Boolean).slice(0, 3);
}

export function includedList(a: { nights: number; items: QuoteItem[] }): string[] {
  const has = (re: RegExp) => a.items.some((it) => re.test(it.name));
  return [
    a.nights > 0 ? `Nơi nghỉ ${a.nights} đêm theo phương án lựa chọn` : "",
    has(/^Xe /) ? "Xe du lịch đời mới đưa đón suốt chương trình" : "",
    has(/^Bữa|BBQ|Gala/) ? "Các bữa ăn theo chương trình" : "",
    has(/^Vé /) ? "Vé tham quan các điểm trong chương trình" : "",
    has(/team building/i) ? "Chương trình team building" : "",
    has(/MC gala/) ? "Âm thanh, ánh sáng, MC cho đêm gala" : "",
    has(/Hướng dẫn viên/) ? "Hướng dẫn viên nhiệt tình, kinh nghiệm" : "",
    has(/Nước uống/) ? "Nước uống trên xe" : "",
    has(/Bảo hiểm/) ? "Bảo hiểm du lịch" : "",
  ].filter(Boolean);
}

export const DEFAULT_EXCLUDED = [
  "Đồ uống trong các bữa ăn, chi phí cá nhân ngoài chương trình",
  "Tiền tip cho hướng dẫn viên, lái xe",
  "Các dịch vụ không ghi trong mục “Giá đã gồm”",
];

export function assembleQuote(a: {
  req: AiQuoteRequest;
  plan: Plan;
  picks: StayCandidate[];
  prices: Map<string, ServicePrice>;
  attractions: Map<string, Attraction>;
  today: string;
}): QuoteInput {
  const { req, plan, picks, prices, attractions, today } = a;
  const nights = nightsOf(req.date_from, req.date_to);
  const pax = paxTotal(req);
  const hl = new Map(plan.options.map((o) => [o.key, o.highlights]));
  const mkOption = (c: StayCandidate | null): QuoteOption => {
    const services = buildServiceItems({ req, days: plan.days, prices, attractions, breakfastIncluded: !!c?.breakfast });
    const base: QuoteOption = c
      ? {
          id: newId(),
          name: c.product.product_name,
          place: [c.product.area, c.product.sub_region].filter(Boolean).join(" · "),
          image_url: c.images[0] ?? c.product.thumbnail_url ?? "",
          highlights: (hl.get(c.key)?.length ? hl.get(c.key)! : fallbackHighlights(c)).slice(0, 3),
          product_id: c.product.id,
          items: [...c.items.map((it) => ({ ...it, id: newId() })), ...services],
          gallery: c.images.slice(0, 6),
        }
      : { id: newId(), name: "Chương trình trong ngày", place: req.area, image_url: "", highlights: [], product_id: null, items: services, gallery: [] };
    return applyProfit(base, req.profit, pax);
  };
  const options = picks.length ? picks.map(mkOption) : [mkOption(null)];

  const itinerary: QuoteDay[] = plan.days.map((d, i) => {
    const atts = d.attractions.map((id) => attractions.get(id)).filter((x): x is Attraction => !!x);
    return {
      id: newId(),
      title: d.title,
      date: isoDay(req.date_from, i),
      morning: d.morning,
      afternoon: d.afternoon,
      evening: d.evening,
      meals: mealsText(d.meals),
      places: atts.map((x) => x.name),
      images: dayImages(atts),
    };
  });

  const [y, m, dd] = today.split("-").map(Number);
  const valid = new Date(Date.UTC(y, m - 1, dd + 7)).toISOString().slice(0, 10);
  const dur = nights > 0 ? `${nights + 1}N${nights}Đ` : "1 ngày";
  return {
    status: "draft",
    customer: { name: req.customer_name, company: req.company, phone: "", email: "" },
    program: {
      title: plan.title || `${req.area} ${dur}`,
      date_from: req.date_from,
      date_to: req.date_to,
      pax_text: paxText(req.adults, req.children),
      pax_count: pax,
      itinerary_note: "",
      tagline: plan.tagline,
      adults: req.adults,
      children: req.children,
    },
    options,
    notes: [...DEFAULT_NOTES],
    vat_rate: 8,
    valid_until: valid,
    sale_name: "",
    sale_phone: "",
    itinerary,
    included: includedList({ nights, items: options[0]?.items ?? [] }),
    excluded: [...DEFAULT_EXCLUDED],
    profit: req.profit,
  };
}
