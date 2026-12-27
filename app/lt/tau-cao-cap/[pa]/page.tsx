import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, CalendarDays, MapPin, Moon, Plane, Ship } from "lucide-react";
import { Heading, List, Meals, Photo, PriceNote, Shell, ZALO } from "@/components/luxury/parts";
import { BASE, TourBar, TourCard } from "@/components/luxury/tour-card";
import { MONTHS, POLICY, cityOf, flightOf, optionOf, thumb, vndK } from "@/lib/luxury-cruises";
import { getPlan } from "@/lib/cruise-plan";
import { addDays, backOf, customize, toursOfMonth, type PlanDate } from "@/lib/cruise-plan-core";
import { todayVN } from "@/lib/tour-utils";
import { cn } from "@/lib/utils";

type P = { params: Promise<{ pa: string }>; searchParams: Promise<{ thang?: string; di?: string }> };

const dm = (s: string) => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}`;

/** Tour theo tháng khách đã chọn (?thang=3; link cũ dùng ?di=2027-03-06). Không có tháng → lấy tháng gần nhất còn tour này. */
async function load({ params, searchParams }: P) {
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
  return { o, t, others };
}
const range = (o: Parameters<typeof backOf>[0], d: PlanDate[]) => (d.length === 1 ? `${dm(d[0].date).slice(0, 5)} – ${dm(backOf(o, d[0].date))}` : `${d.map((x) => dm(x.date).slice(0, 5)).join(", ")}/${d[0].date.slice(0, 4)}`);

export async function generateMetadata(p: P): Promise<Metadata> {
  const r = await load(p);
  if (!r) return { title: "Lịch trình tàu cao cấp – VivaTrip", robots: { index: false, follow: false } };
  const { o, t } = r;
  const title = `${o.ship}: ${o.name}${t?.dates.length ? ` (${range(o, t.dates)})` : ""} – VivaTrip`;
  const description = `${o.duration}${t?.price ? `, giá từ ${vndK(t.price)}/người, ${flightOf(o).text.toLowerCase()}` : ` từ ${cityOf(o)}`}. ${o.highlights.join(" · ")}`;
  return { title, description, robots: { index: false, follow: false }, openGraph: { title, description, siteName: "VivaTrip", images: [{ url: thumb(o.cover) }] } };
}

export default async function LuxuryCruiseDetail(p: P) {
  const r = await load(p);
  if (!r) notFound();
  const { o, t, others } = r;
  const month = t?.month;
  const dates = t?.dates ?? [];
  const firm = dates.filter((d) => d.firm);
  const maybe = dates.filter((d) => !d.firm);
  const when = !dates.length ? "VivaTrip báo theo lịch tàu" : firm.length ? range(o, firm) : `${range(o, maybe)} (dự kiến)`;
  // Ngày ghi ở từng ngày trong lịch trình: chỉ khi tháng này có đúng 1 ngày đi
  const main = firm.length ? firm : dates;
  const only = main.length === 1 ? main[0].date : null;
  const dayLabel = (i: number) => (!only ? null : only === o.from && o.days[i].date ? o.days[i].date : dm(addDays(only, i)).slice(0, 5));
  const policy = o.policy ?? POLICY;
  const facts: { I: typeof MapPin; k: string; v: string; s?: string }[] = [
    { I: MapPin, k: "Khởi hành từ", v: cityOf(o), s: o.start },
    { I: CalendarDays, k: "Ngày đi", v: when, s: firm.length && maybe.length ? `Dự kiến thêm ${maybe.map((d) => dm(d.date).slice(0, 5)).join(", ")}` : undefined },
    { I: Moon, k: "Thời gian", v: o.duration },
    { I: Ship, k: "Du thuyền", v: `${o.ship} · 5 sao` },
    { I: Plane, k: "Hàng không", v: o.air, s: o.city ? undefined : flightOf(o).text },
  ];
  return (
    <Shell>
      <TourBar o={o} month={month} />
      <header className="relative isolate flex min-h-[72svh] flex-col justify-end overflow-hidden text-white sm:min-h-[70vh]">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Photo i={o.hero ?? o.cover} eager sizes="100vw" className="qs-kenburns object-[60%_60%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(25,10,8,.4)_0%,rgba(25,10,8,.05)_30%,rgba(43,21,18,.55)_62%,rgba(43,21,18,.97)_100%)]" />
        </div>
        <div className="absolute inset-x-0 top-0 mx-auto w-full max-w-6xl px-5 pt-5 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-10 w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,.45)] sm:h-12" />
        </div>
        <div className="mx-auto w-full max-w-6xl px-5 pb-9 pt-24 sm:px-6 sm:pb-14">
          <p className="lx-script text-[29px] leading-none sm:text-[40px]">Du thuyền {o.ship}</p>
          <h1 className="lx-serif mt-2 max-w-3xl text-[34px] font-bold leading-[1.12] drop-shadow-lg sm:text-[56px]">{o.name.replace(/ – /g, "\u00a0– ")}</h1>
          <p className="mt-3 flex flex-wrap gap-2 text-[14.5px] font-bold">
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-ink"><Moon className="h-4 w-4 text-teal" />{o.duration}</span>
            <span className="hidden items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-ink sm:flex"><CalendarDays className="h-4 w-4 text-teal" />{when}</span>
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14.5px] font-semibold text-white/95">
            <MapPin className="h-4 w-4 text-sand" />
            {o.route.map((r, i) => <span key={i}>{i > 0 && <span className="mr-2 text-white/60">→</span>}{r}</span>)}
          </p>
        </div>
      </header>

      <section className="border-b border-border bg-white px-4 sm:px-6">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-4 py-5 sm:grid-cols-5 sm:py-7">
          {facts.map(({ I, k, v, s }) => (
            <div key={k} className="flex gap-2.5">
              <I className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
              <div className="min-w-0">
                <dt className="text-[12.5px] text-ink-muted">{k}</dt>
                <dd className="text-[15px] font-bold leading-snug text-ink">{v}{s && <span className="block text-[13px] font-medium text-ink-muted">{s}</span>}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      {t?.ref && (
        <p className="mx-auto mt-5 max-w-6xl px-4 sm:px-6">
          <span className="block rounded-2xl border border-dashed border-sand bg-sand-light p-4 text-[14.5px] leading-relaxed text-ink">
            <b>Đây là ngày dự kiến theo lịch tàu.</b> Giờ bay và giá dưới đây để tham khảo. VivaTrip xác nhận giá, giờ bay và chỗ chính xác khi bạn <a href={ZALO} target="_blank" rel="noopener noreferrer" className="font-bold text-teal-dark underline">nhắn Zalo</a>.
          </span>
        </p>
      )}

      <section className="px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Từng ngày một" title="Lịch trình chi tiết" />
          <ol className="mt-8 space-y-12 sm:mt-12 sm:space-y-20">
            {o.days.map((d, i) => {
              const big = d.images.find((x) => !x.small);
              const rest = d.images.filter((x) => x !== big);
              return (
                <li key={i} className={cn("grid items-center gap-5 sm:gap-12", d.images.length ? "sm:grid-cols-2" : "mx-auto w-full max-w-2xl")}>
                  {d.images.length > 0 && <div className={cn("qs-rv", i % 2 && "sm:order-2")}>
                      {big && <div className="aspect-[4/3] overflow-hidden rounded-3xl shadow-[0_18px_50px_-24px_rgba(60,20,15,0.5)]"><Photo i={big} /></div>}
                    {rest.length > 0 && (
                      <div className={cn("grid gap-2.5", big ? "mt-2.5" : rest.length === 2 && "mx-auto max-w-[400px]", rest.length === 1 ? "grid-cols-1" : rest.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
                        {rest.map((x) => (
                          <div key={x.src} className={cn("overflow-hidden rounded-2xl", rest.length === 1 ? "aspect-[21/9]" : "aspect-[4/3]")}><Photo i={x} sizes={rest.length === 1 ? undefined : rest.length === 2 ? "(max-width: 640px) 50vw, 25vw" : "(max-width: 640px) 33vw, 17vw"} /></div>
                        ))}
                      </div>
                    )}
                  </div>}
                  <div className="qs-rv" style={{ ["--d" as string]: "120ms" }}>
                    <p className="flex items-baseline gap-3">
                      <span className="lx-script text-[32px] leading-none text-teal sm:text-[38px]">Ngày {i + 1}</span>
                      {dayLabel(i) && <span className="text-[14px] font-bold text-ink-muted">{dayLabel(i)}</span>}
                    </p>
                    <h3 className="lx-serif mt-1.5 text-[24px] font-bold leading-snug text-ink sm:text-[30px]">{d.title}</h3>
                    <div className="mt-3"><Meals text={d.meals} /></div>
                    <ul className="mt-4 space-y-3 border-l-2 border-teal-light pl-4">
                      {d.items.map((x) => (
                        <li key={x.d} className="relative text-[15.5px] leading-relaxed text-ink">
                          <i className="absolute -left-[21px] top-2.5 h-2 w-2 rounded-full bg-teal" />
                          {x.t && <b className="mr-1.5 text-teal-dark">{x.t}</b>}
                          {x.d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="px-4 pb-12 sm:px-6 sm:pb-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Trên du thuyền" title={`Khám phá ${o.ship}`} />
          <div className={cn("mt-6 grid gap-4 sm:mt-10", o.gallery.some((x) => x.small) ? "grid-cols-2 sm:grid-cols-5" : "sm:grid-cols-3 sm:gap-6")}>
            {o.gallery.map((x) => (
              <figure key={x.src} className="qs-rv">
                <div className="aspect-[4/3] overflow-hidden rounded-3xl"><Photo i={x} sizes="(max-width: 640px) 100vw, 33vw" /></div>
                <figcaption className="mt-2.5 text-[14.5px] leading-snug text-ink-muted">{x.alt}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="gia" className="scroll-mt-16 lg:scroll-mt-24 bg-[linear-gradient(180deg,#fff4ef,#fff)] px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker={o.city ? "Giá vé tàu" : "Giá trọn gói"} title={`Chọn hạng cabin${month && t?.price ? `, tháng ${Number(month.slice(5))}` : ""}`} center />
          <div className={cn("mx-auto mt-8 grid gap-4 sm:gap-6", o.cabins.length === 3 ? "sm:grid-cols-3" : "max-w-3xl sm:grid-cols-2")}>
            {o.cabins.map((c, i) => {
              const top = i === o.cabins.length - 1;
              return (
                <div key={c.name} className={cn("qs-rv rounded-3xl p-6", top ? "bg-gradient-to-br from-teal to-coral text-white shadow-lg" : "bg-white ring-1 ring-border shadow-card")}>
                  <h3 className="lx-serif text-[22px] font-bold">{c.name}</h3>
                  <p className={cn("mt-0.5 text-[14px]", top ? "text-white/90" : "text-ink-muted")}>{c.note}</p>
                  <p className="lx-serif mt-5 text-[32px] font-bold leading-none">{c.price ? vndK(c.price) : "Liên hệ"}</p>
                  <p className={cn("mt-1.5 text-[14px]", top ? "text-white/90" : "text-ink-muted")}>mỗi khách, ở 2 khách/cabin</p>
                  {c.single && <p className={cn("mt-4 border-t pt-3 text-[14px]", top ? "border-white/30" : "border-border")}>Ở một mình, thêm <b>{vndK(c.single)}</b></p>}
                </div>
              );
            })}
          </div>
          <ul className="mx-auto mt-6 max-w-3xl space-y-1 text-center text-[14px] text-ink-muted">
            {o.priceNotes.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <div className="mx-auto mt-6 max-w-3xl"><PriceNote /></div>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 sm:gap-14">
          <div><h2 className="lx-serif mb-4 text-[26px] font-bold text-ink">Giá đã gồm</h2><List items={o.includes} ok /></div>
          <div>
            <h2 className="lx-serif mb-4 text-[26px] font-bold text-ink">Chưa gồm</h2><List items={o.excludes} />
            <p className="mt-6 flex gap-2.5 rounded-2xl bg-teal-light p-4 text-[14.5px] leading-relaxed text-ink"><BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal" /> {o.visa}</p>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-6xl divide-y divide-border border-y border-border">
          {[["Đặt chỗ và thanh toán", policy.book], ["Quy định huỷ", policy.cancel], ["Giấy tờ và lưu ý", policy.papers]].map(([t, l]) => (
            <details key={t as string} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[17px] font-bold text-ink">{t as string}<span className="text-[24px] font-normal leading-none text-teal transition-transform group-open:rotate-45">+</span></summary>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-ink-muted">{(l as string[]).map((x) => <li key={x}>{x}</li>)}</ul>
            </details>
          ))}
        </div>
      </section>

      <section className="bg-[#fff4ef] px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          {others.length > 0 && (
            <>
              <Heading kicker="Tour khác" title={month ? `Cùng đi tháng ${Number(month.slice(5))}` : "Xem thêm hành trình"} />
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((t) => <TourCard key={t.o.slug} t={t} />)}
              </div>
            </>
          )}
          <a href={`${BASE}#chon-thang`} className="mt-8 inline-flex h-12 items-center rounded-full border-2 border-teal bg-white px-6 text-[15px] font-bold text-teal-dark">Chọn tháng khác</a>
        </div>
      </section>
    </Shell>
  );
}
