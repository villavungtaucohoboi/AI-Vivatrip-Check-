import { R2_PUBLIC_URL } from "@/lib/img-url";
import { DEPARTURES, IMG, MONTHS, OPTIONS, minPrice, optionOf, type CruiseImage, type CruiseOption } from "@/lib/luxury-cruises";

// TOUR TÀU THEO THÁNG (hàm thuần để test được). Admin xếp ở /admin/gia-tau; tháng nào Admin chưa lưu thì dùng lịch mẫu trong code.

export interface PlanDate {
  date: string;
  /** true = đã chốt; false = dự kiến */
  firm: boolean;
}
export interface PlanTour {
  slug: string;
  dates: PlanDate[];
  /** Giá theo tên hạng cabin; null = hiện "Liên hệ" */
  cabins: Record<string, { price: number | null; single: number | null }>;
  notes: string[];
}
export type PlanMonths = Record<string, PlanTour[]>;
export interface SavedPlan {
  /** Đổi mỗi lần lưu, để 2 người sửa cùng lúc không đè nhau */
  rev: string;
  months: PlanMonths;
  covers?: Covers;
}
/** Ảnh bìa Admin đã đổi, theo familyOf(tour); dùng chung cho mọi tháng */
export type Covers = Record<string, string>;
/** Các tour cùng lịch trình (sameAs) dùng chung ảnh bìa */
export const familyOf = (o: CruiseOption) => o.sameAs ?? o.slug;
/** Thư mục ảnh bìa Admin tải lên trong kho R2 */
export const COVER_DIR = "tau-bia";
/** Ảnh có sẵn của tour, để Admin chọn làm bìa */
export const imagesOf = (o: CruiseOption): CruiseImage[] =>
  [o.cover, o.hero, ...o.gallery, ...o.days.flatMap((d) => d.images)].filter((x, i, a): x is CruiseImage => !!x && a.findIndex((y) => y?.src === x.src) === i);
/** Đổi ảnh trên thẻ tour và ảnh đầu trang lịch trình */
export function withCover(o: CruiseOption, covers: Covers): CruiseOption {
  const src = covers[familyOf(o)];
  if (!src) return o;
  const cover = Object.values(IMG).find((x) => x.src === src) ?? { src, alt: `${o.name}, du thuyền ${o.ship}` };
  return { ...o, cover, hero: cover };
}

/** Tour mới thêm vào tháng: chưa có ngày, giá lấy theo giá gốc trong code */
export const newTour = (o: CruiseOption): PlanTour => ({
  slug: o.slug,
  dates: [],
  cabins: Object.fromEntries(o.cabins.map((c) => [c.name, { price: c.price ?? null, single: c.single ?? null }])),
  notes: o.priceNotes,
});

/** Lịch mẫu trong code: tour có ngày trong tháng; tour chưa có ngày nào thì tháng nào cũng hiện */
export const defaultMonth = (m: string): PlanTour[] =>
  OPTIONS.flatMap((o) => {
    const mine = DEPARTURES.filter((d) => d.option === o.slug && d.date.startsWith(m));
    if (!mine.length && DEPARTURES.some((d) => d.option === o.slug)) return [];
    const t = newTour(o);
    const own = mine.find((d) => d.price)?.price;
    if (own) t.cabins[o.cabins[0].name] = { price: own, single: null };
    return [{ ...t, dates: mine.map((d) => ({ date: d.date, firm: d.state === "chot" })) }];
  });

export const fullPlan = (saved: PlanMonths): PlanMonths => Object.fromEntries(MONTHS.map((m) => [m, saved[m] ?? defaultMonth(m)]));

/** Không đọc được kho: hiện "Liên hệ" thay vì lộ giá cũ có thể đã sai */
export const hidePrices = (plan: PlanMonths): PlanMonths =>
  Object.fromEntries(
    Object.entries(plan).map(([m, l]) => [m, l.map((t) => ({ ...t, notes: [], cabins: Object.fromEntries(Object.keys(t.cabins).map((k) => [k, { price: null, single: null }])) }))])
  );

/** 1 tour trong 1 tháng để hiện cho khách; o đã mang giá của tháng đó */
export interface MonthTour {
  o: CruiseOption;
  month: string;
  dates: PlanDate[];
  price: number | null;
  /** Chỉ có ngày dự kiến → giá là giá tham khảo */
  ref: boolean;
}
/** Tour của tháng, xếp theo ngày đi; bỏ ngày đã qua, tour chưa có ngày xếp cuối */
export function toursOfMonth(m: string, plan: PlanMonths, today: string, covers: Covers = {}): MonthTour[] {
  return (plan[m] ?? [])
    .flatMap((t): MonthTour[] => {
      const base = optionOf(t.slug);
      const dates = t.dates.filter((d) => d.date > today).sort((a, b) => a.date.localeCompare(b.date));
      if (!base || (t.dates.length && !dates.length)) return [];
      const o: CruiseOption = {
        ...withCover(base, covers),
        priceNotes: t.notes,
        cabins: base.cabins.map((c) => ({ ...c, price: t.cabins[c.name]?.price ?? undefined, single: t.cabins[c.name]?.single ?? undefined })),
      };
      return [{ o, month: m, dates, price: minPrice(o), ref: dates.length > 0 && !dates.some((d) => d.firm) }];
    })
    .sort((a, b) => (a.dates[0]?.date ?? "9").localeCompare(b.dates[0]?.date ?? "9"));
}

export const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
/** Ngày về = ngày đi + số đêm */
export const backOf = (o: CruiseOption, date: string) => addDays(date, Number(o.duration.match(/(\d+) đêm/)?.[1] ?? 0));

const realDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && addDays(s, 0) === s;

/** Kiểm tra dữ liệu Admin gửi lên. Trả lỗi bằng chữ hoặc dữ liệu sạch. */
export function cleanMonths(body: unknown): string | PlanMonths {
  const src = (body as { months?: unknown } | null)?.months;
  if (!src || typeof src !== "object" || Array.isArray(src)) return "Dữ liệu gửi lên không đúng";
  const out: PlanMonths = {};
  for (const [m, list] of Object.entries(src)) {
    if (!MONTHS.includes(m) || !Array.isArray(list) || list.length > 40) return "Tháng không đúng";
    const label = `Tháng ${Number(m.slice(5))}`;
    out[m] = [];
    for (const raw of list as Partial<PlanTour>[]) {
      const o = typeof raw?.slug === "string" ? optionOf(raw.slug) : null;
      if (!o) return `${label}: có tour không còn trong kho`;
      const at = `${label}, ${o.name}`;
      if (out[m].some((t) => t.slug === o.slug)) return `${at}: bị trùng 2 lần`;
      if (!Array.isArray(raw.dates) || raw.dates.length > 31) return `${at}: ngày đi không đúng`;
      const dates: PlanDate[] = [];
      for (const d of raw.dates) {
        if (!realDate(d?.date)) return `${at}: có ngày đi chưa chọn`;
        if (!d.date.startsWith(m)) return `${at}: ngày ${d.date.slice(8)}/${d.date.slice(5, 7)} không nằm trong tháng này`;
        if (dates.some((x) => x.date === d.date)) return `${at}: ngày ${d.date.slice(8)}/${d.date.slice(5, 7)} bị nhập 2 lần`;
        dates.push({ date: d.date, firm: d.firm === true });
      }
      const cabins: PlanTour["cabins"] = {};
      for (const c of o.cabins) {
        const row = raw.cabins?.[c.name];
        const price = row?.price ?? null;
        const single = row?.single ?? null;
        for (const v of [price, single])
          if (v !== null && !(typeof v === "number" && Number.isInteger(v) && v >= 100_000 && v <= 1_000_000_000)) return `${at}: giá "${c.name}" phải từ 100.000đ đến 1 tỷ, hoặc để trống`;
        cabins[c.name] = { price, single };
      }
      const notes = raw.notes;
      if (!Array.isArray(notes) || notes.length > 10 || notes.some((x) => typeof x !== "string" || x.length > 300)) return `${at}: ghi chú tối đa 10 dòng, mỗi dòng 300 ký tự`;
      out[m].push({ slug: o.slug, dates: dates.sort((a, b) => a.date.localeCompare(b.date)), cabins, notes: [...new Set(notes.map((x) => x.trim()).filter(Boolean))] });
    }
  }
  return out;
}

const UPLOADED = new RegExp(`^${R2_PUBLIC_URL.replace(/[.]/g, "\\.")}/${COVER_DIR}/[a-z0-9-]+\\.(webp|jpg)$`);
/** Ảnh bìa gửi lên: null = dùng lại ảnh gốc */
export function cleanCovers(body: unknown): string | Record<string, string | null> {
  const src = (body as { covers?: unknown } | null)?.covers ?? {};
  if (typeof src !== "object" || Array.isArray(src)) return "Ảnh bìa không đúng";
  const out: Record<string, string | null> = {};
  for (const [slug, v] of Object.entries(src as object)) {
    const o = optionOf(slug);
    if (!o || familyOf(o) !== slug) return "Ảnh bìa của tour không còn trong kho";
    if (v !== null && !(typeof v === "string" && (UPLOADED.test(v) || imagesOf(o).some((x) => x.src === v)))) return `Ảnh bìa ${o.name} không đúng`;
    out[slug] = v;
  }
  return out;
}
