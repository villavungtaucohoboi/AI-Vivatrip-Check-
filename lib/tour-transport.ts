import type { Tour } from "@/lib/tour-types";

// Phương tiện chính của tour (CRM gắn biểu tượng nhỏ): ✈️ máy bay · 🚌 ô tô / đường bộ · 🚄 tàu.
// Đoán từ: hãng bay / chuyến bay đã nhập, tên tour, tuyến, nội dung lịch trình NGÀY 1. Không chắc → [] (không gắn).
const BUS = /cửa khẩu|hữu nghị|hà khẩu|lào cai|móng cái|đông hưng|bằng tường|lạng sơn|đường bộ|(?<!\p{L})ô ?tô(?!\p{L})|bằng xe|đi xe/iu; // \b không dùng được với chữ có dấu
const PLANE = /sân bay|chuyến bay|bay thẳng|máy bay|hàng không|airlines?\b|\bair\b|đáp chuyến/i;
const TRAIN = /tàu (cao tốc|hỏa|hoả|siêu tốc|điện)|đường sắt|tàu nhanh|tàu đêm/i;

export function transportOf(t: Pick<Tour, "name" | "route_text" | "airline" | "flights">, day1 = ""): string[] {
  const air = `${t.airline ?? ""} ${t.flights ?? ""}`.trim();
  const txt = `${t.name} ${t.route_text ?? ""} ${air} ${day1}`;
  const busAir = /(?<!\p{L})ô ?tô(?!\p{L})|đường bộ/iu.test(air); // ô "hãng bay" ghi "Ô tô" → tour đường bộ
  const plane = !busAir && (!!air || PLANE.test(txt));
  const bus = busAir || BUS.test(txt);
  const train = TRAIN.test(txt);
  const out: string[] = [];
  if (plane) out.push("plane");
  if (bus) out.push("bus");
  if (train) out.push("train");
  return out;
}
