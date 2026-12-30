// CHƯƠNG TRÌNH RIÊNG Hạ Long – Yên Tử – Quang Hanh: giá, ngày đi, số khách Admin tự điền ở /admin/gia-ha-long (hàm thuần để test được).
export const SOLO_PATH = "/ha-long-yen-tu-quang-hanh";
export interface SoloInfo {
  /** Giá bán mỗi khách; null = chưa có giá, trang khách hiện "Liên hệ" */
  price: number | null;
  /** "" = chưa chốt */
  dates: string;
  guests: string;
}
export const EMPTY_SOLO: SoloInfo = { price: null, dates: "", guests: "" };
export const vnd = (n: number) => `${new Intl.NumberFormat("vi-VN").format(n)}đ`;
const text = (x: unknown) => (typeof x === "string" ? x.trim().replace(/\s+/g, " ") : "");

/** Trả câu báo lỗi nếu dữ liệu sai */
export function cleanSolo(raw: unknown): SoloInfo | string {
  const r = (raw ?? {}) as Record<string, unknown>;
  const price = r.price ?? null;
  if (price !== null && (typeof price !== "number" || !Number.isInteger(price) || price < 100_000 || price > 5_000_000_000)) return "Giá phải là số tiền đồng, từ 100.000 trở lên. Chưa có giá thì để trống.";
  const dates = text(r.dates);
  const guests = text(r.guests);
  if (dates.length > 60 || guests.length > 60) return "Ngày đi và số khách tối đa 60 ký tự.";
  return { price: price as number | null, dates, guests };
}
