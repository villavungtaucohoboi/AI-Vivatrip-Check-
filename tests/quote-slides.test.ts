import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSlides, dayLabel, optionImages } from "@/lib/quote-slides";
import { isSlideQuote, publicQuote } from "@/lib/quote-public";
import { SAMPLE_QUOTE, SAMPLE_SLIDE_QUOTE } from "@/lib/quote-sample";
import { optionTotals, perPax } from "@/lib/quote-calc";

test("báo giá cũ (không lịch trình / bộ ảnh) → không phải slide", () => {
  assert.equal(isSlideQuote(SAMPLE_QUOTE), false);
  assert.equal(isSlideQuote(SAMPLE_SLIDE_QUOTE), true);
  assert.equal(isSlideQuote({ ...SAMPLE_QUOTE, options: [{ ...SAMPLE_QUOTE.options[0], gallery: ["https://x/a.jpg"] }] }), true);
});

test("thứ tự slide: bìa → tổng quan → ngày → phương án → so sánh → giá → điều khoản → liên hệ", () => {
  const s = buildSlides({ ...SAMPLE_SLIDE_QUOTE, number: "BG-1" });
  assert.deepEqual(s.map((x) => x.kind), ["cover", "overview", "day", "day", "option", "option", "compare", "price", "price", "terms", "contact"]);
  const cover = s[0] as Extract<(typeof s)[number], { kind: "cover" }>;
  assert.equal(cover.title, SAMPLE_SLIDE_QUOTE.program.title);
  assert.equal(cover.nights, 1);
  assert.equal(cover.dates, "19 – 20/12/2026");
  assert.equal(cover.customer, "Công ty ABC");
});

test("slide giá dùng đúng tính tiền chung (tổng, giá/khách)", () => {
  const s = buildSlides(SAMPLE_SLIDE_QUOTE);
  const prices = s.filter((x) => x.kind === "price") as Extract<(typeof s)[number], { kind: "price" }>[];
  SAMPLE_SLIDE_QUOTE.options.forEach((o, i) => {
    const t = optionTotals(o, SAMPLE_SLIDE_QUOTE.vat_rate);
    assert.equal(prices[i].totals.total, t.total);
    assert.equal(prices[i].perPax, perPax(t.total, 24));
    assert.equal(prices[i].groups.reduce((a, g) => a + g.lines.length, 0), o.items.length);
  });
});

test("1 phương án, 1 ngày → không có slide tổng quan / so sánh", () => {
  const q = { ...SAMPLE_SLIDE_QUOTE, options: [SAMPLE_SLIDE_QUOTE.options[0]], itinerary: [SAMPLE_SLIDE_QUOTE.itinerary![0]] };
  const kinds = buildSlides(q).map((x) => x.kind);
  assert.ok(!kinds.includes("overview") && !kinds.includes("compare"));
});

test("ảnh: bìa lấy ảnh phương án đầu; ngày chưa có ảnh mượn ảnh nơi ở", () => {
  const q = {
    ...SAMPLE_SLIDE_QUOTE,
    options: SAMPLE_SLIDE_QUOTE.options.map((o, i) => ({ ...o, gallery: [`https://anh/${i}a.webp`, `https://anh/${i}b.webp`] })),
  };
  const s = buildSlides(q);
  assert.equal((s[0] as { hero: string }).hero, "https://anh/0a.webp");
  const days = s.filter((x) => x.kind === "day") as { images: string[] }[];
  assert.ok(days.every((d) => d.images.length === 1 && d.images[0] !== "https://anh/0a.webp"));
  assert.deepEqual(optionImages({ ...q.options[0], image_url: "https://anh/0a.webp" }), ["https://anh/0a.webp", "https://anh/0b.webp"]);
});

test("trang khách: bỏ giá thu về + lợi nhuận", () => {
  const q = { ...SAMPLE_SLIDE_QUOTE, profit: { mode: "pct" as const, value: 15 }, options: SAMPLE_SLIDE_QUOTE.options.map((o) => ({ ...o, items: o.items.map((it) => ({ ...it, cost_price: 1 })) })) };
  const p = publicQuote(q);
  const json = JSON.stringify(p);
  assert.ok(!json.includes("cost_price") && !json.includes("profit"));
  assert.equal(p.options[0].items[0].unit_price, q.options[0].items[0].unit_price);
});

test("nhãn ngày", () => {
  assert.equal(dayLabel("2026-12-19"), "Thứ Bảy, 19/12/2026");
  assert.equal(dayLabel(null), "");
});
