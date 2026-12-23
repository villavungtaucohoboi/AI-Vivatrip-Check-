import type { Cruise } from "@/lib/cruise-types";

/** Bản du thuyền GỬI KHÁCH: xoá giá, chiết khấu, file và link gốc của đối tác (khách xem mã nguồn cũng không thấy). */
export function publicCruise(c: Cruise): Cruise {
  return {
    ...c,
    price_adult: 0,
    price_child: 0,
    discount_percent: 0,
    child_prices: [],
    cabins: c.cabins.map((x) => ({ ...x, price: 0 })),
    files: [],
    itinerary_url: null,
    note: c.note && /https?:\/\//i.test(c.note) ? null : c.note,
  };
}
