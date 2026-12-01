import { test } from "node:test";
import assert from "node:assert/strict";
import { priceIncludes, resortQuoteText } from "@/lib/resort-text";
import type { HotelRate, Product } from "@/lib/types";

test("priceIncludes: lấy quyền lợi trong bảng giá + ăn sáng, bỏ trùng", () => {
  assert.deepEqual(priceIncludes({ perks: "• Ăn sáng buffet\n- Miễn phí hồ bơi khoáng\n• Ăn sáng buffet" }, [{ breakfast: true, rate_plan: null }]), [
    "Ăn sáng buffet",
    "Miễn phí hồ bơi khoáng",
  ]);
  assert.deepEqual(priceIncludes({ perks: null }, [{ breakfast: true, rate_plan: null }, { breakfast: true, rate_plan: null }]), ["Ăn sáng"]);
  assert.deepEqual(priceIncludes({ perks: "" }, []), []);
});

test("resortQuoteText ngắn: tên + sao, nội dung, giá bao gồm; không liệt kê hạng phòng", () => {
  const p = { product_name: "Mandala Retreats Kim Bôi", star: 5, area: "Hòa Bình", sub_region: "Kim Bôi", note: "⭐ Điểm nổi bật\n• Khoáng nóng tận phòng", perks: "Ăn sáng", pool: true } as unknown as Product;
  const t = resortQuoteText(p, [{ room_type: "Deluxe", breakfast: true } as unknown as HotelRate]);
  assert.match(t, /MANDALA RETREATS KIM BÔI ⭐⭐⭐⭐⭐/);
  assert.match(t, /📍 Kim Bôi, Hòa Bình/);
  assert.match(t, /Khoáng nóng tận phòng/);
  assert.match(t, /💰 Giá bao gồm\n• Ăn sáng/);
  assert.doesNotMatch(t, /HẠNG PHÒNG/);
});
