import assert from "node:assert/strict";
import { test } from "node:test";
import { normalize } from "@/lib/cruise-plan-core";

test("bỏ ảnh bìa chụp nhầm tàu, giữ nguyên ảnh bìa khác", () => {
  const at = (f: string) => `https://anh.vivatrip.vn/tau-bia/${f}`;
  const covers = { "genting-dream-penang": at("genting-dream-penang-my5comt9.webp"), "genting-dream-tet": at("genting-dream-tet-abc.webp") };
  assert.deepEqual(normalize({ covers }).covers, { "genting-dream-tet": at("genting-dream-tet-abc.webp") });
  assert.deepEqual(normalize({ covers: { "genting-dream-penang": at("genting-dream-penang-moi.webp") } }).covers, { "genting-dream-penang": at("genting-dream-penang-moi.webp") });
});
