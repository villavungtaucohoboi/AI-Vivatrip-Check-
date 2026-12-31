import "server-only";
import { unstable_cache } from "next/cache";
import { presign, r2Ready } from "@/lib/r2";
import { DEFAULT_EUROPA, cleanEuropa, type EuropaInfo } from "@/lib/europa-tour-core";

// File này AI CŨNG ĐỌC ĐƯỢC (kho R2 mở): chỉ để giá bán và ngày đi, không để giá nhập / com / tên khách.
const KEY = "cau-hinh/msc-world-europa.json";
export const EUROPA_TAG = "europa-tour";

export async function readEuropa(): Promise<EuropaInfo> {
  const res = await fetch(presign("GET", KEY, 60), { cache: "no-store" });
  if (res.status === 404) return DEFAULT_EUROPA;
  if (!res.ok) throw new Error(`Không đọc được dữ liệu đã lưu (${res.status})`);
  const x = cleanEuropa(await res.json());
  if (typeof x === "string") throw new Error(`Dữ liệu đã lưu bị lỗi: ${x}`);
  return x;
}
export async function writeEuropa(x: EuropaInfo) {
  const res = await fetch(presign("PUT", KEY, 60), { method: "PUT", body: JSON.stringify(x), headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (!res.ok) throw new Error(`Không lưu được (${res.status})`);
}
const cached = unstable_cache(readEuropa, [EUROPA_TAG], { tags: [EUROPA_TAG], revalidate: 3600 });
/** Cho trang khách. Kho lỗi: hiện "Liên hệ" thay vì giá có thể đã cũ. */
export async function getEuropa(): Promise<EuropaInfo> {
  if (r2Ready()) return DEFAULT_EUROPA;
  try {
    return await cached();
  } catch (e) {
    console.error("[msc-world-europa]", e);
    return { std: null, street: null, sea: null, departures: [] };
  }
}
