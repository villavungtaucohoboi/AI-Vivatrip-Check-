import "server-only";
import { getPlan } from "@/lib/cruise-plan";
import { toursOfMonth } from "@/lib/cruise-plan-core";
import { todayVN, type Departure } from "@/lib/europa-tour-core";
import { MONTHS, optionOf } from "@/lib/luxury-cruises";

export const ALASKA = "royal-princess-alaska";
/** Mọi ngày đi còn bán và giá theo tháng của 1 tour, lấy từ /admin/gia-tau */
export async function getTourDates(slug: string) {
  const { plan, extras } = await getPlan();
  const tours = MONTHS.flatMap((m) => toursOfMonth(m, plan, todayVN(), extras)).filter((t) => t.o.slug === slug && t.dates.length);
  const deps = tours.flatMap((t) => t.dates.map((d): Departure => ({ date: d.date, price: t.price, status: "hoi", ...(!d.firm && { maybe: true as const }) })));
  const prices = deps.flatMap((d) => d.price ?? []);
  return { o: tours[0]?.o ?? optionOf(slug)!, deps, low: prices.length ? Math.min(...prices) : null };
}
export const getAlaska = () => getTourDates(ALASKA);
