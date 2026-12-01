import { test } from "node:test";
import assert from "node:assert/strict";
import { auditRow, countIssues } from "@/lib/content-audit";

const base = { id: "1", product_code: "A", product_name: "A", type: "villa", area: "Sóc Sơn", price: null, updated_at: "" };

test("auditRow phân loại ảnh / nội dung / giá", () => {
  assert.deepEqual(auditRow({ ...base, note: null, price_weekday: null, images: 0 }).issues, ["no_image", "no_note", "no_price"]);
  assert.deepEqual(auditRow({ ...base, note: "x".repeat(50), price_weekday: 1, images: 3 }).issues, ["few_images", "short_note"]);
  assert.deepEqual(auditRow({ ...base, note: "x".repeat(500), price_weekday: 1, images: 10 }).issues, []);
});

test("countIssues đếm theo lỗi", () => {
  const rows = [auditRow({ ...base, note: null, price_weekday: 1, images: 0 }), auditRow({ ...base, note: "x".repeat(300), price_weekday: 1, images: 2 })];
  const c = countIssues(rows);
  assert.equal(c.no_image, 1);
  assert.equal(c.few_images, 1);
  assert.equal(c.no_note, 1);
});
