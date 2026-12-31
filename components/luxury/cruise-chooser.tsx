import { ChevronRight } from "lucide-react";
import { Shell, ZALO } from "@/components/luxury/parts";
import { SlimMonths } from "@/components/luxury/slim-months";
import { getAlaska } from "@/lib/alaska-tour";
import { getEuropa } from "@/lib/europa-tour";
import { ALASKA_PATH, EUROPA_PATH, lowest, todayVN, upcoming, type Departure } from "@/lib/europa-tour-core";
import { IMG, flightOf, vndK } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";

interface Trip {
  id: string; href: string; imgs: { src: string; alt: string; pos: string }[]; area: string; ship: string; places: string; duration: string;
  low: number | null; fly: boolean; deps: Departure[]; std: number | null; tripDays: number; priceByMonth?: boolean;
}

/** Trang chọn 1 trong 2 tàu. Điện thoại mở ra thấy ngay đủ 2 tàu trong 1 màn hình. */
export async function CruiseChooser({ eu: euHref = EUROPA_PATH, al: alHref = ALASKA_PATH }: { eu?: string; al?: string }) {
  const [eu, al] = await Promise.all([getEuropa(), getAlaska()]);
  const euDeps = upcoming(eu.departures, todayVN());
  const { o } = al;
  const trips: Trip[] = [
    {
      id: "chau-au", href: euHref, imgs: [{ src: "/tau/msc-world-europa/bia.jpg", alt: "Du thuyền MSC World Europa", pos: "50% 40%" }],
      area: "Châu Âu", ship: "MSC World Europa", places: "Tây Ban Nha, Pháp, Ý, Malta", duration: "10 ngày 9 đêm",
      low: lowest(eu, euDeps), fly: false, deps: euDeps, std: eu.std, tripDays: 10,
    },
    {
      id: "my-canada", href: alHref, imgs: [{ ...IMG.rpDeck, pos: "50% 60%" }, { ...IMG.glacier, pos: "50% 60%" }],
      area: "Mỹ – Canada", ship: o.ship, places: "Sông băng Alaska, Seattle", duration: o.duration,
      low: al.low, fly: flightOf(o).ok, deps: al.deps, std: null, tripDays: o.days.length, priceByMonth: true,
    },
  ];
  return (
    <Shell nguonAnh={false} gon>
      <header className="bg-sea px-3.5 text-white sm:px-6">
        <div className="mx-auto flex h-11 max-w-5xl items-center justify-between gap-3 sm:h-20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-6 w-auto sm:h-10" />
          <h1 className="lx-serif text-right text-[15px] font-bold leading-tight sm:text-[26px]">Du thuyền cao cấp Châu Âu</h1>
        </div>
      </header>
      <main className="bg-[#f3f7f9] px-3 pb-8 pt-2.5 text-ink sm:px-6 sm:pb-16 sm:pt-8">
        <div className="mx-auto grid max-w-5xl items-start gap-2.5 sm:gap-6 md:grid-cols-2">
          {trips.map((t) => (
            <article key={t.id} id={t.id} className="overflow-hidden rounded-xl bg-white shadow-[0_3px_14px_-8px_rgba(11,42,69,.4)] sm:rounded-2xl">
              <a href={t.href} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal">
                <span className="flex h-[104px] gap-0.5 min-[385px]:h-[140px] sm:h-[270px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {t.imgs.map((x) => <img key={x.src} src={x.src} alt={x.alt} style={{ objectPosition: x.pos }} className="h-full min-w-0 flex-1 object-cover" />)}
                </span>
                <span className="block px-3 pt-2 sm:px-5 sm:pt-4">
                  <span className="flex items-baseline justify-between gap-2"><b className="lx-serif text-[16.5px] leading-tight text-sea sm:text-[24px]">{t.ship}</b><span className="shrink-0 text-[12.5px] font-semibold sm:text-[15px]">{t.duration}</span></span>
                  <span className="block text-[12.5px] leading-snug text-ink-muted sm:mt-1 sm:text-[15px]"><b className="font-semibold text-ink">{t.area}:</b> {t.places}</span>
                  <span className="mt-1 flex items-center justify-between gap-2 sm:mt-3">
                    <span className="text-[12.5px] leading-tight sm:text-[14.5px]">Từ <b className="text-[15.5px] text-teal-dark sm:text-[22px]">{t.low ? vndK(t.low) : "Liên hệ"}</b><span className={cn("block", t.fly ? "text-[#1c7a4b]" : "text-ink-muted")}>{t.fly ? "Đã gồm vé máy bay" : "Chưa gồm vé máy bay"}</span></span>
                    <span className="flex h-8 shrink-0 items-center gap-0.5 rounded-full bg-teal-dark pl-3 pr-1.5 text-[13px] font-bold text-white sm:h-10 sm:pl-4 sm:text-[14.5px]">Lịch trình<ChevronRight className="h-4 w-4" /></span>
                  </span>
                </span>
              </a>
              <div className="px-3 pb-2.5 pt-2 sm:px-5 sm:pb-5 sm:pt-4"><SlimMonths deps={t.deps} std={t.std} tripDays={t.tripDays} href={t.href} priceByMonth={t.priceByMonth} /></div>
            </article>
          ))}
        </div>
        <p className="mx-auto mt-3.5 max-w-5xl text-[12.5px] leading-relaxed text-ink-muted sm:mt-6 sm:text-[14px]">Bấm vào số tháng để xem ngày đi. Giá mỗi người, ở 2 khách một phòng. Giá có thể tăng hoặc giảm theo số phòng còn trống, bạn <a href={ZALO} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-dark underline">hỏi VivaTrip</a> trước khi chốt nhé.</p>
      </main>
    </Shell>
  );
}
