import "server-only";
import { getPlan } from "@/lib/cruise-plan";
import { toursOfMonth } from "@/lib/cruise-plan-core";
import { todayVN, type Departure } from "@/lib/europa-tour-core";
import { MONTHS, optionOf } from "@/lib/luxury-cruises";

export const ALASKA = "royal-princess-alaska";
/** Ngày đi và giá tour Alaska, lấy từ /admin/gia-tau nên sửa ở đó là đổi cả 2 nơi */
export async function getAlaska() {
  const { plan, extras } = await getPlan();
  const tours = MONTHS.flatMap((m) => toursOfMonth(m, plan, todayVN(), extras)).filter((t) => t.o.slug === ALASKA && t.dates.length);
  const deps = tours.flatMap((t) => t.dates.map((d): Departure => ({ date: d.date, price: t.price, status: "hoi" })));
  const prices = deps.flatMap((d) => d.price ?? []);
  return { o: tours[0]?.o ?? optionOf(ALASKA)!, deps, low: prices.length ? Math.min(...prices) : null };
}
