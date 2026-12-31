"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS, describeDate, groupByMonth, type Departure } from "@/lib/europa-tour-core";

const vnd = (n: number | null) => (n ? `${new Intl.NumberFormat("vi-VN").format(n)}đ` : "Liên hệ");

/** Ngày khởi hành gom theo tháng: bấm vào tháng mới hiện các ngày */
export function DepartureMonths({ deps, std, zalo, tripDays, cabin = "Phòng tiêu chuẩn", priceHref, compact }: {
  deps: Departure[]; std: number | null; zalo: string;
  /** Số ngày của tour, để tính ngày về */
  tripDays?: number;
  cabin?: string;
  /** Có thì nút mở bảng giá của tháng đó thay cho Zalo */
  priceHref?: string;
  /** Nằm trong thẻ hẹp */
  compact?: boolean;
}) {
  const id = useId();
  const months = groupByMonth(deps);
  const [open, setOpen] = useState<string | null>(months.length === 1 ? months[0].key : null);
  const cur = months.find((m) => m.key === open);
  return (
    <>
      <p className="mt-2 text-[15px] text-ink-muted">Bấm vào tháng để xem ngày đi.</p>
      <div className={cn("mt-4 grid grid-cols-2 gap-2.5", compact ? "xl:grid-cols-3" : "sm:grid-cols-3 lg:grid-cols-6")}>
        {months.map((m) => {
          const on = m.key === open;
          return (
            <button key={m.key} type="button" aria-expanded={on} aria-controls={id} onClick={() => setOpen(on ? null : m.key)}
              className={cn("flex min-h-[60px] items-center justify-between gap-1.5 rounded-2xl px-3 py-2 text-left sm:px-4 ring-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal", on ? "bg-teal-dark text-white ring-teal-dark" : "bg-white text-ink ring-teal/30 hover:bg-teal-light")}>
              <span><b className="block whitespace-nowrap text-[15px] leading-snug sm:text-[16px]">{m.label}</b><span className={cn("text-[13px]", on ? "text-white" : "text-ink-muted")}>{m.list.length} ngày đi</span></span>
              <ChevronDown className={cn("h-5 w-5 shrink-0 motion-safe:transition-transform", on && "rotate-180")} />
            </button>
          );
        })}
      </div>
      <div id={id} aria-live="polite">
        {cur && (
          <ul className={cn("mt-4 grid gap-3", !compact && "sm:grid-cols-2 lg:grid-cols-3")}>
            {cur.list.map((d) => {
              const t = describeDate(d.date, tripDays);
              const het = d.status === "het";
              return (
                <li key={d.date} className={cn("flex flex-col rounded-2xl p-4 ring-1", het ? "bg-[#f6f4f2] text-ink-muted ring-border" : "bg-white text-ink ring-teal/30")}>
                  <p className="flex items-center justify-between gap-2 text-[14px]"><span>{t.dow}</span><b className={cn("rounded-full px-2.5 py-0.5 text-[12.5px]", het ? "bg-border/60" : d.status === "it" ? "bg-sand-light text-sand-dark" : "bg-sea-light text-sea-mid")}>{STATUS[d.status]}</b></p>
                  <p className="lx-serif mt-1 text-[26px] font-bold leading-tight">{t.go}</p>
                  <p className="text-[14px] text-ink-muted">Về {t.back}</p>
                  <div className="mt-3 flex items-end justify-between gap-3 border-t border-border pt-3">
                    <p className="text-[13px] text-ink-muted">{cabin}<b className={cn("block text-[17px]", het ? "text-ink-muted" : "text-teal-dark")}>{vnd(d.price ?? std)}</b></p>
                    {!het && priceHref && <a href={`${priceHref}?thang=${Number(d.date.slice(5, 7))}#gia`} className="flex h-11 shrink-0 items-center rounded-full bg-teal-light px-4 text-[14px] font-bold text-teal-dark">Xem giá ngày này</a>}
                    {!het && !priceHref && <a href={zalo} target="_blank" rel="noopener noreferrer" className="flex h-11 shrink-0 items-center rounded-full bg-teal-light px-4 text-[14px] font-bold text-teal-dark">Hỏi chỗ ngày này</a>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
