"use client";

import { useId, useState } from "react";
import { ChevronRight } from "lucide-react";
import { STATUS, describeDate, groupByMonth, type Departure } from "@/lib/europa-tour-core";
import { vndK } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";

/** Lịch khởi hành gọn: hàng nút tháng, bấm vào thì các ngày hiện bên dưới, mỗi ngày một dòng */
export function SlimMonths({ deps, std, tripDays, href, priceByMonth }: { deps: Departure[]; std: number | null; tripDays: number; href: string; priceByMonth?: boolean }) {
  const id = useId();
  const months = groupByMonth(deps);
  const [open, setOpen] = useState<string | null>(null);
  const cur = months.find((m) => m.key === open);
  return (
    <>
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {months.map((m) => {
          const on = m.key === open;
          const [name, year] = m.label.split("/");
          return (
            <button key={m.key} type="button" aria-expanded={on} aria-controls={id} aria-label={`${m.label}, ${m.list.length} ngày đi`} onClick={() => setOpen(on ? null : m.key)}
              className={cn("h-11 whitespace-nowrap rounded-lg text-[13.5px] font-semibold ring-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal", on ? "bg-sea text-white ring-sea" : "bg-white text-ink ring-border hover:bg-sea-light")}>
              {name}{months[0].key.slice(0, 4) !== year && `/${year.slice(2)}`}
            </button>
          );
        })}
      </div>
      <div id={id} aria-live="polite">
        {cur && (
          <ul className="mt-2.5 divide-y divide-border rounded-xl bg-sea-light px-3">
            {cur.list.map((d) => {
              const t = describeDate(d.date, tripDays);
              const price = d.price ?? std;
              const row = (
                <>
                  <span className="min-w-0 flex-1"><b className="block text-[14.5px]">{t.go}</b><span className="block whitespace-nowrap text-[12.5px] text-ink-muted">{t.dow}, về {t.back.slice(0, 5)}</span></span>
                  <span className="text-right"><b className={cn("block text-[14.5px]", d.status !== "het" && "text-teal-dark")}>{price ? vndK(price) : "Liên hệ"}</b><span className="block text-[12.5px] text-ink-muted">{STATUS[d.status]}</span></span>
                </>
              );
              return (
                <li key={d.date}>
                  {d.status === "het" ? <div className="flex items-center gap-2 py-2.5 text-ink-muted">{row}<span className="w-4" /></div>
                    : <a href={priceByMonth ? `${href}?thang=${Number(d.date.slice(5, 7))}#gia` : `${href}#gia`} className="flex items-center gap-2 py-2.5 text-ink">{row}<ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" /></a>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
