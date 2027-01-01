import { ChevronLeft } from "lucide-react";
import { DayList, type SlimDay } from "@/components/luxury/day-list";
import { Shell, ZALO } from "@/components/luxury/parts";
import { SlimMonths } from "@/components/luxury/slim-months";
import type { Departure } from "@/lib/europa-tour-core";
import { vndK } from "@/lib/luxury-cruises";

export interface SlimTripData {
  back: string; backLabel?: string; self: string;
  /** Trang có ảnh cần ghi nguồn ở chân trang */
  credits?: boolean;
  /** Tên tàu nằm dưới ảnh, trên nền xanh đậm: dùng khi ảnh là tàu trắng, chữ đè lên khó đọc */
  under?: boolean;
  /** Màu nước biển riêng của từng hành trình */
  sea: string;
  ship: string; title: string; duration: string; img: { src: string; alt: string; pos?: string };
  /** Ngày đi của tháng đang xem */
  when?: string; month?: string;
  /** Lưu ý hiện ngay trên lịch trình */
  notice?: string;
  route: string[]; facts: string[];
  low: number | null; fly: { ok: boolean; text: string };
  deps: Departure[]; std: number | null; priceByMonth?: boolean;
  days: SlimDay[];
  cabinTitle: string; cabins: { name: string; note: string; price?: number | null; single?: number }[]; priceNotes: string[];
  more: { t: string; list: string[]; open?: boolean }[];
  gallery?: { src: string; alt: string }[];
  send?: React.ReactNode;
  others?: { title: string; list: React.ReactNode[] };
}

const Name = ({ d }: { d: SlimTripData }) => (
  <>
    <h1 className="lx-serif text-[23px] font-bold leading-tight sm:text-[44px]">{d.ship}</h1>
    <p className="text-[13.5px] font-medium leading-snug sm:text-[18px]">{d.title}</p>
  </>
);
const H = "lx-serif text-[18px] font-bold text-sea sm:text-[24px]";
/** Trang lịch trình gọn: màn hình đầu đủ tên tàu, giá, tháng đi; mỗi ngày một dòng */
export function SlimTrip({ d }: { d: SlimTripData }) {
  return (
    <Shell nguonAnh={Boolean(d.credits)} gon>
      <nav className="sticky top-0 z-30 bg-sea text-white">
        <div className="mx-auto flex h-11 max-w-5xl items-center justify-between gap-3 px-3 sm:h-14 sm:px-6">
          <a href={d.back} className="flex h-full items-center gap-0.5 text-[13.5px] font-semibold"><ChevronLeft className="h-5 w-5" />{d.backLabel ?? "Chọn tàu khác"}</a>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-6 w-auto sm:h-8" />
        </div>
      </nav>
      <header className="text-white" style={{ background: d.sea }}>
        <div className="relative mx-auto max-w-5xl sm:px-6 sm:pt-6">
          <div className="relative overflow-hidden sm:rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.img.src} alt={d.img.alt} fetchPriority="high" style={{ objectPosition: d.img.pos }} className="h-[138px] w-full object-cover min-[385px]:h-[168px] sm:h-[320px]" />
            {!d.under && (
              <div className="absolute inset-0 flex flex-col justify-end bg-[linear-gradient(180deg,rgba(11,42,69,0)_42%,rgba(11,42,69,.92)_100%)] px-3.5 pb-2.5 sm:px-7 sm:pb-6"><Name d={d} /></div>
            )}
          </div>
        </div>
        <div className="mx-auto max-w-5xl px-3.5 pb-3 pt-2 sm:px-6 sm:pb-7 sm:pt-5">
          {d.under && <div className="mb-1.5 sm:mb-3"><Name d={d} /></div>}
          <div className="flex items-end justify-between gap-3">
            <a href="#gia" className="leading-tight">
              {d.low && <span className="text-[12.5px] sm:text-[15px]">Từ </span>}<b className="whitespace-nowrap text-[20px] text-[#ffd9a8] sm:text-[32px]">{d.low ? vndK(d.low) : "Liên hệ"}</b>
              <span className="block text-[12.5px] sm:text-[15px]">Mỗi người, {d.fly.text[0].toLowerCase() + d.fly.text.slice(1).replace(" khứ hồi", "")}</span>
            </a>
            <b className="shrink-0 rounded-full bg-white px-3 py-1 text-[12.5px] text-sea sm:px-4 sm:py-1.5 sm:text-[15px]">{d.duration}</b>
          </div>
          <p className="mt-1.5 border-t border-white/20 pt-1.5 text-[12.5px] leading-snug text-white/90 sm:mt-4 sm:pt-4 sm:text-[15px]">{d.route.join(" – ")}</p>
          {d.when && <p className="mt-1 text-[13.5px] font-bold leading-snug sm:mt-2 sm:text-[17px]">{d.when}</p>}
          <div className="mt-2 md:max-w-lg"><SlimMonths dark month={d.month} deps={d.deps} std={d.std} tripDays={d.days.length} href={d.self} priceByMonth={d.priceByMonth} /></div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-3.5 pb-8 text-ink sm:px-6 sm:pb-14">
        <div className="mt-2.5 grid gap-7 sm:mt-10 md:grid-cols-[minmax(0,1fr)_340px] md:gap-12">
          <section id="lich-trinh">{d.notice && <p className="mb-2 rounded-lg bg-[#fdf3e6] px-3 py-2 text-[12.5px] leading-snug sm:text-[14px]">{d.notice}</p>}<DayList days={d.days} /></section>
          <div className="space-y-6">
            <section id="gia" className="scroll-mt-14 rounded-2xl bg-[#fff4ef] p-3.5 sm:p-5">
              <h2 className={H}>{d.cabinTitle}</h2>
              <ul className="mt-1 divide-y divide-[#f3d5ca]">
                {d.cabins.map((c) => (
                  <li key={c.name} className="flex items-baseline justify-between gap-3 py-2">
                    <span><b className="block text-[14px] leading-snug">{c.name}</b><span className="block text-[12.5px] leading-snug text-ink-muted">{c.note}{c.single ? `. Ở một mình thêm ${vndK(c.single)}` : ""}</span></span>
                    <b className="shrink-0 text-[16px] text-teal-dark">{c.price ? vndK(c.price) : "Liên hệ"}</b>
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
        {d.others && <section className="mt-9 sm:mt-14"><h2 className={H}>{d.others.title}</h2><div className="mt-2.5 grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">{d.others.list}</div></section>}
      </main>
    </Shell>
  );
}
