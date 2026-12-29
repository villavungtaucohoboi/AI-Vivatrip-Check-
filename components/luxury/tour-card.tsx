import Link from "next/link";
import { Anchor, CalendarDays, Check, ChevronLeft, MapPin, Moon, Ship, X } from "lucide-react";
import { Photo } from "@/components/luxury/parts";
import type { MonthTour } from "@/lib/cruise-plan-core";
import { IMG, cityOf, flightOf, vndK, type CruiseImage, type CruiseOption } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";

// Khách chọn tháng → thẻ tour → lịch trình
export const BASE = "/lt/tau-cao-cap"; // khách mở baogia.vivatrip.vn/tau-cao-cap
const ddmm = (s: string) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;

/** Thanh dính trên cùng trang chi tiết: tour đang xem, số ngày đêm, nút quay lại chọn tháng */
export function TourBar({ o, month }: { o: CruiseOption; month?: string }) {
  return (
    <nav aria-label="Tour đang xem" className="sticky top-0 z-30 border-b border-border bg-white">
      <div className="mx-auto flex min-h-[60px] max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <p className="min-w-0 text-[15.5px] font-bold leading-snug text-ink">
          {o.leg}
          <span className="block text-[13.5px] font-medium text-ink-muted"><b className="text-teal-dark">{o.duration}</b> · {o.ship}</span>
        </p>
        <Link href={`${BASE}${month ? `#thang-${Number(month.slice(5))}` : "#chon-thang"}`} className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-teal-light pl-3 pr-4 text-[14px] font-bold text-teal-dark">
          <ChevronLeft className="h-4 w-4" /> {month ? `Tour tháng ${Number(month.slice(5))}` : "Chọn tháng"}
        </Link>
      </div>
    </nav>
  );
}

/** Ảnh con tàu, lồng vào ảnh bìa khi bìa là ảnh phong cảnh để khách thấy ngay đây là tour du thuyền */
const SHIPS: Record<string, CruiseImage> = { "Genting Dream": IMG.genting, "Star Voyager": IMG.voyager, "Star Navigator": IMG.snArt, "Navigator of the Seas": IMG.navHero, "Royal Princess": IMG.rpDeck };
const SCENIC = [IMG.gardens, IMG.penangArt, IMG.hkJunk, IMG.miyako, IMG.glacier].map((x) => x.src);

/** Ảnh tàu cần lồng thêm; undefined = ảnh bìa đã là con tàu */
export const shipInset = (o: CruiseOption) => (SCENIC.includes(o.cover.src) ? SHIPS[o.ship] : undefined);

/** Thẻ tour: con tàu, số ngày đêm, hải trình, ngày đi, điểm tham quan, giá / người và đã gồm vé máy bay hay chưa */
export function TourCard({ t }: { t: MonthTour }) {
  const { o, month, dates, price, ref } = t;
  const firm = dates.filter((d) => d.firm);
  const maybe = dates.filter((d) => !d.firm);
  const fly = flightOf(o);
  const ship = shipInset(o);
  return (
    <Link href={`${BASE}/${o.slug}?thang=${Number(month.slice(5))}`} className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_22px_50px_-22px_rgba(11,42,69,0.55)] transition-transform duration-300 hover:-translate-y-1">
      <div className="relative aspect-[4/3] overflow-hidden bg-sea">
        <Photo i={o.cover} sizes="(max-width: 640px) 100vw, 33vw" className="transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,42,69,.3)_0%,rgba(11,42,69,0)_28%,rgba(11,42,69,0)_42%,rgba(11,42,69,.92)_88%)]" />
        <span className="absolute left-3.5 top-3.5 flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[15px] font-bold text-ink shadow"><Moon className="h-4 w-4 text-teal" /> {o.duration}</span>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-4 pb-8 text-white sm:px-5">
          <p className="min-w-0">
            <span className="lx-script block text-[24px] leading-none text-[#ffd2b0]">Du thuyền 5 sao</span>
            <b className="lx-serif mt-1 block text-[27px] leading-[1.1] drop-shadow">{o.ship}</b>
          </p>
          {ship && <span className="block h-[76px] w-[108px] shrink-0 overflow-hidden rounded-2xl border-[3px] border-white shadow-lg"><Photo i={ship} sizes="110px" /></span>}
        </div>
        {/* Sóng biển nối ảnh với phần chữ */}
        <svg aria-hidden viewBox="0 0 400 24" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-5 w-full">
          <path d="M0 12 Q50 -4 100 10 T200 10 T300 10 T400 8 V24 H0Z" className="fill-sea-mid" opacity=".75" />
          <path d="M0 17 Q50 3 100 15 T200 15 T300 15 T400 14 V24 H0Z" className="fill-white" />
        </svg>
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
        <h3 className="lx-serif text-[21px] font-bold leading-snug text-sea">{o.name}</h3>
        <p className="mt-3 flex gap-2.5 rounded-2xl bg-sea-light px-3.5 py-3 text-[14px] font-semibold leading-relaxed text-sea">
          <Anchor className="mt-0.5 h-[18px] w-[18px] shrink-0 text-sea-mid" />
          <span><span className="sr-only">Hải trình: </span>{o.route.map((r, i) => <span key={i}>{i > 0 && " "}<span className="whitespace-nowrap">{i > 0 && <span aria-hidden className="mr-1 text-sea-mid">→ </span>}{r}</span></span>)}</span>
        </p>
        <ul className="mt-3 space-y-1.5 text-[14.5px] leading-snug text-ink">
          <li className="flex gap-2">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
            <span>{dates.length ? <>Ngày đi <b className="text-[16px]">{(firm.length ? firm : dates).map((d) => ddmm(d.date)).join(", ")}</b>{ref && " (dự kiến)"}{firm.length > 0 && maybe.length > 0 && <span className="block text-[13.5px] text-ink-muted">Dự kiến thêm {maybe.map((d) => ddmm(d.date)).join(", ")}</span>}</> : "Ngày đi: VivaTrip báo theo lịch tàu"}</span>
          </li>
          <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> Khởi hành từ {cityOf(o)}</li>
          <li className="flex gap-2"><Ship className="mt-0.5 h-4 w-4 shrink-0 text-teal" /><span>{o.city ? "Tàu ghé, khách tự do tham quan" : "Tham quan"}: {o.sights.join(", ")}</span></li>
        </ul>
        <div className="mt-auto pt-4">
          <div className="rounded-2xl bg-sea p-4 text-white">
            <p className="flex flex-wrap items-baseline gap-x-1.5 leading-tight">
              {price && <span className="text-[13.5px] text-white/85">{ref ? "Giá tham khảo từ" : "Giá từ"}</span>}
              <b className="lx-serif text-[27px]">{price ? vndK(price) : "Liên hệ báo giá"}</b>
              {price && <span className="text-[14.5px] font-semibold">/ người</span>}
            </p>
            <p className={cn("mt-1.5 flex items-center gap-1.5 text-[14.5px] font-bold", fly.ok ? "text-[#8fe3b4]" : "text-[#ffc38a]")}>
              {fly.ok ? <Check className="h-4 w-4 shrink-0" strokeWidth={3} /> : <X className="h-4 w-4 shrink-0" strokeWidth={3} />} {fly.text}
            </p>
            {ref && price && <p className="mt-1 text-[13px] leading-snug text-white/85">VivaTrip xác nhận lại giá theo ngày bạn chọn.</p>}
            <span className="mt-3.5 flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-teal to-coral text-[15px] font-bold text-white">Xem lịch trình</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
