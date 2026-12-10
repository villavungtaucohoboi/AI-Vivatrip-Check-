// Hằng số nhẹ cho form "Tạo báo giá bằng AI" (tách riêng để trình duyệt không phải tải logic tính giá).
export type StayType = "" | "villa" | "resort" | "hotel";
export const STAY_TYPE_LABEL: Record<StayType, string> = { "": "Tất cả", villa: "Villa", resort: "Resort", hotel: "Khách sạn" };

/** Khu vực gợi ý cho ô chọn (gõ tự do vẫn được) */
export const AREA_SUGGESTIONS = ["Ba Vì", "Sóc Sơn", "Tam Đảo", "Đại Lải", "Hòa Bình", "Mai Châu", "Ninh Bình", "Hạ Long", "Sapa", "Mộc Châu", "Sơn Tây", "Thạch Thất", "Đà Lạt", "Đà Nẵng", "Phú Quốc", "Nha Trang", "Phan Thiết"];
