"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const SIZES = [["Máy nhỏ", 360, 612], ["Máy vừa", 390, 700], ["Máy to", 430, 780]] as const;
const pill = (on: boolean) => cn("h-10 rounded-full px-4 text-[14px] font-semibold ring-1", on ? "bg-sea text-white ring-sea" : "bg-white text-ink ring-border hover:bg-sea-light");

/** Điện thoại không có thanh kéo bên phải, ẩn đi cho giống máy thật */
const hideBar = (e: React.SyntheticEvent<HTMLIFrameElement>) => {
  const root = e.currentTarget.contentDocument?.documentElement;
  if (root) root.style.scrollbarWidth = "none";
};
/** Khung điện thoại bấm và kéo được, để xem thử trên máy tính */
export function PhoneDemo({ pages }: { pages: [string, string][] }) {
  const [size, setSize] = useState(0);
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState(0);
  const [, w, h] = SIZES[size];
  return (
    <div className="flex min-h-dvh flex-col items-center gap-4 bg-[#dfe7ec] px-3 py-5 text-ink">
      <div className="flex flex-wrap justify-center gap-2">
        {pages.map(([t], i) => <button key={t} type="button" aria-pressed={i === page} onClick={() => { setPage(i); setTurn(turn + 1); }} className={pill(i === page)}>{t}</button>)}
        <span className="mx-1 hidden w-px bg-ink/20 sm:block" />
        {SIZES.map(([t], i) => <button key={t} type="button" aria-pressed={i === size} onClick={() => setSize(i)} className={pill(i === size)}>{t}</button>)}
        <button type="button" onClick={() => setTurn(turn + 1)} className={pill(false)}>Về đầu trang</button>
      </div>
      <div className="max-w-full overflow-hidden rounded-[38px] border-[10px] border-[#1b1f24] bg-[#1b1f24] shadow-2xl" style={{ width: w + 20 }}>
        <p className="flex h-9 items-center bg-white px-5 text-[13px] text-ink">baogia.vivatrip.vn</p>
        <iframe onLoad={hideBar} key={`${page}-${turn}`} src={pages[page][1]} title="Màn hình điện thoại" style={{ width: w, height: h }} className="block max-w-full rounded-b-[28px] border-0 bg-white" />
      </div>
    </div>
  );
}
