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
