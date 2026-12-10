import type { Product } from "@/lib/types";
import { groupKeyOf } from "@/lib/hotel-group";

/** Villa / homestay chưa có ảnh nào (chưa có ảnh bìa) → ẩn với Sale cho tới khi Admin up ảnh. (Tách riêng để dùng được trong hàm thuần / test.) */
export const isHiddenNoPhoto = (p: Pick<Product, "type" | "thumbnail_url">) =>
  (p.type === "villa" || p.type === "homestay") && !p.thumbnail_url?.trim();

type Vis = Pick<Product, "id" | "type" | "thumbnail_url" | "product_name"> & { group_key?: string | null };

/**
 * Lọc sản phẩm hiện cho Sale:
 * - villa / homestay chưa có ảnh bìa → ẩn;
 * - khách sạn / resort: cả nhóm (mọi đối tác cùng khách sạn) chưa dòng nào có ảnh bìa → ẩn cả nhóm.
 *   Chỉ cần 1 đối tác có ảnh là cả nhóm hiện (ảnh dùng chung).
 */
export function filterVisible<T extends Vis>(products: T[]): T[] {
  const hotelHasPhoto = new Set<string>();
  for (const p of products) {
    if ((p.type === "hotel" || p.type === "resort") && p.thumbnail_url?.trim()) hotelHasPhoto.add(groupKeyOf(p));
  }
  return products.filter((p) => {
    if (p.type === "hotel" || p.type === "resort") return hotelHasPhoto.has(groupKeyOf(p));
    return !isHiddenNoPhoto(p);
  });
}
