import { test } from "node:test";
import assert from "node:assert/strict";
import { transportOf } from "@/lib/tour-transport";

const T = (name: string, airline: string | null = null, route = "", flights: string | null = null) => ({ name, airline, route_text: route, flights });

test("phương tiện tour: máy bay / ô tô / tàu", () => {
  assert.deepEqual(transportOf(T("DUBAI", "Emirates 5*")), ["plane"]);
  assert.deepEqual(transportOf(T("NAM NINH - THANH TÚ SƠN", "Ô tô")), ["bus"]);
  assert.deepEqual(transportOf(T("[NO SHOP] HÀ NỘI - HỮU NGHỊ - THÁI BÌNH CỔ TRẤN - NAM NINH")), ["bus"]);
  assert.deepEqual(transportOf(T("HÀ NỘI - HÀ KHẨU - CÔN MINH – ĐẠI LÝ", null, "", null), '{"t":"Hà Nội – Lào Cai – Hà Khẩu","items":["Xe đón đoàn đi Lào Cai","Đi tàu cao tốc về Côn Minh"]}'), ["bus", "train"]);
  assert.deepEqual(transportOf(T("THÀNH ĐÔ", "Bay thẳng Sichuan Airlines + Tàu cao tốc")), ["plane", "train"]);
  assert.deepEqual(transportOf(T("HÀ NỘI - BALI 4N3D"), '{"items":["Xe đưa ra sân bay Nội Bài đáp chuyến bay"]}'), ["plane"]);
  assert.deepEqual(transportOf(T("SỞ THÚ TRÙNG KHÁNH")), []);
});
