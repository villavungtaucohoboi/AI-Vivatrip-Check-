"use client";

import { useId, useState } from "react";
import { ChevronRight } from "lucide-react";
import { STATUS, describeDate, groupByMonth, type Departure } from "@/lib/europa-tour-core";
import { vndK } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";

/** Các tháng khởi hành trên đúng một hàng; bấm vào tháng thì ngày đi hiện ngay bên dưới */
export function SlimMonths({ deps, std, tripDays, href, priceByMonth, dark, month }: { /** Tháng khách đang xem, VD "2027-03" */ month?: string; dark?: boolean; deps: Departure[]; std: number | null; tripDays: number; href: string; priceByMonth?: boolean }) {
  const id = useId();
  const months = groupByMonth(deps);
  const [open, setOpen] = useState<string | null>(null);
  const cur = months.find((m) => m.key === open);
  if (!months.length) return <p className={cn("text-[13px]", dark ? "text-white" : "text-ink-muted")}>Ngày đi đang cập nhật, bạn nhắn Zalo để VivaTrip báo lịch.</p>;
  return (
    <>
      <div className="flex items-center gap-1">
        <span className={cn("mr-1 shrink-0 text-[12.5px] font-medium sm:text-[13.5px]", dark ? "text-white" : "text-ink-muted")}>Đi tháng</span>
        {months.map((m) => {
          const on = m.key === open;
          const [y, mm] = m.key.split("-");
          return (
            <button key={m.key} type="button" aria-expanded={on} aria-controls={id} aria-label={`${m.label}, ${m.list.length} ngày đi`} onClick={() => setOpen(on ? null : m.key)}
              className={cn("h-8 min-w-0 max-w-14 flex-1 whitespace-nowrap rounded-md text-[13.5px] font-semibold sm:h-9", dark ? (on ? "bg-[#ffd9a8] text-sea" : cn("text-white ring-1 ring-inset hover:bg-white/25", m.key === month ? "bg-white/25 ring-2 ring-[#ffd9a8]" : "bg-white/15 ring-white/30")) : on ? "bg-sea text-white" : "bg-sea-light text-sea hover:bg-[#d5e7ef]", "focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal")}>
              {Number(mm)}{months[0].key.slice(0, 4) !== y && `/${y.slice(2)}`}
            </button>
          );
        })}
      </div>
      <div id={id} aria-live="polite">
        {cur && (
          <ul className={cn("mt-1.5 divide-y divide-border", dark && "mt-2 rounded-lg bg-white px-3")}>
            {cur.list.map((d) => {
              const t = describeDate(d.date, tripDays);
              const price = d.price ?? std;
              const row = (
                <>
                  <span className="min-w-0 flex-1 whitespace-nowrap"><b className="text-[13.5px]">{t.go}</b><span className="block text-[12px] text-ink-muted">{t.dow}, về {t.back.slice(0, 5)}</span></span>
                  <span className="text-right"><b className={cn("text-[13.5px]", d.status !== "het" && "text-teal-dark")}>{price ? vndK(price) : "Liên hệ"}</b><span className="block text-[12px] text-ink-muted">{d.maybe ? "Ngày dự kiến" : STATUS[d.status]}</span></span>
                </>
              );
              return (
                <li key={d.date}>
                  {d.status === "het" ? <div className="flex items-center gap-1.5 py-1.5 text-ink-muted">{row}<span className="w-4" /></div>
                    : <a href={priceByMonth ? `${href}?thang=${Number(d.date.slice(5, 7))}#gia` : `${href}#gia`} className="flex items-center gap-1.5 py-1.5 text-ink">{row}<ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" /></a>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
