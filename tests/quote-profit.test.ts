import { test } from "node:test";
import assert from "node:assert/strict";
import { applyProfit, optionMargin, profitFactor, roundUpTo } from "@/lib/quote-profit";
import { optionTotals } from "@/lib/quote-calc";
import type { QuoteItem, QuoteOption } from "@/lib/quote-types";

const it = (o: Partial<QuoteItem>): QuoteItem => ({ id: Math.random().toString(36), group: "Vận chuyển", name: "x", note: "", qty: 1, qty_unit: "", times: 1, times_unit: "", unit_price: null, vat: true, ...o });
const opt = (items: QuoteItem[]): QuoteOption => ({ id: "o", name: "A", place: "", image_url: "", highlights: [], product_id: null, items });

test("làm tròn lên nghìn", () => {
  assert.equal(roundUpTo(1_000_001), 1_001_000);
  assert.equal(roundUpTo(1_000_000), 1_000_000);
  assert.equal(roundUpTo(0), 0);
});

test("lợi nhuận %: giá bán = giá thu về × (1 + %), làm tròn lên nghìn; dòng tự nhập giữ nguyên", () => {
  const o = opt([
    it({ group: "Nơi nghỉ", cost_price: 1_850_000, unit_price: 1_850_000, qty: 12, vat: false, list_price: 2_000_000 }),
    it({ cost_price: 3_333_333, unit_price: 3_333_333 }),
    it({ unit_price: 500_000 }),
  ]);
  const r = applyProfit(o, { mode: "pct", value: 15 }, 24);
  assert.equal(r.items[0].unit_price, 2_128_000); // 2.127.500 → 2.128.000
  assert.equal(r.items[0].list_price, null);
  assert.equal(r.items[0].cost_price, 1_850_000);
  assert.equal(r.items[1].unit_price, 3_834_000);
  assert.equal(r.items[2].unit_price, 500_000);
});

test("lợi nhuận số tiền/khách: tổng lãi ≈ tiền × số khách", () => {
  const o = opt([it({ group: "Nơi nghỉ", cost_price: 9_500_000, unit_price: 9_500_000, qty: 2, vat: false }), it({ cost_price: 210_000, unit_price: 210_000, qty: 24, times: 2 })]);
  assert.ok(Math.abs(profitFactor(o.items, { mode: "per_pax", value: 300_000 }, 24) - (1 + 7_200_000 / 29_080_000)) < 1e-9);
  const r = applyProfit(o, { mode: "per_pax", value: 300_000 }, 24);
  const m = optionMargin(r, 24);
  assert.ok(m.profit >= 7_200_000 && m.profit < 7_200_000 + 60_000, String(m.profit));
  assert.equal(m.cost, 29_080_000);
  assert.ok(m.perPax! >= 300_000);
});

test("không lợi nhuận / 0 → giữ giá thu về; VAT tính trên giá bán theo quy tắc cũ", () => {
  const o = opt([it({ group: "Nơi nghỉ", cost_price: 1_000_000, unit_price: 5, vat: false }), it({ cost_price: 1_000_000, unit_price: 5, vat: true })]);
  const r = applyProfit(o, { mode: "pct", value: 0 }, 10);
  assert.deepEqual(r.items.map((x) => x.unit_price), [1_000_000, 1_000_000]);
  const t = optionTotals(applyProfit(o, { mode: "pct", value: 10 }, 10), 8);
  assert.equal(t.subtotal, 2_200_000);
  assert.equal(t.vat, 88_000); // chỉ dòng có VAT
});

test("lãi: dòng không có giá thu về tính lãi 0", () => {
  const m = optionMargin(opt([it({ unit_price: 100_000 }), it({ unit_price: 120_000, cost_price: 100_000, qty: 2 })]), 2);
  assert.equal(m.profit, 40_000);
  assert.equal(m.missingCost, true);
  assert.equal(m.perPax, 20_000);
});
