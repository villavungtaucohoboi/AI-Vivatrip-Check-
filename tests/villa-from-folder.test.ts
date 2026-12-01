import { test } from "node:test";
import assert from "node:assert/strict";
import { areaFromFolder, cleanVillaName, duplicateGroups, guessFromContent, makeVillaCode } from "@/lib/villa-from-folder";

test("areaFromFolder lấy khu vực từ thư mục cha", () => {
  assert.equal(areaFromFolder("VILLA SÓC SƠN"), "Sóc Sơn");
  assert.equal(areaFromFolder("CĐ VILLA - HOMESTAY HÒA BÌNH"), "Hòa Bình");
  assert.equal(areaFromFolder("CĐ VILLA - HOMESTAY HN"), "");
});

test("cleanVillaName bỏ số thứ tự đầu", () => {
  assert.equal(cleanVillaName("01. Salsa  View Hồ"), "Salsa View Hồ");
  assert.equal(cleanVillaName("Nam Viên"), "Nam Viên");
});

test("guessFromContent đoán phòng/khách/tiện ích", () => {
  const g = guessFromContent("Villa 5 phòng ngủ, phù hợp 20-30 khách, có bể bơi, karaoke, BBQ, sân pickleball, view hồ Đồng Đò");
  assert.equal(g.bedrooms, 5);
  assert.equal(g.standard_guests, 20);
  assert.equal(g.max_guests, 30);
  assert.deepEqual([g.pool, g.karaoke, g.bbq, g.pickleball, g.near_lake], [true, true, true, true, true]);
});

test("makeVillaCode không trùng", () => {
  const taken = new Set(["hn-salsa"]);
  assert.equal(makeVillaCode("Salsa", taken), "HN-SALSA-2");
  assert.equal(makeVillaCode("Đồi Thông", taken), "HN-DOI-THONG");
});

test("duplicateGroups gom căn trùng tên (bỏ dấu, chữ villa)", () => {
  const g = duplicateGroups([{ product_name: "Villa Salsa" }, { product_name: "salsa" }, { product_name: "Nam Viên" }]);
  assert.equal(g.length, 1);
  assert.equal(g[0].length, 2);
});

test("guessFromContent bỏ số khách nhỏ (phụ thu 1 khách)", () => {
  const g = guessFromContent("Villa 4 phòng ngủ cho 16 khách. Phụ thu 1 khách 200k");
  assert.equal(g.standard_guests, 16);
  assert.equal(g.max_guests, null);
});

test("hồ bơi không phải gần hồ", () => {
  assert.equal(guessFromContent("Villa có hồ bơi riêng, hỗ trợ BBQ").near_lake, false);
  assert.equal(guessFromContent("view hồ Đồng Đò").near_lake, true);
});

test("số phòng ngủ: ưu tiên 'tổng', không thì số lớn nhất", () => {
  assert.equal(guessFromContent("Villa chia 2 căn, mỗi căn gồm 2 phòng ngủ. Tổng 4 phòng ngủ - 5 giường").bedrooms, 4);
  assert.equal(guessFromContent("tầng 1: 1 phòng ngủ, cả villa 6 phòng ngủ").bedrooms, 6);
});

test("bundleByHotel gom khách sạn nhiều đối tác, rẻ nhất lên đầu; villa đứng riêng", async () => {
  const { bundleByHotel } = await import("@/lib/hotel-group");
  const g = bundleByHotel([
    { id: "1", type: "resort", product_name: "The Empyrean Cam Ranh Beach Resort", area: "Cam Ranh", price: 1600000 },
    { id: "2", type: "villa", product_name: "Salsa", area: "Sóc Sơn", price: null },
    { id: "3", type: "resort", product_name: "The Empyrean Cam Ranh Beach Resort", area: "Cam Ranh", price: 1300000 },
  ]);
  assert.deepEqual(g.map((x) => x.map((p) => p.id)), [["3", "1"], ["2"]]);
});
