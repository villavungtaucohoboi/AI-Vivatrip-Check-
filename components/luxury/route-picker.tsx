import { Check } from "lucide-react";
import { ALASKA_PATH, EUROPA_PATH } from "@/lib/europa-tour-core";
import { IMG, thumb } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";

const ROUTES = [
  { id: "msc", href: EUROPA_PATH, img: "/tau/msc-world-europa/bia.jpg", name: "Châu Âu", ship: "MSC World Europa", days: "10 ngày 9 đêm" },
  { id: "alaska", href: ALASKA_PATH, img: thumb(IMG.glacier), name: "Mỹ – Canada", ship: "Royal Princess", days: "11 ngày 10 đêm" },
] as const;

/** Khách chuyển qua lại giữa 2 hành trình trong link du thuyền châu Âu */
export function RoutePicker({ on }: { on: "msc" | "alaska" }) {
  return (
    <nav aria-label="Chọn hành trình" className="bg-white px-3 py-3 sm:px-6">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-2.5 sm:gap-4">
        {ROUTES.map((r) => {
          const cur = r.id === on;
          return (
            <li key={r.id}>
              <a href={r.href} aria-current={cur ? "page" : undefined} className={cn("flex h-full items-center gap-3 rounded-2xl p-2 ring-1 sm:p-2.5", cur ? "bg-teal-light ring-2 ring-teal" : "bg-white ring-border hover:bg-sea-light")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.img} alt="" className="hidden h-14 w-20 shrink-0 rounded-xl object-cover sm:block" />
                <span className="min-w-0 flex-1 px-1.5 sm:px-0">
                  <b className="block text-[16px] leading-snug text-ink sm:text-[18px]">{r.name}</b>
                  <span className="block text-[13px] leading-snug text-ink-muted sm:text-[14px]">{r.ship}<span className="block sm:inline"><span className="hidden sm:inline">, </span>{r.days}</span></span>
                </span>
                {cur ? <Check className="h-5 w-5 shrink-0 text-teal-dark" aria-label="Đang xem" /> : <span className="hidden shrink-0 pr-2 text-[14px] font-bold text-teal-dark underline underline-offset-4 sm:block">Xem</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
