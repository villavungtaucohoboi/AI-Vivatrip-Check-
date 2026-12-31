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
export async function CruiseChooser() {
  const [eu, al] = await Promise.all([getEuropa(), getAlaska()]);
  const euDeps = upcoming(eu.departures, todayVN());
  const { o } = al;
  const trips: Trip[] = [
    {
      id: "chau-au", href: EUROPA_PATH, imgs: [{ src: "/tau/msc-world-europa/bia.jpg", alt: "Du thuyền MSC World Europa", pos: "50% 40%" }],
      area: "Châu Âu", ship: "MSC World Europa", places: "Tây Ban Nha, Pháp, Ý, Malta", duration: "10 ngày 9 đêm",
      low: lowest(eu, euDeps), fly: false, deps: euDeps, std: eu.std, tripDays: 10,
    },
    {
      id: "my-canada", href: ALASKA_PATH, imgs: [{ ...IMG.rpDeck, pos: "50% 60%" }, { ...IMG.glacier, pos: "50% 60%" }],
      area: "Mỹ – Canada", ship: o.ship, places: "Sông băng Alaska, Seattle", duration: o.duration,
      low: al.low, fly: flightOf(o).ok, deps: al.deps, std: null, tripDays: o.days.length, priceByMonth: true,
    },
  ];
  return (
    <Shell nguonAnh={false}>
      <header className="bg-sea px-3.5 py-3 text-white sm:px-6 sm:py-7">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-6 w-auto sm:h-10" />
          <h1 className="lx-serif text-right text-[16px] font-bold leading-tight sm:text-[28px]">Du thuyền cao cấp 2027</h1>
        </div>
      </header>
      <main className="bg-[#f3f7f9] px-3.5 pb-10 pt-3.5 text-ink sm:px-6 sm:pb-16 sm:pt-8">
        <div className="mx-auto grid max-w-5xl gap-3.5 sm:gap-6 md:grid-cols-2">
          {trips.map((t) => (
            <a key={t.id} href={t.href} className="group block overflow-hidden rounded-2xl bg-white shadow-[0_4px_16px_-8px_rgba(11,42,69,.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal">
              <span className="flex h-[116px] gap-0.5 min-[385px]:h-[152px] sm:h-[270px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {t.imgs.map((x) => <img key={x.src} src={x.src} alt={x.alt} style={{ objectPosition: x.pos }} className="h-full min-w-0 flex-1 object-cover" />)}
              </span>
              <span className="block px-3.5 pb-3 pt-2.5 sm:p-5">
                <span className="flex items-baseline justify-between gap-2"><b className="lx-serif text-[18px] leading-tight text-sea sm:text-[24px]">{t.ship}</b><span className="shrink-0 text-[13px] font-semibold sm:text-[15px]">{t.duration}</span></span>
                <span className="mt-0.5 block text-[13.5px] leading-snug text-ink-muted sm:mt-1 sm:text-[15px]"><b className="font-semibold text-ink">{t.area}:</b> {t.places}</span>
                <span className="mt-1.5 flex items-end justify-between gap-2 sm:mt-3">
                  <span className="text-[13px] leading-snug sm:text-[14.5px]">Từ <b className="text-[17px] text-teal-dark sm:text-[22px]">{t.low ? vndK(t.low) : "Liên hệ"}</b><span className={cn("block", t.fly ? "text-[#1c7a4b]" : "text-ink-muted")}>{t.fly ? "Đã gồm vé máy bay" : "Chưa gồm vé máy bay"}</span></span>
                  <span className="flex h-9 shrink-0 items-center gap-0.5 rounded-full bg-teal-dark pl-3.5 pr-2 text-[13.5px] font-bold text-white">Lịch trình<ChevronRight className="h-4 w-4" /></span>
                </span>
              </span>
            </a>
          ))}
        </div>
        <h2 className="lx-serif mx-auto mt-8 max-w-5xl text-[21px] font-bold text-sea sm:mt-12 sm:text-[28px]">Ngày khởi hành</h2>
        <p className="mx-auto mt-0.5 max-w-5xl text-[13.5px] text-ink-muted sm:text-[15px]">Bấm vào tháng để xem ngày đi và giá.</p>
        <div className="mx-auto mt-3 grid max-w-5xl items-start gap-3.5 sm:gap-6 md:grid-cols-2">
          {trips.map((t) => (
            <section key={t.id} id={t.id} className="rounded-2xl bg-white p-3.5 shadow-[0_4px_16px_-8px_rgba(11,42,69,.4)] sm:p-5">
              <h3 className="mb-2.5 text-[15px] font-bold leading-snug sm:text-[17px]">{t.ship} <span className="font-medium text-ink-muted">{t.area}</span></h3>
              {t.deps.length ? <SlimMonths deps={t.deps} std={t.std} tripDays={t.tripDays} href={t.href} priceByMonth={t.priceByMonth} /> : <p className="text-[14px]">Ngày đi đang cập nhật, bạn nhắn Zalo để VivaTrip báo lịch.</p>}
            </section>
          ))}
        </div>
        <p className="mx-auto mt-5 max-w-5xl text-[13.5px] leading-relaxed text-ink-muted">Giá mỗi người, ở 2 khách một phòng. Giá có thể tăng hoặc giảm theo số phòng còn trống, bạn <a href={ZALO} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-dark underline">hỏi VivaTrip</a> trước khi chốt nhé.</p>
      </main>
    </Shell>
  );
}
