import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { BASE, Heading, OptionCard, OptionTabs, Photo, Shell, ZALO } from "@/components/luxury/parts";
import { IMG, MONTHS, OPTIONS, cityOf, minPrice, upcomingDepartures, vndK } from "@/lib/luxury-cruises";
import { getOptions } from "@/lib/cruise-prices";
import { todayVN } from "@/lib/tour-utils";
import { cn } from "@/lib/utils";

export const revalidate = 300;
const title = "Lịch trình tàu cao cấp 2027 – VivaTrip";
const N = OPTIONS.length;
const description = "Hành trình du thuyền 5 sao: Singapore – Melaka, Penang – Langkawi – Phuket, Hong Kong – Thâm Quyến. Lịch khởi hành tháng 1 đến tháng 5/2027.";
export const metadata: Metadata = { title, description, robots: { index: false, follow: false }, openGraph: { title, description, siteName: "VivaTrip", images: [{ url: "/tau/genting-melaka_t.webp" }] } };

const dm = (s: string) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
const WD = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const wd = (s: string) => WD[new Date(`${s}T00:00:00Z`).getUTCDay()];

const ONBOARD = [
  { i: IMG.gentingPool, t: "Khách sạn 5 sao trên biển", d: "Cabin ấm cúng hoặc ban công riêng ngắm biển, ngủ một đêm là tới điểm đến mới." },
  { i: IMG.marinaSunset, t: "Mỗi sáng một thành phố", d: "Singapore hiện đại, Melaka cổ kính, Hong Kong rực rỡ. Không phải thu dọn hành lý mỗi ngày." },
  { i: IMG.voyager2, t: "Ăn uống, giải trí trọn gói", d: "Các bữa ăn tiêu chuẩn, nhà hát, hồ bơi và hoạt động trên tàu đã nằm trong giá." },
];

export default async function LuxuryCruisePage() {
  const options = await getOptions();
  const from = Math.min(...options.flatMap((o) => minPrice(o) ?? []));
  const other = options.filter((o) => o.city);
  const deps = upcomingDepartures(todayVN());
  return (
    <Shell>
      <header className="relative isolate flex min-h-[88svh] flex-col overflow-hidden bg-[#2b1512] text-white sm:min-h-[88vh]">
        <div className="absolute inset-x-0 top-0 -z-10 h-[52%] overflow-hidden sm:h-full">
          <Photo i={IMG.genting} eager sizes="100vw" className="qs-kenburns object-[62%_100%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(25,10,8,.55)_0%,rgba(25,10,8,0)_30%,rgba(43,21,18,.25)_58%,rgba(43,21,18,1)_100%)]" />
        </div>
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-5 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-10 w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,.45)] sm:h-12" />
          <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-white/90">Du thuyền 2027</span>
        </div>
        <div className="mx-auto mt-auto w-full max-w-6xl px-5 pb-7 sm:px-6 sm:pb-9">
          <p className="lx-script text-[32px] leading-none drop-shadow sm:text-[46px]">Lịch trình tàu cao cấp</p>
          <h1 className="lx-serif mt-2 max-w-3xl text-[33px] font-bold leading-[1.12] drop-shadow-lg sm:text-[62px]">Ngủ một đêm, thức dậy ở thành phố khác</h1>
          <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/95 sm:text-[18px]">{N} hành trình du thuyền 5 sao{Number.isFinite(from) && `, giá từ ${vndK(from)}/khách`}.</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <a href="#phuong-an" className="flex h-12 items-center gap-1.5 rounded-full bg-gradient-to-r from-teal to-coral px-3.5 text-[14px] sm:px-6 sm:text-[15px] font-bold shadow-lg">Xem {N} phương án <ChevronDown className="h-4 w-4" /></a>
            <a href="#lich" className="flex h-12 items-center rounded-full bg-white/15 px-3.5 text-[14px] sm:px-6 sm:text-[15px] font-bold ring-1 ring-white/60 backdrop-blur">Lịch khởi hành</a>
          </div>
        </div>
      </header>

      <OptionTabs />

      <section id="phuong-an" className="scroll-mt-16 lg:scroll-mt-24 bg-[linear-gradient(180deg,#fff,#fff4ef)] px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Chọn hành trình" title={`${N} phương án cho chuyến đi của bạn`} center />
          <div className="mt-8 grid gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-7 sm:[&>:last-child:nth-child(odd)]:col-span-2 sm:[&>:last-child:nth-child(odd)]:w-[calc(50%-0.875rem)] sm:[&>:last-child:nth-child(odd)]:justify-self-center">
            {options.map((o, i) => <OptionCard key={o.slug} o={o} n={i} />)}
          </div>
        </div>
      </section>

      <section id="lich" className="scroll-mt-16 lg:scroll-mt-24 px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Lịch khởi hành" title="Tháng 1 đến tháng 5/2027" />
          <div className="qs-rv mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[13.5px] text-ink-muted">
            <span className="w-full text-[15px] text-ink">Các chuyến khởi hành từ <b>TP.HCM</b>{other.map((o) => <span key={o.slug}>, riêng {o.ship} lên tàu tại <b>{o.city}</b></span>)}. Ngày ghi dưới đây là ngày khởi hành.</span>
            <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-full bg-teal" /> Đã có lịch trình và giá trọn gói</span>
            <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-full border-2 border-coral bg-white" /> Dự kiến theo lịch tàu, VivaTrip xác nhận giá và chỗ</span>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MONTHS.map((m, k) => {
              const list = deps.filter((d) => d.date.startsWith(m));
              if (!list.length && m <= todayVN().slice(0, 7)) return null;
              return (
                <div key={m} className="qs-rv rounded-3xl border border-border bg-white p-4 shadow-card" style={{ ["--d" as string]: `${k * 70}ms` }}>
                  <h3 className="lx-serif flex items-baseline gap-2 text-[24px] font-bold text-ink">
                    Tháng {Number(m.slice(5))} <span className="font-sans text-[13px] font-medium text-ink-muted">{list.length ? `${list.length} chuyến` : ""}</span>
                  </h3>
                  {list.length ? (
                    <ul className="mt-3 space-y-2">
                      {list.map((d) => {
                        const o = options.find((x) => x.slug === d.option)!;
                        const ok = d.state === "chot";
                        const price = d.cabin ? o.cabins.find((c) => c.name === d.cabin)?.price : ok ? minPrice(o) : null;
                        const body = (
                          <>
                            <span className={cn("flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl leading-none", ok ? "bg-teal text-white" : "bg-sand-light text-sand-dark")}>
                              <b className="text-[17px]">{d.date.slice(8, 10)}</b>
                              <span className="mt-0.5 text-[11px] font-semibold">{wd(d.date)}</span>
                            </span>
                            <span className="min-w-0 flex-1 text-[14px] leading-snug">
                              <b className="block text-ink">{o.leg}</b>
                              <span className="text-[13px] text-ink-muted">{o.city && `Từ ${cityOf(o)} · `}Về {dm(d.back)} · {price ? `từ ${vndK(price)}` : "giá báo khi xác nhận"}</span>
                            </span>
                            <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" />
                          </>
                        );
                        const cls = cn("flex items-center gap-3 rounded-2xl p-2 pr-3 transition-colors", ok ? "bg-teal-light hover:bg-[#ffdfe1]" : "border border-dashed border-sand hover:bg-sand-light/60");
                        return (
                          <li key={d.date + d.option}>
                            <Link href={`${BASE}/${d.option}${ok || o.policy ? "" : `?di=${d.date}`}`} className={cls}>{body}</Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="mt-3 rounded-2xl bg-paper p-4 text-[14px] leading-relaxed text-ink">
                      Tháng này hãng tàu chưa có chuyến ghé Melaka. <a href={ZALO} target="_blank" rel="noopener noreferrer" className="font-bold text-teal-dark underline">Nhắn Zalo</a> để nhận lịch ngay khi mở bán.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#fff4ef] px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Trên du thuyền" title="Vì sao nên đi bằng tàu" center />
          <div className="mt-8 grid gap-6 sm:mt-12 sm:grid-cols-3">
            {ONBOARD.map((x, i) => (
              <div key={x.t} className="qs-rv" style={{ ["--d" as string]: `${i * 90}ms` }}>
                <div className="aspect-[4/3] overflow-hidden rounded-3xl"><Photo i={x.i} sizes="(max-width: 640px) 100vw, 33vw" /></div>
                <h3 className="lx-serif mt-4 text-[21px] font-bold text-ink">{x.t}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
