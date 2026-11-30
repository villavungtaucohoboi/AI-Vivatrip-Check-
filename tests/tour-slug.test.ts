import { test } from "node:test";
import assert from "node:assert/strict";
import { slugBase, slugFor } from "@/lib/tour-slug-core";

const T = (id: string, name: string, days = 6, nights = 5) => ({ id, name, country: "UAE", days, nights, from_city: "Hà Nội" });

test("link lịch trình: tên không dấu + số ngày đêm", () => {
  assert.equal(slugBase(T("a", "DUBAI")), "dubai-6n5d");
  assert.equal(slugBase(T("a", "Hàn Quốc: Seoul – Nami – Everland / mùa thu", 5, 4)), "han-quoc-seoul-nami-everland-5n4d");
  assert.equal(slugBase(T("a", "🇯🇵 Nhật Bản Đà Nẵng", 4, 3)), "nhat-ban-da-nang-4n3d");
  assert.equal(slugBase({ name: "Úc", days: null, nights: null }), "uc");
});

test("trùng tên + số ngày → thêm 6 ký tự mã, không trùng thì gọn", () => {
  const a = T("dda9d674-a4ab", "DUBAI"), b = T("11223344-5566", "Dubai"), c = T("99887766-aaaa", "Dubai Abu Dhabi");
  assert.equal(slugFor(c, [a, b, c]), "dubai-abu-dhabi-6n5d");
  assert.equal(slugFor(a, [a, b, c]), "dubai-6n5d-dda9d6");
  assert.equal(slugFor(b, [a, b, c]), "dubai-6n5d-112233");
  assert.equal(slugFor(a, [a, c]), "dubai-6n5d");
});
