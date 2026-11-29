import { test } from "node:test";
import assert from "node:assert/strict";
import { FREE_LIMITS, usageWarnings } from "@/lib/usage-limits";

test("usageWarnings: dưới 80% không cảnh báo, ≥80% vàng, ≥95% đỏ, xếp nặng nhất trước", () => {
  assert.deepEqual(usageWarnings({ db_bytes: 10, storage_bytes: 10 }), []);
  const w = usageWarnings({ db_bytes: FREE_LIMITS.db_bytes * 0.85, storage_bytes: FREE_LIMITS.storage_bytes * 0.97 });
  assert.deepEqual(w.map((x) => [x.key, x.level]), [["storage", "danger"], ["db", "warn"]]);
});
