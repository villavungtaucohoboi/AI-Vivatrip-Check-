import type { Product } from "@/lib/types";

/** Villa / homestay chưa có ảnh nào (chưa có ảnh bìa) → ẩn với Sale cho tới khi Admin up ảnh. (Tách riêng để dùng được trong hàm thuần / test.) */
export const isHiddenNoPhoto = (p: Pick<Product, "type" | "thumbnail_url">) =>
  (p.type === "villa" || p.type === "homestay") && !p.thumbnail_url?.trim();
