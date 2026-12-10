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

test("giá riêng đêm Thứ 6 trong giai đoạn", async () => {
  const { quoteStay, priceColumns } = await import("@/lib/resort-pricing");
  const prod = { high_seasons: null, weekend_nights: [5, 6], rate_periods: [{ key: "hi", name: "Cao điểm", ranges: [] }] };
  const rate = { id: "r", price: 100, discount_percent: 0, period_prices: { hi: { wd: 100, we: 300, fri: 200 } } } as never;
  assert.equal(quoteStay(rate, prod, [], "2026-12-10").total, 100); // T5
  assert.equal(quoteStay(rate, prod, [], "2026-12-11").total, 200); // T6
  assert.equal(quoteStay(rate, prod, [], "2026-12-12").total, 300); // T7
  assert.deepEqual(priceColumns(prod, [rate]).map((c) => c.sub), ["Ngày thường", "Thứ 6", "Cuối tuần (T7)"]);
});

test("giai đoạn không có giá (N/A) → không lấy giá giai đoạn khác", async () => {
  const { quoteStay } = await import("@/lib/resort-pricing");
  const prod = { high_seasons: null, weekend_nights: [5, 6], rate_periods: [
    { key: "lo", name: "Thấp", ranges: [{ from: "2026-11-01", to: "2026-12-31" }] },
    { key: "hi", name: "Cao", ranges: [{ from: "2027-01-01", to: "2027-01-31" }] },
  ] };
  const rate = { id: "r", price: 100, discount_percent: 0, period_prices: { lo: { wd: 100, we: 120 } } } as never;
  assert.equal(quoteStay(rate, prod, [], "2026-12-10").total, 100);
  assert.equal(quoteStay(rate, prod, [], "2027-01-05").total, null);
});
