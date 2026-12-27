import "server-only";
import { unstable_cache } from "next/cache";
import { fullPlan, hidePrices, type Covers, type PlanMonths, type SavedPlan } from "@/lib/cruise-plan-core";
import { presign, r2Ready } from "@/lib/r2";

// Tour tàu từng tháng Admin xếp ở /admin/gia-tau, cất 1 file trong kho R2. File này AI CŨNG ĐỌC ĐƯỢC: chỉ để giá bán, không để giá nhập / com.
const KEY = "cau-hinh/tour-tau.json";
export const PLAN_TAG = "cruise-plan";
const DENIED = "Kho R2 từ chối mã truy cập. Kiểm tra R2_ACCESS_KEY_ID và R2_SECRET_ACCESS_KEY trên Vercel.";

export async function readPlan(): Promise<SavedPlan> {
  const res = await fetch(presign("GET", KEY, 60), { cache: "no-store" });
  if (res.status === 404) return { rev: "", months: {} };
  if (res.status === 401 || res.status === 403) throw new Error(DENIED);
  if (!res.ok) throw new Error(`Không đọc được kho tour (${res.status})`);
  return (await res.json()) as SavedPlan;
}
/** Lưu các tháng và ảnh bìa vừa sửa, phần khác giữ nguyên. Trả null khi người khác đã lưu trước đó. */
export async function writePlan(rev: string, months: PlanMonths, covers: Record<string, string | null>): Promise<SavedPlan | null> {
  const old = await readPlan();
  if (old.rev !== rev) return null;
  const next: SavedPlan = { rev: new Date().toISOString(), months: { ...old.months, ...months }, covers: Object.fromEntries(Object.entries({ ...old.covers, ...covers }).filter((x): x is [string, string] => !!x[1])) };
  const res = await fetch(presign("PUT", KEY, 60), { method: "PUT", body: JSON.stringify(next), headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (res.status === 401 || res.status === 403) throw new Error(DENIED);
  if (!res.ok) throw new Error(`Không lưu được (${res.status})`);
  return next;
}

const cached = unstable_cache(readPlan, [PLAN_TAG], { tags: [PLAN_TAG], revalidate: 3600 });

/** Tour từng tháng kèm giá mới nhất, dùng cho trang gửi khách */
export async function getPlan(): Promise<{ plan: PlanMonths; covers: Covers }> {
  if (r2Ready()) return { plan: fullPlan({}), covers: {} };
  try {
    const s = await cached();
    return { plan: fullPlan(s.months), covers: s.covers ?? {} };
  } catch (e) {
    console.error("[tour-tau]", e);
    // Mã R2 sai thì Admin cũng không lưu được gì → lịch trong code vẫn đúng. Lỗi tạm thời khác → ẩn giá.
    return { plan: (e as Error).message === DENIED ? fullPlan({}) : hidePrices(fullPlan({})), covers: {} };
  }
}
