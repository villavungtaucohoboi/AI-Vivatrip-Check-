import Link from "next/link";
import { CalendarDays, Check, ChevronLeft, MapPin, Moon, Ship, X } from "lucide-react";
import { Photo } from "@/components/luxury/parts";
import { DEPARTURES, cityOf, flightOf, vndK, type CruiseOption, type MonthTour } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";

// Kiểu "chọn tháng → tour → lịch trình". ĐANG LÀ BẢN DEMO ở /lt/tau-demo; duyệt xong thì chuyển sang /lt/tau-cao-cap.
export const BASE = "/lt/tau-demo";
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

/** Thẻ tour: số ngày đêm, ngày đi, điểm tham quan, giá / người và đã gồm vé máy bay hay chưa */
export function TourCard({ t, month }: { t: MonthTour; month?: string }) {
  const { o, deps, price, ref } = t;
  // Tour chỉ bán vé tàu (policy riêng): ngày theo hãng tàu là ngày thật
  const firm = deps.filter((d) => o.policy || d.state === "chot");
  const maybe = deps.filter((d) => !firm.includes(d));
  const fly = flightOf(o);
  const sample = DEPARTURES.find((d) => d.option === o.slug && d.state === "chot");
  return (
    <Link href={`${BASE}/${o.slug}${month ? `?thang=${Number(month.slice(5))}` : ""}`} className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_18px_50px_-24px_rgba(60,20,15,0.45)] ring-1 ring-border transition-transform duration-300 hover:-translate-y-1">
      <div className="relative aspect-[16/9] overflow-hidden bg-paper-dim">
        <Photo i={o.cover} sizes="(max-width: 640px) 100vw, 33vw" className="transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[15px] font-bold text-ink shadow"><Moon className="h-4 w-4 text-teal" /> {o.duration}</span>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="lx-serif text-[21px] font-bold leading-snug text-ink">{o.name}</h3>
        <ul className="mt-2.5 space-y-1.5 text-[14.5px] leading-snug text-ink">
          <li className="flex gap-2"><Ship className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> Du thuyền {o.ship}</li>
          <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> Khởi hành từ {cityOf(o)}</li>
          <li className="flex gap-2">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
            <span>{deps.length ? <>Ngày đi <b>{(firm.length ? firm : deps).map((d) => ddmm(d.date)).join(", ")}</b>{ref && " (dự kiến)"}{firm.length > 0 && maybe.length > 0 && <span className="block text-[13.5px] text-ink-muted">Dự kiến thêm {maybe.map((d) => ddmm(d.date)).join(", ")}</span>}</> : "Ngày đi: VivaTrip báo theo lịch tàu"}</span>
          </li>
        </ul>
        <p className="mt-3.5 text-[13.5px] font-bold text-ink">{o.city ? "Tàu ghé, khách tự do tham quan" : "Điểm tham quan"}</p>
        <ul className="mt-1.5 flex flex-wrap gap-1.5">
          {o.sights.map((x) => <li key={x} className="rounded-full bg-sand-light px-2.5 py-1 text-[13px] font-medium text-ink">{x}</li>)}
        </ul>
        <div className="mt-auto pt-4">
          <div className="border-t border-border pt-3.5">
            <p className="flex flex-wrap items-baseline gap-x-1.5 leading-tight">
              {price && <span className="text-[13.5px] text-ink-muted">{ref ? "Giá tham khảo từ" : "Giá từ"}</span>}
              <b className="lx-serif text-[27px] text-teal-dark">{price ? vndK(price) : "Liên hệ báo giá"}</b>
              {price && <span className="text-[14.5px] font-semibold text-ink">/ người</span>}
            </p>
            <p className={cn("mt-1.5 flex items-center gap-1.5 text-[14.5px] font-bold", fly.ok ? "text-[#1a7a45]" : "text-[#a34a00]")}>
              {fly.ok ? <Check className="h-4 w-4 shrink-0" strokeWidth={3} /> : <X className="h-4 w-4 shrink-0" strokeWidth={3} />} {fly.text}
            </p>
            {ref && price && sample && <p className="mt-1 text-[13px] leading-snug text-ink-muted">Theo giá chuyến {ddmm(sample.date)}, VivaTrip xác nhận lại theo ngày bạn chọn.</p>}
            <span className="mt-3.5 flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-teal to-coral text-[15px] font-bold text-white">Xem lịch trình</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
