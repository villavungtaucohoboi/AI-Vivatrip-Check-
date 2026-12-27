import { test } from "node:test";
import assert from "node:assert/strict";
import { applyPrices, cleanPrice, hidePrices } from "@/lib/cruise-price-core";
import { DEPARTURES, PICK_MONTHS, OPTIONS, minPrice, optionOf, toursOfMonth } from "@/lib/luxury-cruises";

const nav = optionOf("navigator-of-the-seas")!;
const body = (price: unknown, single: unknown = null) => ({ cabins: Object.fromEntries(nav.cabins.map((c) => [c.name, { price, single }])), priceNotes: [" a ", "", "a"] });

test("giá Admin sửa ghi đè đúng phương án, phương án khác giữ nguyên", () => {
  const p = cleanPrice(nav, body(30_000_000));
  assert.ok(typeof p !== "string");
  assert.deepEqual(p.priceNotes, ["a"]);
  const out = applyPrices(OPTIONS, { [nav.slug]: p });
  assert.equal(minPrice(out.find((o) => o.slug === nav.slug)!), 30_000_000);
  assert.equal(out[0], OPTIONS[0]);
});
test("để trống giá thì thành Liên hệ; kho giá lỗi thì ẩn hết giá", () => {
  const p = cleanPrice(nav, body(null));
  assert.ok(typeof p !== "string");
  assert.equal(minPrice(applyPrices([nav], { [nav.slug]: p })[0]), null);
  assert.ok(hidePrices(OPTIONS).every((o) => minPrice(o) === null));
});
test("chặn giá sai", () => {
  for (const v of [0, -1, 1.5, "20000000", 22_428, 2_000_000_000, undefined]) assert.equal(typeof cleanPrice(nav, body(v)), "string", String(v));
  assert.equal(typeof cleanPrice(nav, null), "string");
});
test("ngày có giá riêng trỏ đúng dòng giá", () => {
  for (const d of DEPARTURES) if (d.cabin) assert.ok(optionOf(d.option)!.cabins.some((c) => c.name === d.cabin), d.cabin);
});

test("chọn tháng ra đúng tour, đúng giá của ngày trong tháng", () => {
  const at = (m: string) => toursOfMonth(m, OPTIONS, "2026-12-27");
  const nav3 = at("2027-03").find((t) => t.o.slug === nav.slug)!;
  assert.equal(nav3.price, nav.cabins[1].price);
  assert.deepEqual(nav3.deps.map((d) => d.date), ["2027-03-21"]);
  assert.deepEqual(at("2027-03").map((t) => t.o.slug), ["genting-dream-thang-3", "star-voyager-hong-kong", nav.slug, "genting-dream-penang"]);
  assert.equal(at("2027-04")[0].ref, true); // chỉ có ngày dự kiến → giá tham khảo
  assert.equal(at("2027-01")[0].ref, false);
  assert.equal(PICK_MONTHS.length, 10);
  assert.ok(PICK_MONTHS.every((m) => at(m).length > 0));
  // Ngày đã qua thì bỏ
  assert.ok(!toursOfMonth("2027-01", OPTIONS, "2027-01-31").some((t) => t.deps.length));
});
