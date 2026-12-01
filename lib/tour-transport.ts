import type { Tour } from "@/lib/tour-types";

// 1/12 (chủ CRM): CHỈ gắn 🚌 cho tour TRUNG QUỐC có GHI RÕ đi ô tô / qua cửa khẩu (tên tour, tuyến, hoặc ô "hãng bay" ghi "Ô tô").
// Còn lại coi là đi máy bay → không gắn gì. Không đoán theo lịch trình (hay sai).
const BUS = /cửa khẩu|hữu nghị|hà khẩu|lào cai|móng cái|đông hưng|bằng tường|lạng sơn|đường bộ|(?<!\p{L})ô ?tô(?!\p{L})/iu; // \b không dùng được với chữ có dấu

export function transportOf(t: Pick<Tour, "name" | "route_text" | "airline" | "flights" | "country">): string[] {
  if (!/trung quốc|china/i.test(t.country ?? "")) return [];
  const air = `${t.airline ?? ""} ${t.flights ?? ""}`.trim();
  if (air && !BUS.test(air)) return []; // đã ghi hãng bay / chuyến bay → bay
  return BUS.test(`${t.name} ${t.route_text ?? ""} ${air}`) ? ["bus"] : [];
}
