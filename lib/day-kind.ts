import type { CruiseDay } from "@/lib/luxury-cruises";

// Suy ra loại ngày và giờ tàu từ chính nội dung lịch trình, không gõ lại (hàm thuần để test được).
export type DayKind = "bay" | "cang" | "bien" | "bo";

const arrive = (d: CruiseDay) => d.items.find((x) => x.t && /^Tàu (cập|tiến|đến|thả neo)/.test(x.d))?.t;
const leave = (d: CruiseDay) => d.items.find((x) => x.t && /^Tàu rời/.test(x.d))?.t ?? d.items.map((x) => x.d.match(/(\d\d:\d\d) tàu (rời|đi|khởi hành)/)?.[1]).find(Boolean);

/** Ngày bay, ngày tàu ghé bến, ngày trên biển hay ngày tham quan trên bờ */
export function dayKind(d: CruiseDay): DayKind {
  if (/Lên du thuyền/.test(d.title)) return "cang";
  if (/Việt Nam|TP\.HCM|^Đến /.test(d.title)) return "bay";
  if (/vẹn trên biển|Glacier/.test(d.title)) return "bien";
  return arrive(d) || leave(d) || d.items.some((x) => /rời tàu|trên tàu|trở lại tàu/i.test(x.d)) ? "cang" : "bo";
}
/** Dòng nhỏ dưới tên ngày: giờ tàu ghé bến; không có giờ thì ghi bữa ăn */
export function daySub(d: CruiseDay) {
  const inn = arrive(d);
  const out = leave(d);
  if (dayKind(d) !== "bay") {
    if (inn && out) return `Tàu ghé ${inn} – ${out}`;
    if (out) return `Tàu rời bến ${out}`;
    if (inn) return `Tàu cập bến ${inn}`;
  }
  return /sáng|trưa|tối|bữa/i.test(d.meals) ? `Bữa ăn: ${d.meals[0].toLowerCase()}${d.meals.slice(1)}` : d.meals;
}
