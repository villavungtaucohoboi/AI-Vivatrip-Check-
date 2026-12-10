import type { Product } from "@/lib/types";

/**
 * GỘP ĐỐI TÁC: cùng 1 khách sạn có thể có giá từ nhiều đối tác (Mustgo, đối tác B…),
 * mỗi đối tác là 1 sản phẩm riêng. Các sản phẩm cùng "nhóm" = cùng khách sạn.
 * Nhóm = cột group_key (Admin tự đặt khi tên khác nhau), mặc định suy ra từ TÊN.
 */
export function hotelKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/\b(hotel|resort|khach san|and|&|spa|the)\b/g, " ")
    .replace(/[^a-z0-9]+/g, "");
}
export function groupKeyOf(p: Pick<Product, "product_name"> & { group_key?: string | null }): string {
  return p.group_key?.trim() ? hotelKey(p.group_key) : hotelKey(p.product_name);
}
/** "Mustgo · 092 5959 777" → "mustgo" (so sánh đối tác) */
export function sourceKey(s: string | null | undefined): string {
  return (s ?? "").split(/[·|,(-]/)[0].normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}
export function sourceLabel(s: string | null | undefined): string {
  return (s ?? "").split("·")[0].trim() || "Chưa ghi đối tác";
}

/**
 * Trang Quản lý: gom các dòng CÙNG 1 khách sạn/resort (nhiều đối tác) thành 1 nhóm, giữ thứ tự xuất hiện.
 * Villa/homestay luôn đứng riêng. Trong nhóm: dòng giá rẻ nhất đứng đầu.
 */
export function bundleByHotel<T extends { id: string; type: string; product_name: string; area: string | null; price: number | null; group_key?: string | null }>(items: T[]): T[][] {
  const order: string[] = [];
  const by = new Map<string, T[]>();
  for (const p of items) {
    const k = p.type === "hotel" || p.type === "resort" ? `h|${groupKeyOf(p)}|${hotelKey(p.area ?? "")}` : `p|${p.id}`;
    if (!by.has(k)) {
      by.set(k, []);
      order.push(k);
    }
    by.get(k)!.push(p);
  }
  return order.map((k) => [...by.get(k)!].sort((a, b) => (a.price ?? 1e12) - (b.price ?? 1e12)));
}

/** Mỗi khách sạn chỉ hiện tối đa 3 đối tác GIÁ TỐT NHẤT (rẻ nhất lên đầu); đối tác đắt hơn vẫn lưu nhưng ẩn khỏi so giá */
export const MAX_PARTNERS = 3;
