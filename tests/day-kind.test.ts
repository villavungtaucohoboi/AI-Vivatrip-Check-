import assert from "node:assert/strict";
import { test } from "node:test";
import { daySub, dayKind } from "@/lib/day-kind";
import { optionOf } from "@/lib/luxury-cruises";

const show = (slug: string) => optionOf(slug)!.days.map((d) => `${dayKind(d)} | ${daySub(d)}`);

test("loại ngày và giờ tàu lấy đúng từ lịch trình", () => {
  assert.deepEqual(show("star-voyager-quang-chau"), [
    "cang | Tàu rời bến 19:00", "cang | Tàu ghé 11:00 – 21:00", "bien | Bữa ăn: sáng, trưa, tối", "cang | Tàu cập bến 14:00",
    "bo | Bữa ăn: sáng, trưa, tối", "bo | Bữa ăn: sáng, trưa, tối", "bay | Chuyến bay đêm",
  ]);
  assert.deepEqual(show("navigator-of-the-seas"), ["cang | Tàu rời bến 16:00", "cang | Tàu ghé 14:30 – 21:00", "cang | Tàu ghé 08:00 – 18:00", "cang | Tàu ghé 07:00 – 20:00", "bien | Bữa ăn: 3 bữa trên tàu", "cang | Tàu cập bến 07:00"]);
  assert.deepEqual(show("genting-dream-thang-3"), ["bay | Bữa ăn: tối", "cang | Tàu rời bến 20:00", "cang | Tàu ghé 08:00 – 19:00", "bay | Bữa ăn: sáng, trưa"]);
  assert.equal(show("royal-princess-alaska")[6], "bien | Tàu ghé 06:00 – 14:30");
});
