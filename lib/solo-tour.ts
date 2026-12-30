import "server-only";
import { unstable_cache } from "next/cache";
import { presign, r2Ready } from "@/lib/r2";
import { EMPTY_SOLO, cleanSolo, type SoloInfo } from "@/lib/solo-tour-core";

// File này AI CŨNG ĐỌC ĐƯỢC (kho R2 mở): chỉ để giá bán, không để giá nhập / com / tên khách.
const KEY = "cau-hinh/ha-long-yen-tu.json";
export const SOLO_TAG = "solo-ha-long";

export async function readSolo(): Promise<SoloInfo> {
  const res = await fetch(presign("GET", KEY, 60), { cache: "no-store" });
  if (res.status === 404) return EMPTY_SOLO;
  if (!res.ok) throw new Error(`Không đọc được giá đã lưu (${res.status})`);
  const x = cleanSolo(await res.json());
  return typeof x === "string" ? EMPTY_SOLO : x;
}
export async function writeSolo(x: SoloInfo) {
  const res = await fetch(presign("PUT", KEY, 60), { method: "PUT", body: JSON.stringify(x), headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (!res.ok) throw new Error(`Không lưu được (${res.status})`);
}
const cached = unstable_cache(readSolo, [SOLO_TAG], { tags: [SOLO_TAG], revalidate: 3600 });
/** Cho trang khách: lỗi kho thì coi như chưa có giá, không hiện giá sai */
export async function getSolo(): Promise<SoloInfo> {
  if (r2Ready()) return EMPTY_SOLO;
  try {
    return await cached();
  } catch (e) {
    console.error("[ha-long-yen-tu]", e);
    return EMPTY_SOLO;
  }
}
