import { ChevronLeft } from "lucide-react";
import { DayList, type SlimDay } from "@/components/luxury/day-list";
import { Shell, ZALO } from "@/components/luxury/parts";
import { SlimMonths } from "@/components/luxury/slim-months";
import type { Departure } from "@/lib/europa-tour-core";
import { vndK } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";

export interface SlimTripData {
  back: string; self: string;
  ship: string; title: string; duration: string; img: { src: string; alt: string; pos?: string };
  route: string[]; facts: string[];
  low: number | null; fly: { ok: boolean; text: string };
  deps: Departure[]; std: number | null; priceByMonth?: boolean;
  days: SlimDay[];
  cabinTitle: string; cabins: { name: string; note: string; price?: number | null; single?: number }[]; priceNotes: string[];
  more: { t: string; list: string[]; open?: boolean }[];
  gallery?: { src: string; alt: string }[];
  send?: React.ReactNode;
}

const H = "lx-serif text-[18px] font-bold text-sea sm:text-[24px]";
/** Trang lịch trình gọn: màn hình đầu đủ tên tàu, giá, tháng đi; mỗi ngày một dòng */
export function SlimTrip({ d }: { d: SlimTripData }) {
  return (
    <Shell nguonAnh={false} gon>
      <nav className="sticky top-0 z-30 bg-sea text-white">
        <div className="mx-auto flex h-11 max-w-5xl items-center justify-between gap-3 px-3 sm:h-14 sm:px-6">
          <a href={d.back} className="flex h-full items-center gap-0.5 text-[13.5px] font-semibold"><ChevronLeft className="h-5 w-5" />Chọn tàu khác</a>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-6 w-auto sm:h-8" />
        </div>
      </nav>
      <main className="mx-auto max-w-5xl px-3.5 pb-8 text-ink sm:px-6 sm:pb-14">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.img.src} alt={d.img.alt} fetchPriority="high" style={{ objectPosition: d.img.pos }} className="-mx-3.5 h-[104px] w-[calc(100%+1.75rem)] max-w-none object-cover min-[385px]:h-[128px] sm:mx-0 sm:mt-6 sm:h-[300px] sm:w-full sm:rounded-2xl" />
        <header className="pt-2.5 sm:pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="lx-serif text-[19px] font-bold leading-tight text-sea sm:text-[32px]">{d.ship}</h1>
              <p className="text-[13px] leading-snug sm:text-[16px]">{d.title}</p>
              <p className="text-[13px] font-semibold leading-snug sm:text-[16px]">{d.duration}</p>
            </div>
            <a href="#gia" className="shrink-0 text-right">
              <span className="block text-[12px] leading-tight text-ink-muted sm:text-[14px]">Từ, mỗi người</span>
              <b className="block whitespace-nowrap text-[17px] leading-snug text-teal-dark sm:text-[26px]">{d.low ? vndK(d.low) : "Liên hệ"}</b>
              <span className={cn("block text-[12px] leading-tight sm:text-[14px]", d.fly.ok ? "text-[#1c7a4b]" : "text-ink-muted")}>{d.fly.ok ? "Đã gồm vé máy bay" : "Chưa gồm vé máy bay"}</span>
            </a>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-snug text-ink-muted sm:text-[15px]">{d.route.join(" – ")}</p>
          <div className="mt-2.5 md:max-w-lg"><SlimMonths deps={d.deps} std={d.std} tripDays={d.days.length} href={d.self} priceByMonth={d.priceByMonth} /></div>
        </header>
        <div className="mt-4 grid gap-7 sm:mt-10 md:grid-cols-[minmax(0,1fr)_340px] md:gap-12">
          <section id="lich-trinh"><DayList days={d.days} /></section>
          <div className="space-y-6">
            <section id="gia" className="scroll-mt-14">
              <h2 className={H}>{d.cabinTitle}</h2>
              <ul className="mt-1.5 divide-y divide-border border-y border-border">
                {d.cabins.map((c) => (
                  <li key={c.name} className="flex items-baseline justify-between gap-3 py-2">
                    <span><b className="block text-[14px] leading-snug">{c.name}</b><span className="block text-[12.5px] leading-snug text-ink-muted">{c.note}{c.single ? `. Ở một mình thêm ${vndK(c.single)}` : ""}</span></span>
                    <b className="shrink-0 text-[15px] text-teal-dark">{c.price ? vndK(c.price) : "Liên hệ"}</b>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">Giá mỗi người, ở 2 khách một phòng. {d.priceNotes.join(" ")} Giá có thể tăng hoặc giảm theo số phòng còn trống, bạn <a href={ZALO} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-dark underline">hỏi VivaTrip</a> trước khi chốt nhé.</p>
            </section>
            <section aria-label="Thông tin cần biết" className="divide-y divide-border border-y border-border">
              {[{ t: "Thông tin chuyến đi", list: d.facts }, ...d.more].map((m) => (
                <details key={m.t} className="group">
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between text-[14px] font-bold">{m.t}<span className="text-[20px] font-normal leading-none text-teal-dark transition-transform group-open:rotate-45">+</span></summary>
                  <ul className="list-disc space-y-1 pb-3 pl-4 text-[13.5px] leading-normal marker:text-ink-muted">{m.list.map((x) => <li key={x}>{x}</li>)}</ul>
                </details>
              ))}
            </section>
          </div>
        </div>
        {d.gallery && (
          <section className="mt-7">
            <h2 className={H}>Trên tàu {d.ship}</h2>
            <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-5 sm:gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {d.gallery.map((x) => <figure key={x.src}><img src={x.src} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" /><figcaption className="mt-1 text-[12px] leading-snug text-ink-muted">{x.alt}</figcaption></figure>)}
            </div>
          </section>
        )}
        {d.send && <section className="mt-7"><h2 className={H}>Gửi cho người thân</h2><div className="mt-2 [&_a]:!h-10 [&_a]:!text-[13.5px] [&_button]:!h-10 [&_button]:!text-[13.5px]">{d.send}</div></section>}
      </main>
    </Shell>
  );
}
