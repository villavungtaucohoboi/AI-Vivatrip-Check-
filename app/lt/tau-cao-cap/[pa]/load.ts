import { createHash } from "node:crypto";
import { MONTHS, optionOf } from "@/lib/luxury-cruises";
import { getPlan } from "@/lib/cruise-plan";
import { addDays, backOf, customize, toursOfMonth, type PlanDate } from "@/lib/cruise-plan-core";
import { todayVN } from "@/lib/tour-utils";

export type P = { params: Promise<{ pa: string }>; searchParams: Promise<{ thang?: string; di?: string }> };

export const dm = (s: string) => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}`;

/** Tour theo tháng khách đã chọn (?thang=3; link cũ dùng ?di=2027-03-06). Không có tháng → lấy tháng gần nhất còn tour này. */
export async function load({ params, searchParams }: P) {
  const { pa } = await params;
  const q = await searchParams;
  const base = optionOf(pa);
  if (!base) return null;
  const today = todayVN();
  const { plan, extras } = await getPlan();
  const all = MONTHS.flatMap((m) => toursOfMonth(m, plan, today, extras));
  const want = MONTHS.find((m) => (q.thang ? Number(m.slice(5)) === Number(q.thang) : q.di?.startsWith(m)));
  const mine = all.filter((t) => t.o.slug === pa);
  const t = mine.find((x) => x.month === want) ?? mine.find((x) => x.dates.length) ?? mine[0];
  // Admin đã gỡ tour khỏi mọi tháng: link cũ vẫn mở được lịch trình nhưng không hiện giá
  const o = t?.o ?? { ...customize(base, extras), priceNotes: [], cabins: base.cabins.map((c) => ({ ...c, price: undefined, single: undefined })) };
  const others = all.filter((x, i) => x.o.slug !== pa && (t ? x.month === t.month : all.findIndex((y) => y.o.slug === x.o.slug) === i)).slice(0, 3);
  // Đổi giá, ngày đi hay nội dung là mã này đổi → khách nhận file PDF mới
  const v = createHash("sha1").update(JSON.stringify([o, t?.month, t?.dates])).digest("hex").slice(0, 10);
  return { o, t, others, v };
}
export const range = (o: Parameters<typeof backOf>[0], d: PlanDate[]) => (d.length === 1 ? `${dm(d[0].date).slice(0, 5)} – ${dm(backOf(o, d[0].date))}` : `${d.map((x) => dm(x.date).slice(0, 5)).join(", ")}/${d[0].date.slice(0, 4)}`);

/** Tên file PDF, không dấu: VivaTrip-Star-Voyager-7N6D-T3 */
export const pdfName = (o: { ship: string; duration: string }, month?: string) =>
  `VivaTrip-${o.ship.replace(/\s+/g, "-")}-${o.duration.replace(/(\d+) ngày (\d+) đêm/, "$1N$2D")}${month ? `-T${Number(month.slice(5))}` : ""}`;
/** Ngày đi hiện cho khách và ngày ghi ở từng ngày lịch trình (chỉ khi tháng này có đúng 1 ngày đi) */
export function schedule({ o, t }: NonNullable<Awaited<ReturnType<typeof load>>>) {
  const dates = t?.dates ?? [];
  const firm = dates.filter((d) => d.firm);
  const maybe = dates.filter((d) => !d.firm);
  const when = !dates.length ? "VivaTrip báo theo lịch tàu" : firm.length ? range(o, firm) : `${range(o, maybe)} (dự kiến)`;
  const main = firm.length ? firm : dates;
  const only = main.length === 1 ? main[0].date : null;
  const dayLabel = (i: number) => (!only ? null : only === o.from && o.days[i].date ? o.days[i].date : dm(addDays(only, i)).slice(0, 5));
  const extra = firm.length && maybe.length ? `Dự kiến thêm ${maybe.map((d) => dm(d.date).slice(0, 5)).join(", ")}` : undefined;
  return { when, dayLabel, extra };
}
