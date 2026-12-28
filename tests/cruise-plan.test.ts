import { existsSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { backOf, basePrice, cleanExtras, cleanMonths, defaultMonth, fullPlan, hidePrices, newTour, normalize, settleDates, datesText, typedDate, typedDates, toursOfMonth, NO_EXTRAS } from "@/lib/cruise-plan-core";
import { DEPARTURES, IMG, MONTHS, OPTIONS, optionOf, thumb } from "@/lib/luxury-cruises";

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
const price = (n: number | null) => ({ cabins: { [nav.cabins[0].name]: { price: n, single: null } }, notes: [] });
test("tháng Admin đã lưu thay lịch mẫu, tháng khác giữ nguyên", () => {
  const m = send("2027-06", { slug: NAV, dates: [{ date: "2027-06-12", firm: true }], own: price(30_000_000) });
  assert.ok(typeof m !== "string");
  const plan = fullPlan({ ...m, "2027-03": [] });
  assert.deepEqual(toursOfMonth("2027-06", plan, day).map((x) => [x.o.slug, x.price]), [[NAV, 30_000_000]]);
  assert.equal(plan["2027-03"].length, 0);
  assert.deepEqual(plan["2027-01"], defaultMonth("2027-01"));
});
test("giá chung đổi mọi tháng đang đồng bộ, tháng có giá riêng giữ nguyên", () => {
  const x = { ...NO_EXTRAS, prices: { [NAV]: price(29_000_000) } };
  const at = (m: string) => toursOfMonth(m, fullPlan({ "2027-05": [newTour(NAV)] }), day, x).find((t) => t.o.slug === NAV)!.price;
  assert.deepEqual([at("2027-01"), at("2027-05"), at("2027-03")], [29_000_000, 29_000_000, 24_828_000]);
  // tour cùng lịch trình dùng chung giá
  const y = { ...NO_EXTRAS, prices: { "genting-dream-thang-1": { cabins: { "Cabin trong": { price: 31_000_000, single: null } }, notes: [] } } };
  assert.equal(toursOfMonth("2027-04", fullPlan({}), day, y)[0].price, 31_000_000);
});
test("đọc được file bản cũ (giá ghi thẳng trong tháng)", () => {
  const b = basePrice(nav);
  const n = normalize({ rev: "a", months: { "2027-05": [{ slug: NAV, dates: [], ...b }], "2027-06": [{ slug: NAV, dates: [], ...price(9_000_000) }] }, covers: { [NAV]: "x" } });
  assert.equal(n.months["2027-05"][0].own, null);
  assert.deepEqual(n.months["2027-06"][0].own, price(9_000_000));
  assert.equal(n.covers[NAV], "x");
  assert.deepEqual(normalize(n), n);
});
test("ngày chọn sang tháng khác thì tự chuyển đúng tháng", () => {
  const plan = fullPlan({ "2027-05": [], "2027-03": [{ slug: "genting-dream-thang-3", own: null, dates: ["2027-03-20", "2027-04-17", "2027-04-03", "2027-05-08", "2027-12-01", ""].map((date) => ({ date, firm: true })) }] });
  const out = settleDates(plan);
  assert.deepEqual(out["2027-03"][0].dates.map((d) => d.date), ["2027-03-20", "2027-12-01", ""]);
  assert.deepEqual(out["2027-04"][0].dates.map((d) => d.date), ["2027-04-03", "2027-04-10", "2027-04-17", "2027-04-24"]);
  assert.deepEqual(out["2027-05"].map((t) => [t.slug, t.dates.length]), [["genting-dream-thang-3", 1]]);
  assert.equal(plan["2027-03"][0].dates.length, 6); // không sửa dữ liệu gốc
});
test("để trống giá = Liên hệ; kho lỗi thì ẩn hết giá", () => {
  assert.equal(toursOfMonth("2027-06", { "2027-06": [{ ...newTour(NAV), own: price(null) }] }, day)[0].price, null);
  const hid = hidePrices(fullPlan({}));
  assert.ok(MONTHS.every((m) => toursOfMonth(m, hid, day).every((x) => x.price === null)));
});
test("chặn dữ liệu sai", () => {
  const t = newTour(NAV);
  const d = (...dates: unknown[]) => send("2027-06", { ...t, dates: dates.map((date) => ({ date, firm: true })) });
  for (const bad of [d(""), d("2027-07-01"), d("2027-06-31"), d("2027-06-01", "2027-06-01"), send("2026-06", t), send("2027-06", { ...t, slug: "x" }), cleanMonths(null), cleanMonths({ months: [] }), cleanMonths({ months: { "2027-06": [t, t] } }), cleanMonths({ months: { "2027-06": [null] } })]) assert.equal(typeof bad, "string");
  for (const p of [-1, 5, 1.5, "30000000", 2e9]) {
    assert.equal(typeof send("2027-06", { ...t, own: price(p as number) }), "string");
    assert.equal(typeof cleanExtras({ prices: { [NAV]: price(p as number) } }), "string");
  }
});
test("ảnh bìa và tên: đổi 1 lần cho mọi tháng, chặn dữ liệu lạ", () => {
  const up = "https://anh.vivatrip.vn/tau-bia/genting-dream-thang-1-abc.jpg";
  const x = cleanExtras({ covers: { "genting-dream-thang-1": up }, names: { "genting-dream-thang-1": "  Tên   mới " } });
  assert.ok(typeof x !== "string");
  assert.equal(x.names["genting-dream-thang-1"], "Tên mới");
  const e = { ...NO_EXTRAS, covers: { "genting-dream-thang-1": up }, names: { "genting-dream-thang-1": "Tên mới" } };
  for (const m of ["2027-01", "2027-04"]) {
    const o = toursOfMonth(m, fullPlan({}), day, e)[0].o; // tháng 4 là tour cùng lịch trình
    assert.deepEqual([o.cover.src, o.name], [up, "Tên mới"]);
  }
  assert.equal(thumb({ src: up, alt: "" }), up.replace(".jpg", "_t.jpg"));
  assert.deepEqual(cleanExtras({ covers: { [NAV]: null } }), { covers: { [NAV]: null }, names: {}, prices: {}, percents: {} });
  for (const v of ["https://x.com/a.jpg", "https://anh.vivatrip.vn/khac/a.jpg", "javascript:1", IMG.voyager.src, 5]) assert.equal(typeof cleanExtras({ covers: { [NAV]: v } }), "string");
  for (const v of ["", "ab", 5, "x".repeat(101)]) assert.equal(typeof cleanExtras({ names: { [NAV]: v } }), "string");
});
test("ngày về tính theo số đêm khớp lịch mẫu", () => {
  for (const d of DEPARTURES) assert.equal(backOf(optionOf(d.option)!, d.date), d.back, d.date + d.option);
  assert.ok(OPTIONS.every((o) => !o.sameAs || JSON.stringify(basePrice(optionOf(o.sameAs)!)) === JSON.stringify(basePrice(o))));
});

test("tour đang ẩn không hiện cho khách, bật lại thì đủ ngày và giá như cũ", () => {
  const t = { slug: NAV, dates: [{ date: "2027-06-12", firm: true }], own: null };
  const m = send("2027-06", { ...t, off: true });
  assert.ok(typeof m !== "string");
  assert.equal(m["2027-06"][0].off, true);
  assert.deepEqual(normalize({ months: m, known: OPTIONS.map((o) => o.slug) }).months, m); // đọc lại từ kho vẫn ẩn
  assert.equal(toursOfMonth("2027-06", m, day).length, 0);
  const back = send("2027-06", { ...m["2027-06"][0], off: undefined });
  assert.deepEqual(back, { "2027-06": [t] });
  assert.deepEqual(send("2027-06", { ...t, off: "x" }), { "2027-06": [t] });
});
test("tour theo mùa chỉ hiện đúng tháng; ảnh trong mọi tour đều có file", () => {
  const has = (m: string, slug: string) => defaultMonth(m).some((t) => t.slug === slug);
  assert.deepEqual(MONTHS.filter((m) => has(m, "royal-princess-alaska")).map((m) => Number(m.slice(5))), [5, 6, 7, 8, 9]);
  for (const i of Object.values(IMG)) for (const f of [i.src, thumb(i)]) assert.ok(existsSync(`public${f}`), f);
  for (const o of OPTIONS) assert.equal(o.days.length, Number(o.duration.match(/^(\d+) ngày/)![1]), o.slug);
});
test("tour mới thêm vào kho tự hiện ở tháng Admin đã lưu, Admin bỏ rồi thì thôi", () => {
  const old = { rev: "a", months: { "2027-05": [newTour(NAV)] } };
  const n = normalize(old);
  assert.equal(n.months["2027-05"][0].slug, NAV);
  assert.ok(n.months["2027-05"].some((t) => t.slug === "royal-princess-alaska"));
  assert.ok(!n.months["2027-05"].some((t) => t.slug === "genting-dream-penang")); // tour cũ Admin đã bỏ
  assert.deepEqual(normalize({ ...n, months: { "2027-05": [newTour(NAV)] } }).months["2027-05"], [newTour(NAV)]);
});
test("tăng giảm % cả tháng: chỉ đổi giá khách thấy của tháng đó, cả giá riêng và số tiền trong ghi chú", () => {
  const own = { cabins: { [nav.cabins[0].name]: { price: 32_999_000, single: 8_000_000 } }, notes: ["Trẻ em: 22.999.000đ, từ 2 tuổi", "Hotline 0942.988.699"] };
  const plan = fullPlan({ "2027-05": [{ slug: NAV, dates: [], own }], "2027-06": [{ slug: NAV, dates: [], own }] });
  const at = (m: string, n: number) => toursOfMonth(m, plan, day, { ...NO_EXTRAS, percents: { "2027-06": n } })[0].o;
  assert.deepEqual([at("2027-06", 10).cabins[0].price, at("2027-06", 10).cabins[0].single], [36_299_000, 8_800_000]);
  assert.deepEqual(at("2027-06", 10).priceNotes, ["Trẻ em: 25.299.000đ, từ 2 tuổi", "Hotline 0942.988.699"]);
  assert.equal(at("2027-06", -10).cabins[0].price, 29_699_000);
  assert.equal(at("2027-05", 10).cabins[0].price, 32_999_000);
  assert.equal(plan["2027-06"][0].own!.cabins[nav.cabins[0].name].price, 32_999_000); // giá gốc giữ nguyên
  const ok = cleanExtras({ percents: { "2027-06": -10, "2027-07": 0, "2027-08": null } });
  assert.ok(typeof ok !== "string");
  assert.deepEqual(ok.percents, { "2027-06": -10, "2027-07": null, "2027-08": null });
  for (const v of [51, -51, 1.5, "10"]) assert.equal(typeof cleanExtras({ percents: { "2027-06": v } }), "string");
  assert.equal(typeof cleanExtras({ percents: { "2026-06": 10 } }), "string");
});
test("ảnh cắt từ ảnh ghép không bị phóng to: không làm ảnh bìa, luôn đi thành hàng nhỏ", () => {
  for (const o of OPTIONS) {
    assert.ok(!o.cover.small && !o.hero?.small, o.slug);
    for (const d of o.days) {
      const big = d.images.find((x) => !x.small);
      const rest = d.images.filter((x) => x !== big);
      if (rest.some((x) => x.small)) assert.ok(rest.length >= (big ? 3 : 2), `${o.slug}: ${d.title}`);
    }
  }
});
test("gõ ngày đi bằng tay", () => {
  for (const x of ["15/6", "15/06/2027", "15-6-27", "15.06", "1506", "15062027", " 15 6 "]) assert.equal(typedDate(x, "2027"), "2027-06-15", x);
  for (const x of ["", "15", "31/6", "15/13", "15/6/2", "abc", "0/6"]) assert.equal(typedDate(x, "2027"), null, x);
});
test("ngày đi trong bảng tổng: gõ gọn nhiều ngày, giữ dự kiến", () => {
  const l = typedDates("20?, 6;13/3 , 6", "2027-03")!;
  assert.deepEqual(l, [{ date: "2027-03-06", firm: true }, { date: "2027-03-13", firm: true }, { date: "2027-03-20", firm: false }]);
  assert.equal(datesText(l, "2027-03"), "6, 13, 20?");
  assert.deepEqual(typedDates("", "2027-03"), []);
  assert.equal(typedDates("10/4", "2027-03")![0].date, "2027-04-10");
  for (const x of ["32", "6, abc", "31/4"]) assert.equal(typedDates(x, "2027-03"), null, x);
});
