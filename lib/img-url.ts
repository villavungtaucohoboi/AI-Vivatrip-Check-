/** Địa chỉ xem ảnh trong kho R2 (Cloudflare). */
export const R2_PUBLIC_URL = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "https://anh.vivatrip.vn").replace(/\/$/, "");

const SB_WITH_THUMB = /\/product-images\/(hotels|attractions)\/[^/]+\/\d+\.webp$/i;

/**
 * Ảnh NHỎ (~25KB) của 1 ảnh trong kho R2: ".../01-abc.webp" → ".../01-abc_t.webp".
 * Ảnh khách sạn / điểm tham quan trên Supabase (product-images/hotels|attractions/<slug>/NN.webp) cũng có bản "_t".
 * Ảnh cũ khác trên Supabase không có bản nhỏ → trả về nguyên link.
 */
export function thumbOf(url: string | null | undefined): string {
  if (!url) return "";
  if ((!url.startsWith(R2_PUBLIC_URL) && !SB_WITH_THUMB.test(url)) || /_t\.(webp|jpe?g)$/i.test(url)) return url;
  return url.replace(/\.(webp|jpe?g)$/i, "_t.$1");
}
