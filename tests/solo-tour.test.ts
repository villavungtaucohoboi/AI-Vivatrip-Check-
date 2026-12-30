import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanSolo, vnd } from "@/lib/solo-tour-core";

test("giá tour riêng: để trống được, sai thì báo lỗi", () => {
  assert.deepEqual(cleanSolo({ price: null, dates: "", guests: "" }), { price: null, dates: "", guests: "" });
  assert.deepEqual(cleanSolo({ price: 45900000, dates: "  15/03  – 20/03/2027 ", guests: "4 người lớn" }), { price: 45900000, dates: "15/03 – 20/03/2027", guests: "4 người lớn" });
  assert.deepEqual(cleanSolo(null), { price: null, dates: "", guests: "" });
  for (const price of [-1, 0, 1.5, 45900, "45900000", 9e12, NaN]) assert.equal(typeof cleanSolo({ price }), "string", String(price));
  assert.equal(typeof cleanSolo({ dates: "x".repeat(61) }), "string");
  assert.equal(vnd(45900000), "45.900.000đ");
});
