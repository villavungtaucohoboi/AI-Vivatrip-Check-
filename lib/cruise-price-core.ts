import type { CruiseOption } from "@/lib/luxury-cruises";

/** Giá Admin đã sửa, theo slug phương án. Ghi đè giá trong lib/luxury-cruises.ts. */
export interface SavedPrice {
  cabins: Record<string, { price: number | null; single: number | null }>;
  priceNotes: string[];
}
export type SavedPrices = Record<string, SavedPrice>;

/** Ghép giá đã sửa vào các phương án; dòng nào chưa sửa thì giữ giá gốc trong code. */
export function applyPrices(options: CruiseOption[], saved: SavedPrices): CruiseOption[] {
  return options.map((o) => {
    const s = saved[o.slug];
    if (!s) return o;
    return {
      ...o,
      priceNotes: s.priceNotes,
      cabins: o.cabins.map((c) => {
        const v = s.cabins[c.name];
        return v ? { ...c, price: v.price ?? undefined, single: v.single ?? undefined } : c;
      }),
    };
  });
}
/** Không đọc được kho giá: hiện "Liên hệ" thay vì lộ giá cũ có thể đã sai. */
export const hidePrices = (options: CruiseOption[]): CruiseOption[] =>
  options.map((o) => ({ ...o, priceNotes: [], cabins: o.cabins.map((c) => ({ ...c, price: undefined, single: undefined })) }));

/** Kiểm tra dữ liệu Admin gửi lên. Trả lỗi bằng chữ hoặc giá sạch. */
export function cleanPrice(o: CruiseOption, body: unknown): string | SavedPrice {
  const b = (body ?? {}) as { cabins?: Record<string, { price?: unknown; single?: unknown }>; priceNotes?: unknown };
  const cabins: SavedPrice["cabins"] = {};
  for (const c of o.cabins) {
    const row = b.cabins?.[c.name];
    if (!row) return `Thiếu giá "${c.name}"`;
    for (const v of [row.price, row.single])
      if (v !== null && !(typeof v === "number" && Number.isInteger(v) && v >= 100_000 && v <= 1_000_000_000))
        return `Giá "${c.name}" phải từ 100.000đ đến 1 tỷ, hoặc để trống`;
    cabins[c.name] = { price: row.price as number | null, single: row.single as number | null };
  }
  if (!Array.isArray(b.priceNotes) || b.priceNotes.length > 10 || b.priceNotes.some((x) => typeof x !== "string" || x.length > 300))
    return "Ghi chú giá tối đa 10 dòng, mỗi dòng 300 ký tự";
  return { cabins, priceNotes: [...new Set((b.priceNotes as string[]).map((x) => x.trim()).filter(Boolean))] };
}
