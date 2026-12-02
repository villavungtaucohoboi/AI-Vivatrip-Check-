import { test } from "node:test";
import assert from "node:assert/strict";
import { nightSlot } from "@/lib/resort-pricing";
import { resortQuoteText } from "@/lib/resort-text";
import type { Product } from "@/lib/types";

// Hợp đồng kiểu Garrya: thấp điểm chỉ T7 là cuối tuần, cao điểm T6–T7
const p = {
  high_seasons: null,
  weekend_nights: [5, 6],
  rate_periods: [
    { key: "low", name: "Thấp điểm", ranges: [{ from: "2026-11-01", to: "2027-09-01" }], weekend_nights: [6] },
    { key: "high", name: "Cao điểm", ranges: [{ from: "2027-09-05", to: "2027-10-15" }], weekend_nights: [5, 6] },
    { key: "hol", name: "Lễ Tết", ranges: [], holiday: true },
  ],
};

test("cuối tuần theo giai đoạn: thấp điểm T6 là ngày thường, cao điểm T6 là cuối tuần", () => {
  const friLow = nightSlot(new Date(2026, 11, 4), p, []); // T6 04/12/2026
  assert.equal(friLow.period.key, "low");
  assert.equal(friLow.weekend, false);
  assert.equal(nightSlot(new Date(2026, 11, 5), p, []).weekend, true); // T7
  const friHigh = nightSlot(new Date(2027, 8, 10), p, []); // T6 10/09/2027
  assert.equal(friHigh.period.key, "high");
  assert.equal(friHigh.weekend, true);
});

test("giai đoạn không khai riêng → theo cuối tuần chung của resort", () => {
  const q = { ...p, rate_periods: p.rate_periods.map(({ weekend_nights: _w, ...x }) => x) };
  assert.equal(nightSlot(new Date(2026, 11, 4), q, []).weekend, true);
});

test("tin gửi khách có mục 🎁 ƯU ĐÃI", () => {
  const prod = { product_name: "Garrya", area: "Yên Bái", promotions: "• Ở 3 đêm: ở 3 trả 2" } as unknown as Product;
  const t = resortQuoteText(prod, []);
  assert.match(t, /🎁 ƯU ĐÃI\n• Ở 3 đêm: ở 3 trả 2/);
});
