import { test } from "node:test";
import assert from "node:assert/strict";
import { transportOf } from "@/lib/tour-transport";

const T = (name: string, airline: string | null = null, country = "Trung Quốc", route = "") => ({ name, airline, route_text: route, flights: null, country });

test("chỉ tour Trung Quốc ghi rõ ô tô / cửa khẩu mới gắn 🚌", () => {
  assert.deepEqual(transportOf(T("NAM NINH - THANH TÚ SƠN", "Ô tô")), ["bus"]);
  assert.deepEqual(transportOf(T("[NO SHOP] HÀ NỘI - HỮU NGHỊ - THÁI BÌNH CỔ TRẤN - NAM NINH")), ["bus"]);
  assert.deepEqual(transportOf(T("HÀ KHẨU - CÔN MINH - ĐẠI LÝ")), ["bus"]);
  assert.deepEqual(transportOf(T("BẮC KINH - THƯỢNG HẢI", "AIR CHINA (CA)")), []);
  assert.deepEqual(transportOf(T("HÀ NỘI - CÁT BI - LỆ GIANG")), []);
  assert.deepEqual(transportOf(T("DUBAI", "Emirates 5*", "UAE (Dubai)")), []);
  assert.deepEqual(transportOf(T("HÀ NỘI - LÀO CAI - SAPA", null, "Việt Nam")), []);
});
