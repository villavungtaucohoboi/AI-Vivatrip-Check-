import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SERVICE_PRICES,
  assembleQuote,
  attractionsInArea,
  buildAiPrompt,
  buildServiceItems,
  buildStayCandidates,
  busPlan,
  cleanText,
  pickGallery,
  pickRuleOptions,
  priceMap,
  ruleDays,
  ruleMeals,
  sanitizeAiRequest,
  sanitizeMeals,
  sanitizePlan,
  stayFor,
  type AiQuoteRequest,
  type Attraction,
  type StayCandidate,
} from "@/lib/ai-quote";
import { optionMargin } from "@/lib/quote-profit";
import { sanitizeQuoteInput } from "@/lib/quote-sanitize";
import type { HotelRate, Product } from "@/lib/types";

const req = (o: Partial<AiQuoteRequest> = {}): AiQuoteRequest => ({
  adults: 20, children: 4, date_from: "2026-12-07", date_to: "2026-12-08", area: "Ba Vì", stay_type: "", budget: null, requests: "", profit: { mode: "pct", value: 10 }, customer_name: "", company: "", ...o,
});
const villa = (o: Partial<Product> = {}): Product =>
  ({ id: "v1", product_name: "Villa A", type: "villa", area: "Ba Vì", sub_region: null, address: null, max_guests: 30, standard_guests: 20, extra_guest_fee: 200_000, price: 8_000_000, price_weekday: 8_000_000, price_friday_sunday: 9_000_000, price_saturday_holiday: 10_000_000, thumbnail_url: "https://anh/v1.webp", perks: "- Bể bơi riêng\n- Sân vườn", pool: true, bbq: true, ...o }) as unknown as Product;
const hotel = (o: Partial<Product> = {}): Product =>
  ({ id: "h1", product_name: "Ba Vì Resort", type: "resort", area: "Ba Vì", sub_region: null, rate_periods: [], high_seasons: [], weekend_nights: [5, 6], thumbnail_url: "https://anh/h1.webp", ...o }) as unknown as Product;
const rate = (o: Partial<HotelRate> = {}): HotelRate => ({ id: "r1", product_id: "h1", room_type: "Deluxe", price: 1_500_000, price_low_weekday: 1_500_000, capacity: 2, breakfast: true, ...o }) as unknown as HotelRate;
const att = (o: Partial<Attraction> = {}): Attraction => ({ id: "a1", name: "Vườn Quốc gia Ba Vì", area: "Ba Vì", sub_area: "", description: "Rừng thông mát lạnh", highlights: [], ticket_adult: 60_000, ticket_child: 20_000, ticket_note: "", duration_note: "", images: ["https://anh/a1.webp"], active: true, sort: 0, ...o });

test("yêu cầu của sale: kiểm tra & chuẩn hoá", () => {
  assert.equal(sanitizeAiRequest({}).ok, false);
  assert.equal(sanitizeAiRequest({ adults: 10, date_from: "2026-12-08", date_to: "2026-12-07", area: "Ba Vì" }).ok, false);
  assert.equal(sanitizeAiRequest({ adults: 10, date_from: "2026-12-07", date_to: "2026-12-30", area: "Ba Vì" }).ok, false);
  const r = sanitizeAiRequest({ adults: "20", children: -3, date_from: "2026-12-07", date_to: "2026-12-08", area: " Tam Đảo ", stay_type: "spaceship", budget: "2.500.000", profit: { mode: "per_pax", value: "300.000" } });
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.value.adults, 20);
  assert.equal(r.value.children, 0);
  assert.equal(r.value.area, "Tam Đảo");
  assert.equal(r.value.stay_type, "");
  assert.equal(r.value.budget, 2_500_000);
  assert.deepEqual(r.value.profit, { mode: "per_pax", value: 300_000 });
  const p = sanitizeAiRequest({ adults: 2, date_from: "2026-12-07", date_to: "2026-12-07", area: "x", profit: { mode: "pct", value: 9999 } });
  assert.ok(p.ok && p.value.profit.value === 500);
});

test("lọc chữ AI: bỏ giá tiền, link, HTML", () => {
  assert.equal(cleanText("Giá chỉ 1.500.000đ/khách <b>rẻ</b> https://x.com/a", 200), "Giá chỉ /khách rẻ");
  assert.equal(cleanText("Ưu đãi 300k mỗi người, 2 triệu cả đoàn", 200), "Ưu đãi mỗi người, cả đoàn");
  assert.equal(cleanText("Ngày 2: 3 điểm đẹp", 200), "Ngày 2: 3 điểm đẹp");
  assert.equal(cleanText(123, 10), "");
  assert.equal(cleanText("a".repeat(50), 10).length, 10);
});

test("bữa ăn: quy tắc + gala đêm cuối + BBQ đêm đầu", () => {
  assert.deepEqual(ruleMeals(1, ""), [["trua"]]);
  assert.deepEqual(ruleMeals(2, ""), [["trua", "toi"], ["sang", "trua"]]);
  assert.deepEqual(ruleMeals(3, "gala, bbq"), [["trua", "bbq"], ["sang", "trua", "gala"], ["sang", "trua"]]);
  assert.deepEqual(ruleMeals(2, "Gala dinner và BBQ"), [["trua", "gala"], ["sang", "trua"]]);
  assert.deepEqual(sanitizeMeals(["Trưa", "tối", "gala", "BBQ", "lẩu"]), ["trua", "gala"]);
});

test("xe theo số chỗ", () => {
  assert.deepEqual(busPlan(15), { key: "xe16", count: 1, seats: 16 });
  assert.deepEqual(busPlan(25), { key: "xe29", count: 1, seats: 29 });
  assert.deepEqual(busPlan(44), { key: "xe45", count: 1, seats: 45 });
  assert.deepEqual(busPlan(80), { key: "xe45", count: 2, seats: 45 });
});

test("villa: đủ chỗ, giá đúng ngày, phụ thu khách thêm; quá sức chứa → loại", () => {
  const s = stayFor(villa(), [], [], req());
  assert.ok(s);
  // 20 NL + 4 TE (2 chỗ) = 22 > 20 tiêu chuẩn → phụ thu 2 khách
  assert.equal(s!.items.length, 2);
  assert.equal(s!.items[0].cost_price, 8_000_000); // Thứ 2
  assert.equal(s!.items[1].name, "Phụ thu khách thêm");
  assert.equal(s!.stayCost, 8_000_000 + 2 * 200_000);
  assert.equal(stayFor(villa({ max_guests: 15 }), [], [], req()), null);
});

test("villa: giá thu về = giá SAU chiết khấu (uniform % và theo khung ngày số tiền)", () => {
  const a = stayFor(villa({ discount_scheme: "uniform", discount_type: "percent", discount_value: 10 } as never), [], [], req());
  assert.equal(a!.items[0].cost_price, 7_200_000);
  const b = stayFor(
    villa({ discount_scheme: "by_day_type", discount_weekday_type: "amount", discount_weekday_value: 500_000 } as never),
    [],
    [],
    req()
  );
  assert.equal(b!.items[0].cost_price, 7_500_000);
});

test("resort có hạng phòng: số phòng theo sức chứa, chọn hạng rẻ nhất cho đoàn", () => {
  const rates = [rate(), rate({ id: "r2", room_type: "Family", price: 2_600_000, price_low_weekday: 2_600_000, capacity: 4 })];
  const s = stayFor(hotel(), rates, [], req({ adults: 8, children: 0 }));
  assert.ok(s);
  // Family: 2 phòng × 2,6tr = 5,2tr < Deluxe: 4 phòng × 1,5tr = 6tr
  assert.equal(s!.units, 2);
  assert.equal(s!.items[0].qty, 2);
  assert.equal(s!.items[0].cost_price, 2_600_000);
  assert.equal(s!.breakfast, true);
  assert.equal(stayFor(hotel({ type: "hotel" }), [], [], req()), null);
});

test("ứng viên: đúng khu vực, bỏ villa chưa có ảnh, gộp đối tác lấy rẻ nhất + ảnh của cả nhóm", () => {
  const products = [
    villa(),
    villa({ id: "v2", product_name: "Villa không ảnh", thumbnail_url: null }),
    villa({ id: "v3", product_name: "Villa Tam Đảo", area: "Tam Đảo" }),
    hotel(),
    hotel({ id: "h2", product_name: "Ba Vì Resort", thumbnail_url: "https://anh/h2.webp" }),
  ];
  const rates = [rate(), rate({ id: "r9", product_id: "h2", price: 1_200_000, price_low_weekday: 1_200_000 })];
  const images = new Map([["h1", ["https://anh/h1-1.webp"]], ["h2", ["https://anh/h2-1.webp"]]]);
  const c = buildStayCandidates({ products, rates, holidays: [], req: req(), imagesByProduct: images });
  assert.deepEqual(c.map((x) => x.product.id).sort(), ["h2", "v1"]);
  const h = c.find((x) => x.product.id === "h2")!;
  assert.deepEqual(h.images, ["https://anh/h2.webp", "https://anh/h2-1.webp", "https://anh/h1.webp", "https://anh/h1-1.webp"]);
  assert.ok(c[0].perPax <= c[1].perPax);
  assert.deepEqual(buildStayCandidates({ products, rates, holidays: [], req: req({ stay_type: "villa" }), imagesByProduct: images }).map((x) => x.product.id), ["v1"]);
  assert.deepEqual(buildStayCandidates({ products, rates, holidays: [], req: req({ date_to: "2026-12-07" }), imagesByProduct: images }), []);
});

test("ảnh slide: bìa trước, bỏ trùng, tối đa 6", () => {
  assert.deepEqual(pickGallery("https://a/1", ["https://a/1", "https://a/2", "x"], ["https://a/3"], 6), ["https://a/1", "https://a/2", "https://a/3"]);
  assert.equal(pickGallery(null, Array.from({ length: 10 }, (_, i) => `https://a/${i}`), []).length, 6);
});

const cand = (i: number, perPax: number): StayCandidate => ({ key: `c${i}`, product: villa({ id: `p${i}` }), items: [], stayCost: perPax * 10, perPax, units: 1, breakfast: false, images: ["https://x"], level: 1 });

test("chọn phương án theo quy tắc: 3 mức giá khác nhau / quanh ngân sách", () => {
  const list = Array.from({ length: 10 }, (_, i) => cand(i, (i + 1) * 100_000));
  assert.deepEqual(pickRuleOptions(list, null).map((c) => c.perPax), [200_000, 600_000, 900_000]);
  const b = pickRuleOptions(list, 800_000, 300_000).map((c) => c.perPax);
  assert.equal(b.length, 3);
  assert.ok(b.includes(500_000));
  assert.equal(pickRuleOptions(list.slice(0, 2), null).length, 2);
});

test("điểm tham quan theo khu vực (kể cả điểm nhỏ)", () => {
  const all = [att(), att({ id: "a2", name: "Tràng An", area: "Ninh Bình", sub_area: "Tràng An" }), att({ id: "a3", name: "Ẩn", active: false })];
  assert.deepEqual(attractionsInArea(all, "Ba Vì").map((a) => a.id), ["a1"]);
  assert.deepEqual(attractionsInArea(all, "Tràng An").map((a) => a.id), ["a2"]);
  assert.deepEqual(attractionsInArea(all, "Ninh Bình").map((a) => a.id), ["a2"]);
});

test("lịch trình theo quy tắc: đủ ngày, có điểm tham quan + team building", () => {
  const d = ruleDays(req({ date_to: "2026-12-09", requests: "team building, gala" }), [att(), att({ id: "a2", name: "Ao Vua" })]);
  assert.equal(d.length, 3);
  assert.match(d[0].title, /^Ngày 1:/);
  assert.match(d[1].morning, /team building/);
  assert.ok(d.flatMap((x) => x.attractions).includes("a1"));
  assert.deepEqual(d[1].meals, ["sang", "trua", "gala"]);
});

test("lọc kết quả AI: mã lạ bị bỏ, ngày thiếu lấy quy tắc, gala bị quên được thêm", () => {
  const fallback = ruleDays(req({ requests: "gala" }), [att()]);
  const plan = sanitizePlan(
    {
      title: "Ba Vì 2N1Đ – chỉ 1.990.000đ",
      options: [{ ma: "c2", highlights: ["Bể bơi <script>x</script>", "Giảm 500k"] }, { ma: "c99" }, { ma: "c2" }, { ma: "c1" }],
      days: [{ title: "Khởi hành", morning: "Đi https://evil.com", meals: ["trua", "toi"], attractions: ["a1", "a404"] }],
    },
    { candKeys: new Set(["c1", "c2"]), attractionIds: new Set(["a1"]), fallback, requests: "gala" }
  );
  assert.equal(plan.title, "Ba Vì 2N1Đ – chỉ");
  assert.deepEqual(plan.options.map((o) => o.key), ["c2", "c1"]);
  assert.deepEqual(plan.options[0].highlights, ["Bể bơi x", "Giảm"]);
  assert.equal(plan.days.length, 2);
  assert.equal(plan.days[0].title, "Ngày 1: Khởi hành");
  assert.equal(plan.days[0].morning, "Đi");
  assert.deepEqual(plan.days[0].attractions, ["a1"]);
  assert.deepEqual(plan.days[0].meals, ["trua", "gala"]);
  assert.deepEqual(plan.days[1], fallback[1]);
  // AI trả rác → toàn bộ theo quy tắc
  assert.deepEqual(sanitizePlan("rác", { candKeys: new Set(), attractionIds: new Set(), fallback, requests: "" }).days, fallback);
});

test("dịch vụ: vé người lớn / trẻ em theo thư viện, ăn sáng bỏ nếu nơi ở gồm ăn sáng", () => {
  const prices = priceMap([{ ...DEFAULT_SERVICE_PRICES[0], key: "an_trua", price: 200_000 }]);
  const days = ruleDays(req(), [att()]);
  const items = buildServiceItems({ req: req(), days, prices, attractions: new Map([["a1", att()]]), breakfastIncluded: true });
  const by = (n: string) => items.find((x) => x.name === n)!;
  assert.equal(by("Vé Vườn Quốc gia Ba Vì").qty, 20);
  assert.equal(by("Vé Vườn Quốc gia Ba Vì").cost_price, 60_000);
  assert.equal(by("Vé Vườn Quốc gia Ba Vì (trẻ em)").qty, 4);
  assert.equal(by("Bữa trưa").cost_price, 200_000);
  assert.equal(by("Bữa trưa").qty, 24);
  assert.equal(by("Bữa trưa").times, 2);
  assert.ok(!items.some((x) => x.name === "Bữa sáng"));
  assert.match(by("Xe 29 chỗ đưa đón theo chương trình").name, /29/);
  assert.equal(by("Xe 29 chỗ đưa đón theo chương trình").times, 2);
  assert.ok(items.some((x) => x.name === "Hướng dẫn viên suốt tuyến"));
  const noBf = buildServiceItems({ req: req(), days, prices, attractions: new Map(), breakfastIncluded: false });
  assert.equal(noBf.find((x) => x.name === "Bữa sáng")?.times, 1);
});

test("ghép báo giá: giá bán = thu về + lợi nhuận, ảnh slide, lưu được qua sanitize", () => {
  const r = req({ profit: { mode: "pct", value: 20 } });
  const c = buildStayCandidates({ products: [villa(), hotel()], rates: [rate()], holidays: [], req: r, imagesByProduct: new Map([["v1", ["https://anh/v1-2.webp"]]]) });
  const days = ruleDays(r, [att()]);
  const q = assembleQuote({ req: r, plan: { title: "", tagline: "", options: [], days }, picks: c, prices: priceMap([]), attractions: new Map([["a1", att()]]), today: "2026-12-01" });
  assert.equal(q.options.length, 2);
  assert.equal(q.program.title, "Ba Vì 2N1Đ");
  assert.equal(q.program.pax_count, 24);
  assert.equal(q.program.pax_text, "20 người lớn, 4 trẻ em");
  assert.equal(q.valid_until, "2026-12-08");
  assert.equal(q.itinerary!.length, 2);
  assert.equal(q.itinerary![0].date, "2026-12-07");
  assert.deepEqual(q.itinerary![0].images, ["https://anh/a1.webp"]);
  for (const o of q.options) {
    for (const it of o.items) if (it.cost_price != null && it.cost_price > 0) assert.ok(it.unit_price! >= it.cost_price * 1.2 - 1, it.name);
    const m = optionMargin(o, 24);
    assert.ok(m.profit > 0 && Math.abs(m.profit / m.cost - 0.2) < 0.01);
  }
  const v = q.options.find((o) => o.product_id === "v1")!;
  assert.deepEqual(v.gallery, ["https://anh/v1.webp", "https://anh/v1-2.webp"]);
  assert.equal(v.image_url, "https://anh/v1.webp");
  assert.ok(v.highlights.includes("Bể bơi riêng"));
  // Lưu DB rồi đọc lại vẫn giữ đủ trường mới
  const s = sanitizeQuoteInput(JSON.parse(JSON.stringify(q)));
  assert.ok(s.ok);
  if (s.ok) {
    assert.equal(s.value.itinerary!.length, 2);
    assert.deepEqual(s.value.profit, { mode: "pct", value: 20 });
    assert.equal(s.value.options[0].items[0].cost_price, q.options[0].items[0].cost_price);
    assert.deepEqual(s.value.options.find((o) => o.product_id === "v1")!.gallery, v.gallery);
  }
});

test("chương trình trong ngày (không nơi ở) vẫn ra 1 phương án dịch vụ", () => {
  const r = req({ date_to: "2026-12-07" });
  const q = assembleQuote({ req: r, plan: { title: "", tagline: "", options: [], days: ruleDays(r, []) }, picks: [], prices: priceMap([]), attractions: new Map(), today: "2026-12-01" });
  assert.equal(q.options.length, 1);
  assert.equal(q.options[0].name, "Chương trình trong ngày");
  assert.equal(q.program.title, "Ba Vì 1 ngày");
});

test("lời nhắc AI không chứa giá", () => {
  const c = buildStayCandidates({ products: [villa()], rates: [], holidays: [], req: req(), imagesByProduct: new Map() });
  const p = buildAiPrompt({ req: req(), cands: c, attractions: [att()], dayCount: 2 });
  assert.ok(p.includes('"ma":"c1"') && p.includes('"ma":"a1"'));
  assert.ok(!/8000000|8\.000\.000|60000/.test(p));
});
