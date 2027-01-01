import { R2_PUBLIC_URL } from "@/lib/img-url";
import { DEPARTURES, IMG, MONTHS, OPTIONS, minPrice, optionOf, type CruiseImage, type CruiseOption } from "@/lib/luxury-cruises";

// TOUR TÀU THEO THÁNG (hàm thuần để test được). Admin xếp ở /admin/gia-tau; tháng nào Admin chưa lưu thì dùng lịch mẫu trong code.

export interface PlanDate {
  date: string;
  /** true = đã chốt; false = dự kiến */
  firm: boolean;
}
/** Bảng giá + ghi chú; giá null = hiện "Liên hệ" */
export interface Price {
  cabins: Record<string, { price: number | null; single: number | null }>;
  notes: string[];
}
export interface PlanTour {
  slug: string;
  dates: PlanDate[];
  /** Giá riêng của tháng này; null = đồng bộ theo giá chung */
  own: Price | null;
  /** true = Admin tạm ẩn khỏi trang khách trong tháng này */
  off?: true;
}
export type PlanMonths = Record<string, PlanTour[]>;
/** Phần dùng chung cho mọi tháng, theo familyOf(tour). Không có = dùng bản gốc trong code */
export interface Extras {
  covers: Record<string, string>;
  names: Record<string, string>;
  prices: Record<string, Price>;
  /** Tăng (+) / giảm (−) % giá cả tháng, theo tháng: { "2027-06": 10 }. Giá Admin nhập giữ nguyên, chỉ giá khách thấy đổi. */
  percents: Record<string, number>;
}
export interface SavedPlan extends Extras {
  /** Đổi mỗi lần lưu, để 2 người sửa cùng lúc không đè nhau */
  rev: string;
  months: PlanMonths;
  /** Các tour đã có trong kho lúc lưu. Tour thêm vào code sau đó tự hiện ở cả tháng Admin đã lưu; Admin bỏ rồi thì không hiện lại. */
  known: string[];
}
export const NO_EXTRAS: Extras = { covers: {}, names: {}, prices: {}, percents: {} };
export const MAX_PERCENT = 50;
/** Giá sau khi tăng / giảm %, làm tròn nghìn đồng */
export const withPercent = (n: number, pct = 0) => (pct ? Math.round((n * (100 + pct)) / 100_000) * 1000 : n);
/** Đổi % cho cả bảng giá, gồm phụ thu ở một mình và số tiền viết trong ghi chú (VD "22.999.000đ") */
export const scalePrice = (p: Price, pct = 0): Price =>
  !pct
    ? p
    : {
        cabins: Object.fromEntries(Object.entries(p.cabins).map(([k, c]) => [k, { price: c.price && withPercent(c.price, pct), single: c.single && withPercent(c.single, pct) }])),
        notes: p.notes.map((x) => x.replace(/\d{1,3}(?:\.\d{3})+(?=\s*(?:đ|₫|VNĐ|đồng))/gi, (n) => new Intl.NumberFormat("vi-VN").format(withPercent(Number(n.replace(/\./g, "")), pct)))),
      };
/** Các tour cùng lịch trình (sameAs) dùng chung ảnh bìa */
export const familyOf = (o: CruiseOption) => o.sameAs ?? o.slug;
/** Thư mục ảnh bìa Admin tải lên trong kho R2 */
export const COVER_DIR = "tau-bia";
/** Ảnh có sẵn của tour, để Admin chọn làm bìa */
export const imagesOf = (o: CruiseOption): CruiseImage[] =>
  [o.cover, o.hero, ...o.gallery, ...o.days.flatMap((d) => d.images)].filter((x, i, a): x is CruiseImage => !!x && !x.small && a.findIndex((y) => y?.src === x.src) === i);
/** Gắn ảnh bìa và tên Admin đã đổi */
export function customize(o: CruiseOption, x: Extras): CruiseOption {
  const f = familyOf(o);
  const name = x.names[f];
  const out = name ? { ...o, name, leg: name } : o;
  const src = x.covers[f];
  if (!src) return out;
  const cover = Object.values(IMG).find((i) => i.src === src) ?? { src, alt: `${out.name}, du thuyền ${o.ship}` };
  return { ...out, cover, hero: cover };
}
/** Giá gốc trong code */
export const basePrice = (o: CruiseOption): Price => ({
  cabins: Object.fromEntries(o.cabins.map((c) => [c.name, { price: c.price ?? null, single: c.single ?? null }])),
  notes: o.priceNotes,
});
export const newTour = (slug: string): PlanTour => ({ slug, dates: [], own: null });

const FIRST = ["genting-dream-thang-1", "genting-dream-tet", "genting-dream-thang-3", "star-voyager-hong-kong", "navigator-of-the-seas", "genting-dream-penang"];
/** Ảnh bìa đã tải lên nhưng chụp nhầm con tàu khác: bỏ qua, tour dùng lại ảnh gốc */
const WRONG_SHIP = ["genting-dream-penang-my5comt9.webp"];
/** Đọc file đã lưu, kể cả bản cũ (mỗi tháng tự ghi giá, chưa có giá chung) */
export function normalize(raw: unknown): SavedPlan {
  const r = (raw ?? {}) as Partial<SavedPlan>;
  const tour = (t: PlanTour & Partial<Price>): PlanTour => {
    if (t.own !== undefined || !t.cabins) return { slug: t.slug, dates: t.dates, own: t.own ?? null, ...(t.off && { off: true }) };
    const own: Price = { cabins: t.cabins, notes: t.notes ?? [] };
    const o = optionOf(t.slug);
    return { slug: t.slug, dates: t.dates, own: o && samePrice(own, basePrice(o)) ? null : own };
  };
  const known = r.known ?? FIRST;
  const fresh = (m: string, l: PlanTour[]) => defaultMonth(m).filter((t) => !known.includes(t.slug) && !l.some((x) => x.slug === t.slug));
  return { rev: r.rev ?? "", months: Object.fromEntries(Object.entries(r.months ?? {}).map(([m, l]) => [m, [...l.map(tour), ...fresh(m, l)]])), known: OPTIONS.map((o) => o.slug), covers: Object.fromEntries(Object.entries(r.covers ?? {}).filter(([, src]) => !WRONG_SHIP.some((f) => src.endsWith(`/${f}`)))), names: r.names ?? {}, prices: r.prices ?? {}, percents: r.percents ?? {} };
}
export const samePrice = (a: Price, b: Price) =>
  a.notes.join("\n") === b.notes.join("\n") && Object.keys({ ...a.cabins, ...b.cabins }).every((k) => (a.cabins[k]?.price ?? null) === (b.cabins[k]?.price ?? null) && (a.cabins[k]?.single ?? null) === (b.cabins[k]?.single ?? null));

/** Lịch mẫu trong code: tour có ngày trong tháng; tour chưa có ngày nào thì tháng nào cũng hiện */
export const defaultMonth = (m: string): PlanTour[] =>
  OPTIONS.flatMap((o) => {
    const mine = DEPARTURES.filter((d) => d.option === o.slug && d.date.startsWith(m));
    if (o.season && !o.season.includes(Number(m.slice(5)))) return [];
    if (!mine.length && !o.season && DEPARTURES.some((d) => d.option === o.slug)) return [];
    const special = mine.find((d) => d.price)?.price;
    const b = basePrice(o);
    const own = special ? { ...b, cabins: { ...b.cabins, [o.cabins[0].name]: { price: special, single: null } } } : null;
    return [{ slug: o.slug, dates: mine.map((d) => ({ date: d.date, firm: d.state === "chot" })), own }];
  });

export const fullPlan = (saved: PlanMonths): PlanMonths => Object.fromEntries(MONTHS.map((m) => [m, saved[m] ?? defaultMonth(m)]));

/** Không đọc được kho: hiện "Liên hệ" thay vì lộ giá cũ có thể đã sai */
export const hidePrices = (plan: PlanMonths): PlanMonths => Object.fromEntries(Object.entries(plan).map(([m, l]) => [m, l.map((t) => ({ ...t, own: { cabins: {}, notes: [] } }))]));

/** 1 tour trong 1 tháng để hiện cho khách; o đã mang giá của tháng đó */
export interface MonthTour {
  o: CruiseOption;
  month: string;
  dates: PlanDate[];
  price: number | null;
  /** Chỉ có ngày dự kiến → giá là giá tham khảo */
  ref: boolean;
}
/** Tour của tháng, xếp theo ngày đi; bỏ tour đang ẩn, ngày đã qua, tour chưa có ngày xếp cuối */
export function toursOfMonth(m: string, plan: PlanMonths, today: string, extras: Extras = NO_EXTRAS): MonthTour[] {
  return (plan[m] ?? [])
    .flatMap((t): MonthTour[] => {
      const base = optionOf(t.slug);
      const dates = t.dates.filter((d) => d.date > today).sort((a, b) => a.date.localeCompare(b.date));
      if (!base || t.off || (t.dates.length && !dates.length)) return [];
      const p = scalePrice(t.own ?? extras.prices[familyOf(base)] ?? basePrice(base), extras.percents[m]);
      const o: CruiseOption = {
        ...customize(base, extras),
        priceNotes: p.notes,
        cabins: base.cabins.map((c) => ({ ...c, price: p.cabins[c.name]?.price ?? undefined, single: p.cabins[c.name]?.single ?? undefined })),
      };
      return [{ o, month: m, dates, price: minPrice(o), ref: dates.length > 0 && !dates.some((d) => d.firm) }];
    })
    .sort((a, b) => (a.dates[0]?.date ?? "9").localeCompare(b.dates[0]?.date ?? "9"));
}

export const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
/** Ngày về = ngày đi + số đêm */
export const backOf = (o: CruiseOption, date: string) => addDays(date, Number(o.duration.match(/(\d+) đêm/)?.[1] ?? 0));

const realDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && addDays(s, 0) === s;

/** Kiểm tra 1 bảng giá. Trả lỗi bằng chữ hoặc giá sạch. */
function cleanPrice(o: CruiseOption, raw: unknown, at: string): string | Price {
  const r = (raw ?? {}) as Partial<Price>;
  const cabins: Price["cabins"] = {};
  for (const c of o.cabins) {
    const price = r.cabins?.[c.name]?.price ?? null;
    const single = r.cabins?.[c.name]?.single ?? null;
    for (const v of [price, single])
      if (v !== null && !(typeof v === "number" && Number.isInteger(v) && v >= 100_000 && v <= 1_000_000_000)) return `${at}: giá "${c.name}" phải từ 100.000đ đến 1 tỷ, hoặc để trống`;
    cabins[c.name] = { price, single };
  }
  const notes = r.notes;
  if (!Array.isArray(notes) || notes.length > 10 || notes.some((x) => typeof x !== "string" || x.length > 300)) return `${at}: ghi chú tối đa 10 dòng, mỗi dòng 300 ký tự`;
  return { cabins, notes: [...new Set(notes.map((x) => x.trim()).filter(Boolean))] };
}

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
        const show = `${d.date.slice(8)}/${d.date.slice(5, 7)}/${d.date.slice(0, 4)}`;
        if (!d.date.startsWith(m)) return `${at}: ngày ${show} nằm ngoài các tháng đang bán (1 đến 10/2027)`;
        if (dates.some((x) => x.date === d.date)) return `${at}: ngày ${show} bị nhập 2 lần`;
        dates.push({ date: d.date, firm: d.firm === true });
      }
      const own = raw.own ? cleanPrice(o, raw.own, at) : null;
      if (typeof own === "string") return own;
      out[m].push({ slug: o.slug, dates: dates.sort((a, b) => a.date.localeCompare(b.date)), own, ...(raw.off === true && { off: true }) });
    }
  }
  return out;
}

const UPLOADED = new RegExp(`^${R2_PUBLIC_URL.replace(/[.]/g, "\\.")}/${COVER_DIR}/[a-z0-9-]+\\.(webp|jpg)$`);
export type ExtrasPatch = { [K in keyof Extras]: Record<string, Extras[K][string] | null> };
/** Ảnh bìa, tên, giá chung, % theo tháng gửi lên: null = dùng lại bản gốc */
export function cleanExtras(body: unknown): string | ExtrasPatch {
  const out: ExtrasPatch = { covers: {}, names: {}, prices: {}, percents: {} };
  const pct = (body as { percents?: unknown } | null)?.percents ?? {};
  if (typeof pct !== "object" || Array.isArray(pct)) return "Dữ liệu gửi lên không đúng";
  for (const [m, v] of Object.entries(pct as object)) {
    if (!MONTHS.includes(m)) return "Tháng không đúng";
    if (v !== null && !(Number.isInteger(v) && Math.abs(v) <= MAX_PERCENT)) return `Tháng ${Number(m.slice(5))}: mức tăng giảm phải là số nguyên, tối đa ${MAX_PERCENT}%`;
    out.percents[m] = v || null;
  }
  for (const k of ["covers", "names", "prices"] as const) {
    const src = (body as Record<string, unknown> | null)?.[k] ?? {};
    if (typeof src !== "object" || Array.isArray(src)) return "Dữ liệu gửi lên không đúng";
    for (const [slug, v] of Object.entries(src as object)) {
      const o = optionOf(slug);
      if (!o || familyOf(o) !== slug) return "Có tour không còn trong kho";
      if (v === null) out[k][slug] = null;
      else if (k === "covers") {
        if (!(typeof v === "string" && (UPLOADED.test(v) || imagesOf(o).some((x) => x.src === v)))) return `Ảnh bìa ${o.name} không đúng`;
        out.covers[slug] = v;
      } else if (k === "names") {
        const name = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
        if (name.length < 3 || name.length > 100) return `Tên chuyến "${o.name}" phải từ 3 đến 100 ký tự`;
        out.names[slug] = name;
      } else {
        const p = cleanPrice(o, v, `Giá chung, ${o.name}`);
        if (typeof p === "string") return p;
        out.prices[slug] = p;
      }
    }
  }
  return out;
}

const famOf = (slug: string) => {
  const o = optionOf(slug);
  return o ? familyOf(o) : slug;
};
/** Ngày đi nằm sai tháng thì chuyển sang đúng tháng (tháng đó chưa có tour thì thêm tour, giá theo giá chung) */
export function settleDates(plan: PlanMonths): PlanMonths {
  const out: PlanMonths = Object.fromEntries(Object.entries(plan).map(([m, l]) => [m, [...l]]));
  for (const [m, l] of Object.entries(plan))
    for (const t of l) {
      const away = t.dates.filter((d) => realDate(d.date) && !d.date.startsWith(m) && MONTHS.includes(d.date.slice(0, 7)));
      if (!away.length) continue;
      out[m] = out[m].map((x) => (x.slug === t.slug ? { ...x, dates: x.dates.filter((d) => !away.includes(d)) } : x));
      for (const d of away) {
        const to = d.date.slice(0, 7);
        const has = out[to].find((x) => famOf(x.slug) === famOf(t.slug));
        if (!has) out[to] = [...out[to], { ...newTour(t.slug), dates: [d] }];
        else if (!has.dates.some((x) => x.date === d.date)) out[to] = out[to].map((x) => (x === has ? { ...x, dates: [...x.dates, d].sort((a, b) => (a.date || "9").localeCompare(b.date || "9")) } : x));
      }
    }
  return out;
}
/** Ngày gõ tay → "2027-06-15". Nhận 15/6, 15-06-27, 15/06/2027, 1506, 15062027; thiếu năm thì lấy `year`. Sai → null */
export function typedDate(text: string, year: string): string | null {
  const s = text.trim();
  const [, d, m, y = year] = s.match(/^(\d{2})(\d{2})(\d{4}|\d{2})?$/) ?? s.match(/^(\d{1,2})[\s/.-]+(\d{1,2})(?:[\s/.-]+(\d{4}|\d{2}))?$/) ?? [];
  if (!d) return null;
  const iso = `${y.length === 2 ? `20${y}` : y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  return realDate(iso) ? iso : null;
}
/** Các ngày của 1 tháng, viết gọn trong bảng tổng: "6, 13, 20?" (? = dự kiến) */
export const datesText = (l: PlanDate[], m: string) =>
  l.filter((d) => d.date).map((d) => `${Number(d.date.slice(8))}${d.date.startsWith(m) ? "" : `/${Number(d.date.slice(5, 7))}`}${d.firm ? "" : "?"}`).join(", ");
/** Đọc ngược lại "6, 13, 20?" hoặc "6/3; 13/4". Sai 1 ngày → null */
export function typedDates(text: string, m: string, old: PlanDate[] = []): PlanDate[] | null {
  const out = new Map<string, PlanDate>();
  for (const x of text.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean)) {
    const maybe = x.endsWith("?");
    const s = x.replace(/\s*\?$/, "");
    const date = typedDate(/^\d{1,2}$/.test(s) ? `${s}/${m.slice(5)}` : s, m.slice(0, 4));
    if (!date) return null;
    out.set(date, { ...old.find((d) => d.date === date), date, firm: !maybe });
  }
  return [...out.values()].sort((a, b) => a.date.localeCompare(b.date));
}
