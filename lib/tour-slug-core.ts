import { cleanTourName } from "@/lib/tour-pdf-layout";
import type { Tour } from "@/lib/tour-types";

// Phần THUẦN (không đọc DB) của link lịch trình /lt/<tên> — để chạy thử được.
export type LtLite = Pick<Tour, "id" | "name" | "country" | "days" | "nights" | "from_city">;

export function slugBase(t: Pick<Tour, "name" | "days" | "nights">): string {
  const s = cleanTourName(t.name)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
    .replace(/-$/, "");
  const dur = t.days ? `-${t.days}n${t.nights ?? t.days - 1}d` : "";
  return (s || "tour") + dur;
}

/** Link (phần sau /lt/) cho 1 tour: tên gọn nếu không trùng, trùng thì thêm 6 ký tự mã */
export function slugFor(t: LtLite, all: LtLite[]): string {
  const base = slugBase(t);
  return all.filter((x) => slugBase(x) === base).length > 1 ? `${base}-${t.id.slice(0, 6)}` : base;
}

