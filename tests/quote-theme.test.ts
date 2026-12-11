import { test } from "node:test";
import assert from "node:assert/strict";
import { autoQuoteTheme, detectTheme, foldText, quoteTheme } from "@/lib/quote-theme";
import { dayImages } from "@/lib/ai-quote";
import { sanitizeQuoteInput } from "@/lib/quote-sanitize";
import { SAMPLE_QUOTE, SAMPLE_SLIDE_QUOTE } from "@/lib/quote-sample";

const t = (text: string) => detectTheme([{ text }]);

test("bỏ dấu khi so khớp địa danh", () => {
  assert.equal(foldText("Đà Lạt – Hạ Long!"), " da lat ha long ");
  assert.equal(t("HẠ LONG 3N2Đ"), "bien");
  assert.equal(t("ha long"), "bien");
  assert.equal(t("Nha Trang – Vì sao hấp dẫn"), "bien");
  assert.equal(t("Team building Cát Bà"), "bien");
});

test("núi rừng / di sản / mặc định", () => {
  assert.equal(t("Mộc Châu 3N2Đ – Gala rực rỡ"), "nui");
  assert.equal(t("SAPA mùa lúa chín"), "nui");
  assert.equal(t("Đà Lạt ngàn hoa"), "nui");
  assert.equal(t("Ninh Bình – Tràng An – Bái Đính"), "di-san");
  assert.equal(t("Cố đô Huế"), "di-san");
  assert.equal(t("Chương trình gắn kết công ty"), "mac-dinh");
  assert.equal(t(""), "mac-dinh");
});

test("Hà Nội là điểm xuất phát → không lấn địa danh chính", () => {
  assert.equal(t("Hà Nội – Sapa – Fansipan"), "nui");
  assert.equal(t("Hà Nội – Hạ Long – Hà Nội"), "bien");
  // Hà Nội ngay trong tên chương trình (trọng số 3) → di sản
  assert.equal(detectTheme([{ text: "City tour Hà Nội", weight: 3 }]), "di-san");
});

test("từ chung có dấu: 'dạo phố' không bị hiểu là 'đảo'", () => {
  assert.equal(t("Dạo phố, đạo diễn chương trình"), "mac-dinh");
  assert.equal(t("Nghỉ dưỡng trên đảo, tắm biển"), "bien");
});

test("tên chương trình nặng hơn điểm tham quan lẻ", () => {
  assert.equal(detectTheme([{ text: "Ba Vì 2N1Đ", weight: 3 }, { text: "Đền Thượng", weight: 1 }]), "nui");
  assert.equal(autoQuoteTheme(SAMPLE_SLIDE_QUOTE), "nui");
});

test("sale chọn tay thắng tự nhận; giá trị lạ bị bỏ khi lưu", () => {
  const q = { ...SAMPLE_SLIDE_QUOTE, program: { ...SAMPLE_SLIDE_QUOTE.program, theme: "bien" as const } };
  assert.equal(quoteTheme(q), "bien");
  const ok = sanitizeQuoteInput(q);
  assert.ok(ok.ok && ok.value.program.theme === "bien");
  const bad = sanitizeQuoteInput({ ...SAMPLE_QUOTE, program: { ...SAMPLE_QUOTE.program, theme: "<script>" } });
  assert.ok(bad.ok && !("theme" in bad.value.program));
});

test("ảnh ngày lịch trình: xen kẽ ảnh các điểm tham quan, tối đa 3/điểm, 6/ngày", () => {
  const a = { images: ["a1", "a2", "a3", "a4"] };
  const b = { images: ["b1", "b2"] };
  assert.deepEqual(dayImages([a, b]), ["a1", "b1", "a2", "b2", "a3"]);
  assert.deepEqual(dayImages([]), []);
  assert.equal(dayImages([a, b, { images: ["c1", "c2", "c3"] }]).length, 6);
});
