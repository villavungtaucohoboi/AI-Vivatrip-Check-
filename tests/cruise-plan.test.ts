import { test } from "node:test";
import assert from "node:assert/strict";
import { backOf, cleanMonths, defaultMonth, fullPlan, hidePrices, newTour, toursOfMonth } from "@/lib/cruise-plan-core";
import { DEPARTURES, MONTHS, OPTIONS, optionOf } from "@/lib/luxury-cruises";

const NAV = "navigator-of-the-seas";
const nav = optionOf(NAV)!;
const day = "2026-12-27";
const send = (m: string, t: object) => cleanMonths({ months: { [m]: [t] } });

test("lịch mẫu: đúng tour, đúng giá từng tháng", () => {
  const at = (m: string) => toursOfMonth(m, fullPlan({}), day);
  assert.equal(at("2027-01").find((t) => t.o.slug === NAV)!.price, 22_428_000);
  assert.equal(at("2027-03").find((t) => t.o.slug === NAV)!.price, 24_828_000);
  assert.deepEqual(at("2027-03").map((t) => t.o.slug), ["genting-dream-thang-3", "star-voyager-hong-kong", NAV, "genting-dream-penang"]);
  assert.equal(at("2027-04")[0].ref, true);
  assert.equal(at("2027-01")[0].ref, false);
  assert.equal(MONTHS.length, 10);
  // Ngày đã qua thì bỏ cả tour, tour chưa có ngày vẫn hiện
  assert.deepEqual(toursOfMonth("2027-01", fullPlan({}), "2027-01-31").map((t) => t.o.slug), ["genting-dream-penang"]);
});
test("tháng Admin đã lưu thay lịch mẫu, tháng khác giữ nguyên", () => {
  const t = newTour(nav);
  t.dates = [{ date: "2027-06-12", firm: true }];
  t.cabins[nav.cabins[0].name] = { price: 30_000_000, single: null };
  const m = send("2027-06", t);
  assert.ok(typeof m !== "string");
  const plan = fullPlan({ ...m, "2027-03": [] });
  assert.deepEqual(toursOfMonth("2027-06", plan, day).map((x) => [x.o.slug, x.price]), [[NAV, 30_000_000]]);
  assert.equal(plan["2027-03"].length, 0);
  assert.deepEqual(plan["2027-01"], defaultMonth("2027-01"));
});
test("để trống giá = Liên hệ; kho lỗi thì ẩn hết giá", () => {
  const t = newTour(nav);
  t.cabins[nav.cabins[0].name] = { price: null, single: null };
  assert.equal(toursOfMonth("2027-06", { "2027-06": [t] }, day)[0].price, null);
  const hid = hidePrices(fullPlan({}));
  assert.ok(MONTHS.every((m) => toursOfMonth(m, hid, day).every((x) => x.price === null)));
});
test("chặn dữ liệu sai", () => {
  const t = newTour(nav);
  const d = (...dates: unknown[]) => send("2027-06", { ...t, dates: dates.map((date) => ({ date, firm: true })) });
  for (const bad of [d(""), d("2027-07-01"), d("2027-06-31"), d("2027-06-01", "2027-06-01"), send("2026-06", t), send("2027-06", { ...t, slug: "x" }), cleanMonths(null), cleanMonths({ months: [] }), cleanMonths({ months: { "2027-06": [t, t] } }), cleanMonths({ months: { "2027-06": [null] } })]) assert.equal(typeof bad, "string");
  for (const price of [-1, 5, 1.5, "30000000", 2e9]) assert.equal(typeof send("2027-06", { ...t, cabins: { [nav.cabins[0].name]: { price, single: null } } }), "string");
});
test("ngày về tính theo số đêm khớp lịch mẫu", () => {
  for (const d of DEPARTURES) assert.equal(backOf(optionOf(d.option)!, d.date), d.back, d.date + d.option);
  assert.ok(OPTIONS.every((o) => !o.sameAs || JSON.stringify(newTour(optionOf(o.sameAs)!).cabins) === JSON.stringify(newTour(o).cabins)));
});
