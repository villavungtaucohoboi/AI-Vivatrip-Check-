// Dựng danh sách SLIDE cho báo giá dạng trình chiếu (trang khách /bg/<mã>). Hàm thuần — test được.
// Chỉ dùng dữ liệu gửi khách được (giá bán, tổng, giá/khách) — không có giá thu về / lợi nhuận.
import { cheapestOptionId, lineAmount, nightsBetween, optionTotals, perPax, qtyLabel, type OptionTotals } from "@/lib/quote-calc";
import { QUOTE_GROUPS, type QuoteDay, type QuoteGroup, type QuoteInput, type QuoteOption } from "@/lib/quote-types";

export interface PriceLine {
  id: string;
  name: string;
  note: string;
  qty: string;
  unitPrice: number | null;
  amount: number | null;
  vat: boolean;
}

export type Slide =
  | { kind: "cover"; hero: string; extras: string[]; title: string; tagline: string; dates: string; nights: number | null; pax: string; customer: string; number: string; validUntil: string | null }
  | { kind: "overview"; days: { n: number; title: string; date: string | null; places: string[] }[]; images: string[] }
  | { kind: "day"; n: number; day: QuoteDay; images: string[] }
  | { kind: "option"; index: number; count: number; option: QuoteOption; images: string[]; best: boolean; total: number; perPax: number | null; hasTbd: boolean }
  | { kind: "compare"; rows: { id: string; name: string; place: string; image: string; total: number; perPax: number | null; hasTbd: boolean; best: boolean }[] }
  | { kind: "price"; index: number; count: number; option: QuoteOption; totals: OptionTotals; perPax: number | null; groups: { group: QuoteGroup; lines: PriceLine[] }[] }
  | { kind: "terms"; included: string[]; excluded: string[]; notes: string[]; validUntil: string | null }
  | { kind: "contact"; saleName: string; salePhone: string };

const dmy = (iso: string | null | undefined) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");
export function dateRangeText(from: string | null, to: string | null): string {
  if (!from) return "";
  if (!to || to === from) return dmy(from);
  return from.slice(0, 7) === to.slice(0, 7) ? `${from.slice(8, 10)} – ${dmy(to)}` : `${dmy(from)} – ${dmy(to)}`;
}

const WEEKDAY = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
/** "2026-12-12" → "Thứ Bảy, 12/12/2026" */
export function dayLabel(iso: string | null): string {
  if (!iso) return "";
  const t = Date.parse(iso + "T00:00:00Z");
  if (Number.isNaN(t)) return "";
  return `${WEEKDAY[new Date(t).getUTCDay()]}, ${dmy(iso)}`;
}

/** Ảnh của 1 phương án cho slide: bộ ảnh (gallery) → ảnh đại diện */
export function optionImages(o: QuoteOption): string[] {
  const list = [...(o.gallery ?? []), o.image_url].filter(Boolean);
  return [...new Set(list)];
}

export function buildSlides(q: QuoteInput & { number?: string }): Slide[] {
  const opts = q.options;
  const best = cheapestOptionId(opts, q.vat_rate);
  const days = q.itinerary ?? [];
  const allOptImgs = opts.flatMap(optionImages);
  const hero = allOptImgs[0] ?? days.find((d) => d.images.length)?.images[0] ?? "";
  // Ngày chưa có ảnh điểm tham quan → mượn lần lượt ảnh nơi ở (không lặp ảnh bìa nếu còn ảnh khác)
  const pool = allOptImgs.length > 1 ? allOptImgs.filter((u) => u !== hero) : allOptImgs;

  // Ảnh phụ cho khung ghép ảnh trên bìa (màn hình lớn): ảnh ngày lịch trình trước, rồi ảnh nơi ở
  const allImgs = [...new Set([...days.flatMap((d) => d.images), ...allOptImgs])];
  const extras = allImgs.filter((u) => u !== hero).slice(0, 2);
  // Slide tổng quan: ưu tiên ảnh chưa dùng ở bìa
  const unused = allImgs.filter((u) => u !== hero && !extras.includes(u));
  const overviewImgs = (unused.length ? unused : allImgs).slice(0, 3);

  const slides: Slide[] = [
    {
      kind: "cover",
      hero,
      extras,
      title: q.program.title || "Chương trình du lịch",
      tagline: q.program.tagline ?? "",
      dates: dateRangeText(q.program.date_from, q.program.date_to),
      nights: nightsBetween(q.program.date_from, q.program.date_to),
      pax: q.program.pax_text || (q.program.pax_count ? `${q.program.pax_count} khách` : ""),
      customer: q.customer.company || q.customer.name,
      number: q.number ?? "",
      validUntil: q.valid_until,
    },
  ];

  if (days.length >= 2) slides.push({ kind: "overview", days: days.map((d, i) => ({ n: i + 1, title: d.title, date: d.date, places: d.places })), images: overviewImgs });
  days.forEach((d, i) => {
    const images = d.images.length ? d.images : pool.length ? [pool[i % pool.length]] : [];
    slides.push({ kind: "day", n: i + 1, day: d, images });
  });

  opts.forEach((o, i) => {
    const t = optionTotals(o, q.vat_rate);
    slides.push({ kind: "option", index: i + 1, count: opts.length, option: o, images: optionImages(o).slice(0, 6), best: o.id === best, total: t.total, perPax: perPax(t.total, q.program.pax_count), hasTbd: t.hasTbd });
  });

  if (opts.length >= 2) {
    slides.push({
      kind: "compare",
      rows: opts.map((o, i) => {
        const t = optionTotals(o, q.vat_rate);
        return { id: o.id, name: o.name || `Phương án ${i + 1}`, place: o.place, image: optionImages(o)[0] ?? "", total: t.total, perPax: perPax(t.total, q.program.pax_count), hasTbd: t.hasTbd, best: o.id === best };
      }),
    });
  }

  opts.forEach((o, i) => {
    const totals = optionTotals(o, q.vat_rate);
    const groups = QUOTE_GROUPS.filter((g) => o.items.some((it) => it.group === g)).map((g) => ({
      group: g,
      lines: o.items
        .filter((it) => it.group === g)
        .map((it) => ({ id: it.id, name: it.name || "—", note: it.note, qty: qtyLabel(it), unitPrice: it.unit_price, amount: lineAmount(it), vat: it.vat })),
    }));
    slides.push({ kind: "price", index: i + 1, count: opts.length, option: o, totals, perPax: perPax(totals.total, q.program.pax_count), groups });
  });

  const included = q.included ?? [];
  const excluded = q.excluded ?? [];
  if (included.length || excluded.length || q.notes.length) slides.push({ kind: "terms", included, excluded, notes: q.notes, validUntil: q.valid_until });
  slides.push({ kind: "contact", saleName: q.sale_name, salePhone: q.sale_phone });
  return slides;
}
