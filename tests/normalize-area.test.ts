import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeAreaName } from "@/lib/normalize-area";

test("normalizeAreaName: viết hoa chữ đầu, giữ chữ viết tắt có dấu chấm", () => {
  assert.equal(normalizeAreaName("  sóc   sơn "), "Sóc Sơn");
  assert.equal(normalizeAreaName("Thạch thất"), "Thạch Thất");
  assert.equal(normalizeAreaName("TP.HCM"), "TP.HCM");
  assert.equal(normalizeAreaName("tp.hcm"), "TP.HCM");
});
