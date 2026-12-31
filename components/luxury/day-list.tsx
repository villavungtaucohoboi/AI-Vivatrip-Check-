"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SlimDay {
  title: string;
  /** Dòng nhỏ dưới tên ngày: giờ tàu ghé cảng hoặc bữa ăn */
  sub: string;
  date?: string | null;
  meals: string;
  items: { h?: string; text: string; tag?: string; free?: boolean }[];
  note?: string;
  imgs: { src: string; alt: string }[];
}

/** Lịch trình gọn: mỗi ngày một dòng, bấm vào mới hiện chi tiết */
export function DayList({ days }: { days: SlimDay[] }) {
  const [open, setOpen] = useState<number[]>([]);
  const all = open.length === days.length;
  return (
    <>
      <div className="flex items-baseline justify-between">
        <h2 className="lx-serif text-[18px] font-bold text-sea sm:text-[24px]">Lịch trình {days.length} ngày</h2>
        <button type="button" onClick={() => setOpen(all ? [] : days.map((_, i) => i))} className="py-1.5 text-[13px] font-semibold text-teal-dark underline underline-offset-4">{all ? "Thu gọn" : "Mở tất cả"}</button>
      </div>
      <ol className="mt-1 divide-y divide-border border-y border-border">
        {days.map((d, i) => {
          const on = open.includes(i);
          return (
            <li key={i}>
              <button type="button" aria-expanded={on} aria-controls={`ngay-${i + 1}`} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])} className="flex min-h-[46px] w-full items-center gap-2.5 py-1.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal sm:min-h-[56px]">
                <b className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px]", on ? "bg-sea text-white" : "bg-sea-light text-sea")}>{i + 1}</b>
                <span className="min-w-0 flex-1">
                  <b className="block text-[14px] leading-tight text-ink sm:text-[16px]">{d.title}</b>
                  <span className="block text-[12px] leading-snug text-ink-muted sm:text-[13.5px]">{d.date && `${d.date}, `}{d.sub}</span>
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {d.imgs[0] && !on && <img src={d.imgs[0].src} alt="" loading="lazy" className="h-9 w-[52px] shrink-0 rounded-md object-cover sm:h-11 sm:w-16" />}
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-muted transition-transform", on && "rotate-180")} />
              </button>
              <div id={`ngay-${i + 1}`} hidden={!on} className="pb-3.5 pl-[38px]">
                {d.imgs.length > 0 && (
                  <div className={cn("mb-2 grid gap-1.5", d.imgs.length === 1 ? "grid-cols-1" : d.imgs.length % 2 ? "grid-cols-3" : "grid-cols-2")}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {d.imgs.map((x) => <img key={x.src} src={x.src} alt={x.alt} loading="lazy" className={cn("w-full rounded-lg object-cover", d.imgs.length === 1 ? "aspect-[21/9]" : "aspect-[4/3]")} />)}
                  </div>
                )}
                <ul className="space-y-1.5 text-[13.5px] leading-normal text-ink sm:text-[15px]">
                  {d.items.map((x) => (
                    <li key={x.text}>{x.h && <b className="mr-1.5 text-teal-dark">{x.h}</b>}{x.text}{x.tag && <span className={cn("ml-1.5 whitespace-nowrap text-[12px] font-semibold", x.free ? "text-[#1c7a4b]" : "text-ink-muted")}>({x.tag})</span>}</li>
                  ))}
                </ul>
                <p className="mt-1.5 text-[12.5px] text-ink-muted">Bữa ăn: {d.meals}</p>
                {d.note && <p className="mt-1.5 text-[12.5px] text-ink-muted">{d.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
