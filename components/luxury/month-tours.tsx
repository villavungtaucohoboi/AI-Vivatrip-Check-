"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface MonthPanel {
  /** Số tháng, VD 3 */
  n: number;
  year: string;
  count: number;
  body: ReactNode;
}
const fromHash = () => Number(window.location.hash.match(/^#thang-(\d+)$/)?.[1] ?? 0);
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

/** Khách chọn tháng → hiện các tour của tháng đó. Tháng nằm trên link (#thang-3) để gửi thẳng cho khách và bấm quay lại không mất. */
export function MonthTours({ months }: { months: MonthPanel[] }) {
  const [on, setOn] = useState(0);
  useEffect(() => {
    const read = (scroll: boolean) => {
      const n = fromHash();
      if (!months.some((m) => m.n === n)) return;
      setOn(n);
      if (scroll) requestAnimationFrame(() => document.getElementById("tour")?.scrollIntoView());
    };
    read(true);
    const h = () => read(true);
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, [months]);
  const pick = (n: number) => {
    setOn(n);
    window.history.replaceState(window.history.state, "", `#thang-${n}`);
    requestAnimationFrame(() => go("tour"));
  };
  const cur = months.find((m) => m.n === on);
  return (
    <>
      <section id="chon-thang" className="relative z-10 -mt-7 scroll-mt-4 px-3 sm:-mt-12 sm:px-6">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-4 shadow-[0_18px_50px_-20px_rgba(60,20,15,0.5)] sm:p-7">
          <h2 className="lx-serif text-center text-[24px] font-bold leading-tight text-ink sm:text-[32px]">Bạn muốn đi tháng mấy?</h2>
          <div role="group" aria-label="Chọn tháng khởi hành" className={cn("mt-4 grid gap-2 sm:mt-6 sm:gap-3", months.length > 8 ? "grid-cols-5" : "grid-cols-4")}>
            {months.map((m) => (
              <button
                key={m.n}
                type="button"
                aria-pressed={on === m.n}
                aria-label={`Tháng ${m.n} năm ${m.year}, ${m.count} tour`}
                onClick={() => pick(m.n)}
                className={cn("flex min-h-[76px] flex-col items-center justify-center rounded-2xl border leading-none transition-colors sm:min-h-[92px]", on === m.n ? "border-teal-dark bg-teal-dark text-white" : "border-border bg-white text-ink hover:border-teal hover:bg-teal-light")}
              >
                <span className={cn("text-[12.5px] font-medium sm:text-[14px]", on === m.n ? "text-white" : "text-ink-muted")}>Tháng</span>
                <b className="lx-serif mt-0.5 text-[26px] sm:text-[32px]">{m.n}</b>
                <span className={cn("mt-1 text-[12.5px] font-bold sm:text-[14px]", on === m.n ? "text-white" : "text-teal-dark")}>{m.count} tour</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-center text-[13.5px] text-ink-muted sm:mt-4 sm:text-[15px]">Năm {months[0]?.year}. Chạm vào tháng để xem tour, giá và điểm tham quan.</p>
        </div>
      </section>

      <section id="tour" className={cn("scroll-mt-0", cur && "pb-12 pt-6 sm:pb-20 sm:pt-10")}>
        {cur && (
          <div className="sticky top-0 z-20 border-b border-border bg-white">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
              <p aria-live="polite" className="leading-snug">
                <b className="lx-serif block text-[20px] text-ink sm:text-[26px]">Tháng {cur.n}/{cur.year}</b>
                <span className="text-[13.5px] text-ink-muted">{cur.count} tour tham khảo</span>
              </p>
              <button type="button" onClick={() => go("chon-thang")} className="flex h-11 shrink-0 items-center rounded-full bg-teal-light px-5 text-[14.5px] font-bold text-teal-dark">Đổi tháng</button>
            </div>
          </div>
        )}
        {months.map((m) => (
          <div key={m.n} hidden={on !== m.n}>{m.body}</div>
        ))}
      </section>
    </>
  );
}
