import { ChevronRight } from "lucide-react";
import { OpenLink } from "@/components/luxury/open-link";
import { Photo } from "@/components/luxury/parts";
import type { MonthTour } from "@/lib/cruise-plan-core";
import { IMG, cityOf, flightOf, optionOf, vndK, type CruiseImage, type CruiseOption } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";

// Khách chọn tháng → thẻ tour → lịch trình
export const BASE = "/lt/tau-cao-cap"; // khách mở baogia.vivatrip.vn/tau-cao-cap
const ddmm = (s: string) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;

/** Ảnh con tàu, lồng vào ảnh bìa khi bìa là ảnh phong cảnh để khách thấy ngay đây là tour du thuyền */
const SHIPS: Record<string, CruiseImage> = { "Genting Dream": IMG.genting, "Star Voyager": IMG.voyager, "Star Navigator": IMG.snArt, "Navigator of the Seas": IMG.navHero, "Royal Princess": IMG.rpDeck };
const SCENIC = [IMG.gardens, IMG.penangArt, IMG.hkJunk, IMG.miyako, IMG.glacier].map((x) => x.src);

/** Ảnh tàu cần lồng thêm; undefined = ảnh bìa đã là con tàu */
export const shipInset = (o: CruiseOption) => (SCENIC.includes(o.cover.src) ? SHIPS[o.ship] : undefined);

const POS: Record<string, string> = { "Genting Dream": "50% 45%", "Star Voyager": "50% 52%", "Star Navigator": "50% 74%", "Navigator of the Seas": "50% 60%", "Royal Princess": "50% 62%" };
/** Ảnh đầu trang chi tiết: con tàu của tour (riêng Alaska là sông băng); Admin đã đổi ảnh bìa thì dùng ảnh đó */
export function bannerOf(o: CruiseOption): CruiseImage & { pos: string } {
  const changed = o.cover.src !== optionOf(o.slug)?.cover.src;
  const ship = SHIPS[o.ship];
  if (!changed && ship && !ship.small) return { ...ship, pos: POS[o.ship] ?? "50% 50%" };
  return { ...(o.hero ?? o.cover), pos: changed ? "50% 50%" : "50% 62%" };
}

/** Ảnh điểm đến đi kèm ảnh tàu trên thẻ */
const sightOf = (o: CruiseOption) => (SCENIC.includes(o.cover.src) ? o.cover : o.days.slice(1).flatMap((d) => d.images).find((x) => x.src !== o.cover.src && !o.gallery.some((g) => g.src === x.src)));

/** Thẻ tour. Điện thoại: ảnh nhỏ bên trái, chữ bên phải để 1 màn hình thấy 3 tour. Máy tính: ảnh trên, chữ dưới. */
export function TourCard({ t }: { t: MonthTour }) {
  const { o, month, dates, price, ref } = t;
  const firm = dates.filter((d) => d.firm);
  const maybe = dates.filter((d) => !d.firm);
  const fly = flightOf(o);
  const ship = shipInset(o) ?? o.cover;
  const sight = sightOf(o);
  return (
    <OpenLink href={`${BASE}/${o.slug}?thang=${Number(month.slice(5))}`} className="relative flex touch-manipulation overflow-hidden rounded-xl bg-white text-ink shadow-[0_3px_14px_-8px_rgba(11,42,69,.4)] ring-1 ring-sea/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal active:bg-sea-light sm:flex-col sm:rounded-2xl">
      <span className="relative w-[108px] shrink-0 sm:h-[190px] sm:w-auto">
        <span className="absolute inset-0 flex flex-col gap-0.5 sm:flex-row">
          {[ship, sight].map((i) => i && <span key={i.src} className="block min-h-0 min-w-0 flex-1"><Photo i={i} sizes="(max-width: 640px) 110px, 20vw" className="object-[50%_58%]" /></span>)}
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col px-2.5 py-2 sm:px-4 sm:pb-4 sm:pt-3">
        <b className="lx-serif text-[16.5px] leading-tight text-sea sm:text-[20px]">{o.ship}</b>
        <b className="mt-0.5 text-[13px] font-semibold leading-snug sm:text-[15px]">{o.name}</b>
        <span className="mt-0.5 hidden text-[14px] leading-snug text-ink-muted sm:line-clamp-2">{o.city ? "Tàu ghé, khách tự do tham quan" : "Tham quan"}: {o.sights.join(", ")}</span>
        <span className="mt-1 text-[12.5px] leading-snug sm:mt-1.5 sm:text-[14.5px]">{o.duration}, từ {cityOf(o)}</span>
        <span className="text-[12.5px] leading-snug sm:text-[14.5px]">
          {dates.length ? <>Ngày đi <b>{(firm.length ? firm : dates).map((d) => ddmm(d.date)).join(", ")}</b>{ref && " (dự kiến)"}</> : "Ngày đi báo theo lịch tàu"}
          {firm.length > 0 && maybe.length > 0 && <span className="text-ink-muted">, dự kiến {maybe.map((d) => ddmm(d.date)).join(", ")}</span>}
        </span>
        <span className="mt-auto flex items-end justify-between gap-1.5 pt-1">
          <span className="min-w-0 text-[12.5px] leading-tight sm:text-[13.5px]">{price && (ref ? "Tham khảo từ " : "Từ ")}<b className="whitespace-nowrap text-[16px] text-teal-dark sm:text-[19px]">{price ? vndK(price) : "Liên hệ báo giá"}</b><span className={cn("block", fly.ok ? "text-[#1c7a4b]" : "text-ink-muted")}>{fly.text.replace(" khứ hồi", "")}</span></span>
          <span className="flex h-8 shrink-0 items-center rounded-full bg-teal-dark pl-3 pr-1 text-[13px] font-bold text-white sm:h-9">Xem<ChevronRight className="h-4 w-4" /></span>
        </span>
      </span>
    </OpenLink>
  );
}
