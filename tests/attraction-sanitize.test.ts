import { test } from "node:test";
import assert from "node:assert/strict";
import { sanitizeAttraction, sanitizeServicePrices, slugify } from "@/lib/attraction-sanitize";

test("điểm tham quan: bắt buộc tên + khu vực, chuẩn hoá giá vé / ảnh / điểm nổi bật", () => {
  assert.equal(sanitizeAttraction({ area: "Ba Vì" }).ok, false);
  assert.equal(sanitizeAttraction({ name: "A" }).ok, false);
  const r = sanitizeAttraction({ name: " Vườn Quốc gia Ba Vì ", area: "Ba Vì", ticket_adult: "60.000", ticket_child: "", highlights: "Rừng thông\n\nMát", images: ["https://anh/1.webp", "ftp://x"], active: false, sort: "3" });
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.value.slug, "vuon-quoc-gia-ba-vi");
  assert.equal(r.value.ticket_adult, 60000);
  assert.equal(r.value.ticket_child, null);
  assert.deepEqual(r.value.highlights, ["Rừng thông", "Mát"]);
  assert.deepEqual(r.value.images, ["https://anh/1.webp"]);
  assert.equal(r.value.active, false);
  assert.equal(r.value.sort, 3);
});

test("bảng giá dịch vụ: chỉ nhận khoá có sẵn", () => {
  const rows = sanitizeServicePrices([{ key: "xe16", label: "Xe 16 chỗ", price: "2.000.000" }, { key: "hack", label: "x" }, { key: "xe16", label: "trùng" }, { key: "hdv", label: "" }], new Set(["xe16", "hdv"]));
  assert.deepEqual(rows, [{ key: "xe16", label: "Xe 16 chỗ", unit: "", price: 2000000, note: "" }]);
  assert.equal(slugify("Đền Thượng – đỉnh Ba Vì"), "den-thuong-dinh-ba-vi");
});
