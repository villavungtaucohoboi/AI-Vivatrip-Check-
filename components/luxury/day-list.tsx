"use client";

import { useState } from "react";
import { Anchor, ChevronDown, MapPin, Plane, Waves } from "lucide-react";
import type { DayKind } from "@/lib/day-kind";
import { cn } from "@/lib/utils";

export interface SlimDay {
  title: string;
  /** Ngày bay, ngày ghé bến, ngày trên biển hay trên bờ: mỗi loại một màu */
  kind: DayKind;
  /** Dòng nhỏ dưới tên ngày: giờ tàu ghé cảng hoặc bữa ăn */
  sub: string;
  date?: string | null;
  meals: string;
  items: { h?: string; text: string; tag?: string; free?: boolean }[];
  note?: string;
  imgs: { src: string; alt: string }[];
}

const KIND = {
  bay: { I: Plane, name: "Ngày bay", dot: "bg-[#a8641f]", text: "text-[#94561a]", soft: "bg-[#fdf3e6]" },
  cang: { I: Anchor, name: "Ghé bến", dot: "bg-teal-dark", text: "text-teal-dark", soft: "bg-[#fff1ef]" },
  bien: { I: Waves, name: "Trên biển", dot: "bg-[#17708f]", text: "text-[#17708f]", soft: "bg-[#e8f4f8]" },
  bo: { I: MapPin, name: "Trên bờ", dot: "bg-[#3d7a4e]", text: "text-[#34694a]", soft: "bg-[#eef6ef]" },
};
/** Lịch trình gọn: mỗi ngày một dòng, mở sẵn chi tiết, bấm vào ngày để ẩn bớt */
export function DayList({ days }: { days: SlimDay[] }) {
  const [open, setOpen] = useState<number[]>(() => days.map((_, i) => i));
  const any = open.length > 0;
  return (
    <>
      <div className="flex items-baseline justify-between">
        <h2 className="lx-serif text-[18px] font-bold text-sea sm:text-[24px]">Lịch trình {days.length} ngày</h2>
        <button type="button" onClick={() => setOpen(any ? [] : days.map((_, i) => i))} className="py-1.5 text-[13px] font-semibold text-teal-dark underline underline-offset-4">{any ? "Thu gọn" : "Mở tất cả"}</button>
      </div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] font-semibold sm:text-[13.5px]">
        {(["bay", "cang", "bien", "bo"] as const).filter((k) => days.some((d) => d.kind === k)).map((k) => <span key={k} className={cn("flex items-center gap-1.5", KIND[k].text)}><i className={cn("h-2.5 w-2.5 rounded-full", KIND[k].dot)} />{KIND[k].name}</span>)}
      </p>
      <ol className="mt-1.5">
        {days.map((d, i) => {
          const on = open.includes(i);
          const k = KIND[d.kind];
          return (
            <li key={i} className="relative">
              {/* Tuyến đi nối các ngày */}
              {i < days.length - 1 && <i aria-hidden className="absolute bottom-0 left-[15px] top-7 w-0.5 bg-[#cfdde4]" />}
              {i > 0 && <i aria-hidden className="absolute left-[15px] top-0 h-4 w-0.5 bg-[#cfdde4]" />}
              <button type="button" aria-expanded={on} aria-controls={`ngay-${i + 1}`} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])} className="flex min-h-[52px] w-full items-center gap-2.5 py-[3px] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal sm:min-h-[70px]">
                <b className={cn("relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[14px] text-white ring-4 ring-white", k.dot)}>{i + 1}</b>
                <span className="min-w-0 flex-1">
                  <b className="lx-serif block text-[14.5px] leading-tight text-sea sm:text-[18px]">{d.title}</b>
                  <span className="mt-0.5 flex items-center gap-1 text-[12.5px] leading-snug text-ink-muted sm:text-[14px]"><k.I className={cn("h-3.5 w-3.5 shrink-0", k.text)} aria-hidden />{d.date ? `${d.date}, ${d.sub[0].toLowerCase()}${d.sub.slice(1)}` : d.sub}</span>
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {d.imgs[0] && !on && <img src={d.imgs[0].src} alt="" loading="lazy" className="h-[42px] w-[58px] shrink-0 rounded-lg object-cover sm:h-[58px] sm:w-[92px]" />}
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-muted transition-transform", on && "rotate-180")} />
              </button>
              <div id={`ngay-${i + 1}`} hidden={!on} className="pb-3 pl-11">
                <div className={cn("overflow-hidden rounded-xl", k.soft)}>
                  {d.imgs.length > 0 && (
                    <div className={cn("grid gap-0.5", d.imgs.length === 1 ? "grid-cols-1" : d.imgs.length % 2 ? "grid-cols-3" : "grid-cols-2")}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {d.imgs.map((x) => <img key={x.src} src={x.src} alt={x.alt} loading="lazy" className={cn("w-full object-cover", d.imgs.length === 1 ? "aspect-[2/1]" : "aspect-[4/3]")} />)}
                    </div>
                  )}
                  <div className="p-3 sm:p-4">
                    <ul className="space-y-2 text-[13.5px] leading-normal text-ink sm:text-[15px]">
                      {d.items.map((x) => (
                        <li key={x.text}>{x.h && <b className={cn("mr-1.5", k.text)}>{x.h}</b>}{x.text}{x.tag && <span className={cn("text-[12px] font-semibold", x.free ? "text-[#1c7a4b]" : "text-ink-muted")}> ({x.tag})</span>}</li>
                      ))}
                    </ul>
                    <p className="mt-2 text-[12.5px] text-ink-muted"><b>Bữa ăn:</b> {d.meals}</p>
                    {d.note && <p className="mt-1 text-[12.5px] text-ink-muted">{d.note}</p>}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
