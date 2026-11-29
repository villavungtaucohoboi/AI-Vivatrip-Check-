import { test } from "node:test";
import assert from "node:assert/strict";
import { attractionsOf, hotelWorthShowing, imgMeta, pairImages, pdfFileName, placeImages, tourThumb } from "@/lib/tour-pdf-layout";

const day = (t: string, items: string[] = []) => ({ t, meals: "", items });
const egypt = [
  day("TP HÀ NỘI – DUBAI"),
  day("CAIRO – KIM TỰ THÁP", ["Đại Kim Tự Tháp Giza", "Tượng Nhân sư (Great Sphinx)"]),
  day("CAIRO – ỐC ĐẢO BAHARIYA – SA MẠC SAHARA", ["Sa mạc Trắng"]),
  day("CAIRO - LUXOR – ĐỀN LUXOR", ["Đền Karnak"]),
  day("LUXOR: THUNG LŨNG CÁC VỊ VUA – HURGHADA"),
  day("CAIRO - OLD CAIRO - CHỢ KHAN EL KHALILI - TP HN"),
  day("TP HÀ NỘI"),
];

test("attractionsOf: bỏ Hà Nội/sân bay, bỏ tên ngắn nằm trong tên dài, viết hoa đẹp", () => {
  const a = attractionsOf(egypt, "Hà Nội");
  assert.ok(!a.some((x) => /hà nội|hn$/i.test(x)), a.join(" | "));
  assert.ok(a.includes("Kim Tự Tháp"));
  assert.ok(a.includes("Thung Lũng các Vị Vua"));
  assert.ok(a.includes("Đền Luxor") && !a.includes("Luxor"));
  assert.ok(a.includes("Old Cairo") && !a.includes("Cairo"));
  assert.ok(a.includes("Chợ Khan El Khalili"));
});

test("attractionsOf: tiêu đề đã viết thường thì giữ nguyên", () => {
  assert.deepEqual(attractionsOf([day("Hà Nội – Sân bay Narita"), day("Tokyo – Núi Phú Sĩ")], "Hà Nội"), ["Tokyo", "Núi Phú Sĩ"]);
});

test("placeImages: ảnh đầu là bìa, ảnh khác vào đúng ngày theo chú thích", () => {
  const imgs = pairImages(
    ["a", "b", "c", "d", "e"],
    ["Kim Tự Tháp Giza", "Đền Karnak, Luxor", "Sa mạc Trắng, Bahariya", "Mặt nạ vàng", "Chợ Khan El Khalili, Cairo"]
  );
  const p = placeImages(imgs, egypt);
  assert.equal(p.hero?.src, "a");
  assert.deepEqual(p.byDay[3].map((x) => x.src), ["b"]);
  assert.deepEqual(p.byDay[2].map((x) => x.src), ["c"]);
  assert.deepEqual(p.byDay[5].map((x) => x.src), ["e"]);
  assert.deepEqual(p.rest.map((x) => x.src), ["d"]);
});

test("placeImages: chưa có chú thích thì rải đều các ngày giữa", () => {
  const p = placeImages(pairImages(["a", "b", "c", "d"], []), egypt);
  assert.equal(p.byDay[0].length + p.byDay[6].length, 0);
  assert.equal(p.byDay.flat().length, 3);
});

test("hotelWorthShowing bỏ 'khách sạn' chung chung", () => {
  assert.equal(hotelWorthShowing("khách sạn"), false);
  assert.equal(hotelWorthShowing("Khách sạn 4* tại Cairo"), true);
});

test("pdfFileName: bỏ dấu, bỏ ghi chú khách sạn", () => {
  assert.equal(pdfFileName("AI CẬP 2026: Đền Luxor / Khách sạn 4*"), "Lich-trinh-AI-CAP-2026-Den-Luxor");
});

test("imgMeta đọc bề rộng + ngày từ tên file; ảnh không khớp chú thích thì theo ngày trong file đối tác", () => {
  assert.deepEqual(imgMeta("https://x/routes/ab/v3-2-w300-d4.jpg"), { w: 300, day: 4 });
  assert.deepEqual(imgMeta("https://x/a.jpg"), { w: 0, day: 0 });
  const p = placeImages(pairImages(["a-w900-d0.jpg", "b-w300-d6.jpg"], ["", "Cảnh đẹp"]), egypt);
  assert.deepEqual(p.byDay[5].map((x) => x.src), ["b-w300-d6.jpg"]);
});

test("tourThumb: ảnh tour trong kho → bản _t; link khác giữ nguyên", () => {
  assert.equal(tourThumb("https://x.supabase.co/storage/v1/object/public/tour-images/routes/ab/v3c-1-w300-d0.jpg"), "https://x.supabase.co/storage/v1/object/public/tour-images/routes/ab/v3c-1-w300-d0_t.jpg");
  assert.equal(tourThumb("https://anh.vivatrip.vn/sb/tour-images/routes/ab/v3c-1-w300-d2.webp"), "https://anh.vivatrip.vn/sb/tour-images/routes/ab/v3c-1-w300-d2_t.webp");
  assert.equal(tourThumb("https://example.com/a.jpg"), "https://example.com/a.jpg");
});
