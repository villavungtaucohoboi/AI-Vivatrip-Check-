import "server-only";
import { unstable_cache } from "next/cache";
import { applyPrices, hidePrices, type SavedPrice, type SavedPrices } from "@/lib/cruise-price-core";
import { OPTIONS } from "@/lib/luxury-cruises";
import { presign, r2Ready } from "@/lib/r2";

// Giá tàu Admin sửa ở /admin/gia-tau, cất 1 file trong kho R2. File này AI CŨNG ĐỌC ĐƯỢC: chỉ để giá bán, không để giá nhập / com.
const KEY = "cau-hinh/gia-tau.json";
export const PRICE_TAG = "cruise-prices";

const DENIED = "Kho R2 từ chối mã truy cập. Kiểm tra R2_ACCESS_KEY_ID và R2_SECRET_ACCESS_KEY trên Vercel.";

export async function readPrices(): Promise<SavedPrices> {
  const res = await fetch(presign("GET", KEY, 60), { cache: "no-store" });
  if (res.status === 404) return {};
  if (res.status === 401 || res.status === 403) throw new Error(DENIED);
  if (!res.ok) throw new Error(`Không đọc được kho giá (${res.status})`);
  return (await res.json()) as SavedPrices;
}
export async function writePrice(slug: string, price: SavedPrice) {
  const all = { ...(await readPrices()), [slug]: price };
  const res = await fetch(presign("PUT", KEY, 60), { method: "PUT", body: JSON.stringify(all), headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (!res.ok) throw new Error(`Không lưu được giá (${res.status})`);
}

const cached = unstable_cache(readPrices, [PRICE_TAG], { tags: [PRICE_TAG], revalidate: 3600 });

/** Các phương án kèm giá mới nhất, dùng cho trang gửi khách */
export async function getOptions() {
  if (r2Ready()) return OPTIONS;
  try {
    return applyPrices(OPTIONS, await cached());
  } catch (e) {
    console.error("[gia-tau]", e);
    // Mã R2 sai thì Admin cũng không lưu được giá nào → giá trong code vẫn đúng. Lỗi tạm thời khác → ẩn giá.
    if ((e as Error).message === DENIED) return OPTIONS;
    return hidePrices(OPTIONS);
  }
}
