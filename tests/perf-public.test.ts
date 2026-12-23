import test from "node:test";
import assert from "node:assert/strict";
import { thumbOf } from "@/lib/img-url";
import { publicCruise } from "@/lib/cruise-public";
import type { Cruise } from "@/lib/cruise-types";

const SB = "https://x.supabase.co/storage/v1/object/public/product-images";
test("thumbOf: ảnh khách sạn trên Supabase có bản nhỏ, ảnh cũ khác giữ nguyên", () => {
  assert.equal(thumbOf(`${SB}/hotels/abc/01.webp`), `${SB}/hotels/abc/01_t.webp`);
  assert.equal(thumbOf(`${SB}/hotels/abc/01_t.webp`), `${SB}/hotels/abc/01_t.webp`);
  assert.equal(thumbOf(`${SB}/123/169-anh.webp`), `${SB}/123/169-anh.webp`);
  assert.equal(thumbOf("https://anh.vivatrip.vn/a/01-x.webp"), "https://anh.vivatrip.vn/a/01-x_t.webp");
});

test("publicCruise: bản gửi khách không còn giá, chiết khấu, file, link gốc", () => {
  const c = {
    id: "1", name: "Tàu A", price_adult: 1_000_000, price_child: 500_000, discount_percent: 20,
    child_prices: [{ age_label: "3-5", price: 1 }], cabins: [{ id: "c", name: "Suite", price: 9 }],
    files: [{ file_url: "https://drive" }], itinerary_url: "https://drive", note: "Xem https://drive/x", images: [],
  } as unknown as Cruise;
  const s = JSON.stringify(publicCruise(c));
  assert.ok(!/1000000|500000|drive|"price":[1-9]|"discount_percent":20/.test(s));
  assert.ok(s.includes("Suite"));
  assert.equal(publicCruise({ ...c, note: "Trẻ em 0-2t free" }).note, "Trẻ em 0-2t free");
});
