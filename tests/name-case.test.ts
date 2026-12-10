import { test } from "node:test";
import assert from "node:assert/strict";
import { titleCaseName as t } from "@/lib/name-case";

test("hoa đầu mỗi từ", () => {
  assert.equal(t("the chill vạn hạnh"), "The Chill Vạn Hạnh");
  assert.equal(t("ROSES - PEACE SEEKER"), "Roses - Peace Seeker");
  assert.equal(t("mê linh - chú bi"), "Mê Linh - Chú Bi");
  assert.equal(t("moon homestay 1 - út hoàng"), "Moon Homestay 1 - Út Hoàng");
  assert.equal(t("VILLA NGÔ QUYỀN"), "Villa Ngô Quyền");
  assert.equal(t("lamour tuyền lâm"), "Lamour Tuyền Lâm");
  assert.equal(t("L'amour Villa (tuyền lâm)"), "L'amour Villa (Tuyền Lâm)");
  assert.equal(t("FUHI'S HOUSE"), "Fuhi's House");
  assert.equal(t("Đà lạt"), "Đà Lạt");
});

test("giữ chữ viết tắt, số, tên viết hoa xen kẽ", () => {
  assert.equal(t("minn 2"), "Minn 2");
  assert.equal(t("white 4pn"), "White 4PN");
  assert.equal(t("y1 bạch đằng"), "Y1 Bạch Đằng");
  assert.equal(t("nam hồ 6.6"), "Nam Hồ 6.6");
  assert.equal(t("White II 8.2"), "White II 8.2");
  assert.equal(t("Vinpearl Resort & Spa"), "Vinpearl Resort & Spa");
  assert.equal(t("VinHolidays Fiesta"), "VinHolidays Fiesta");
  assert.equal(t("Khách sạn TP.HCM"), "Khách Sạn TP.HCM");
  assert.equal(t("Villa BBQ   view hồ"), "Villa BBQ View Hồ");
  assert.equal(t("12 DIC - MÊ ĐL"), "12 DIC - Mê ĐL");
});

test("viết tắt thương hiệu, từ nối, bi-a, voco", () => {
  assert.equal(t("JW Marriott Cam Ranh Bay Resort & Spa"), "JW Marriott Cam Ranh Bay Resort & Spa");
  assert.equal(t("AVS Hotel Phú Quốc"), "AVS Hotel Phú Quốc");
  assert.equal(t("DC Aroma - View Hồ"), "DC Aroma - View Hồ");
  assert.equal(t("MT Ba Vì"), "MT Ba Vì");
  assert.equal(t("ncb 1"), "NCB 1");
  assert.equal(t("HMT HOUSE"), "HMT House");
  assert.equal(t("OLALA Villa - Sân Pick"), "Olala Villa - Sân Pick");
  assert.equal(t("Four Points by Sheraton Đà Nẵng"), "Four Points by Sheraton Đà Nẵng");
  assert.equal(t("Fleur de Lys Hotel Quy Nhơn"), "Fleur de Lys Hotel Quy Nhơn");
  assert.equal(t("L'Azure Resort and Spa Phú Quốc"), "L'Azure Resort and Spa Phú Quốc");
  assert.equal(t("la merci"), "La Merci");
  assert.equal(t("Tiger Villa - Sân vườn - Bi-a"), "Tiger Villa - Sân Vườn - Bi-a");
  assert.equal(t("voco Quảng Bình Resort"), "voco Quảng Bình Resort");
  assert.equal(t("hồ xuân hương - tường vi"), "Hồ Xuân Hương - Tường Vi");
  assert.equal(t("A8-22 Xanh villas"), "A8-22 Xanh Villas");
});

test("không hạ chữ đã viết hoa sẵn", () => {
  assert.equal(t("Mường Thanh Grand Xa La"), "Mường Thanh Grand Xa La");
  assert.equal(t("Villatel A-B"), "Villatel A-B");
  assert.equal(t("maison de nuage"), "Maison de Nuage");
});

test("checkNote: diện tích 12.000m² không bị coi là giá", async () => {
  const { checkNote } = await import("@/lib/note-check");
  const src = "Villa 5 phòng ngủ, khuôn viên 12.000m², giá 3.500.000đ/đêm";
  const sum = "⭐ TỔNG QUAN\n🛏️ 5 phòng ngủ · 📐 ~12.000m²\n💳 DỊCH VỤ TÍNH PHÍ\n💵 Giá 3.500.000đ/đêm";
  assert.ok(!checkNote(src, sum).issues.some((i) => /12\.?000/.test(i.text)), JSON.stringify(checkNote(src, sum)));
});

import { filterVisible } from "@/lib/product-visibility";
test("ẩn sản phẩm chưa có ảnh: villa riêng lẻ, khách sạn theo cả nhóm đối tác", () => {
  const rows = [
    { id: "v1", type: "villa", product_name: "A", thumbnail_url: null },
    { id: "v2", type: "villa", product_name: "B", thumbnail_url: "x.webp" },
    { id: "h1", type: "hotel", product_name: "Hotel Sao Biển", thumbnail_url: null },
    { id: "h2", type: "hotel", product_name: "Hotel Sao Biển", thumbnail_url: "y.webp" },
    { id: "h3", type: "resort", product_name: "Resort Mới Toanh", thumbnail_url: "" },
  ] as never[];
  assert.deepEqual(filterVisible(rows).map((p: { id: string }) => p.id), ["v2", "h1", "h2"]);
});
