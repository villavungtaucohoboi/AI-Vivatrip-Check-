import Link from "next/link";
import { CalendarDays, Check, MapPin, Moon, Phone, Plane, Ship, UtensilsCrossed, X } from "lucide-react";
import { HOTLINE, OPTIONS, cityOf, minPrice, thumb, vndK, type CruiseImage, type CruiseOption } from "@/lib/luxury-cruises";
import { slideFontVars } from "@/components/quote/slide-fonts";
import { SlideReveal } from "@/components/quote/slide-reveal";
import { cn } from "@/lib/utils";

// Các mảnh ghép dùng chung của trang LỊCH TRÌNH TÀU CAO CẤP (gửi khách) — không có gì nội bộ.
export const BASE = "/lt/tau-cao-cap"; // khách mở baogia.vivatrip.vn/tau-cao-cap
export const ZALO = `https://zalo.me/${HOTLINE}`;
export const TEL = `tel:${HOTLINE}`;
export const HOTLINE_TEXT = "0942 988 699";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn(slideFontVars, "qs-deck lx min-h-dvh !block !max-w-none bg-white !p-0 text-ink")}>
      <SlideReveal />
      {children}
      <Footer />
      <ContactBar />
    </div>
  );
}

/** Ảnh: điện thoại lấy bản nhỏ, màn hình lớn lấy bản đầy đủ */
export function Photo({ i, className, eager, sizes = "(max-width: 640px) 100vw, 50vw" }: { i: CruiseImage; className?: string; eager?: boolean; sizes?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={i.src}
      srcSet={`${thumb(i)} 720w, ${i.src} 1920w`}
      sizes={sizes}
      alt={i.alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={cn("h-full w-full object-cover", className)}
    />
  );
}

export function Heading({ kicker, title, center }: { kicker: string; title: string; center?: boolean }) {
  return (
    <div className={cn("qs-rv", center && "text-center")}>
      <p className="lx-script text-[25px] leading-none text-teal sm:text-[30px]">{kicker}</p>
      <h2 className="lx-serif mt-1.5 text-[28px] font-bold leading-[1.15] text-ink sm:text-[40px]">{title}</h2>
    </div>
  );
}

export function OptionTabs({ current }: { current?: string }) {
  return (
    <nav aria-label="Chọn phương án" className="sticky top-0 z-20 border-b border-border bg-white/95 backdrop-blur">
      <div className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
        <Link href={BASE} className={cn("flex h-11 shrink-0 items-center rounded-full px-4 text-[14px] font-bold", !current ? "bg-ink text-white" : "border border-border text-ink-muted")}>
          Tất cả
        </Link>
        {OPTIONS.map((o) => (
          <Link
            key={o.slug}
            href={`${BASE}/${o.slug}`}
            aria-current={current === o.slug ? "page" : undefined}
            className={cn("flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-[14px] font-bold", current === o.slug ? "bg-teal text-white" : "border border-border bg-white text-ink hover:border-teal")}
          >
            {o.short}
            {/^\d/.test(o.dates) && <span className={cn("font-medium", current === o.slug ? "text-white/85" : "text-ink-muted")}>{o.dates.slice(0, 5)}</span>}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function OptionCard({ o, n }: { o: CruiseOption; n: number }) {
  const price = minPrice(o);
  return (
    <Link href={`${BASE}/${o.slug}`} className="qs-rv group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_18px_50px_-24px_rgba(60,20,15,0.45)] ring-1 ring-border transition-transform duration-300 hover:-translate-y-1" style={{ ["--d" as string]: `${n * 90}ms` }}>
      <div className="relative aspect-[16/10] overflow-hidden bg-paper-dim">
        <Photo i={o.cover} className="transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
        {o.badge && <span className="absolute right-3 top-3 rounded-full bg-teal px-3 py-1 text-[12px] font-bold text-white shadow">{o.badge}</span>}
        <div className="absolute inset-x-4 bottom-3.5 text-white">
          <p className="lx-script text-[22px] leading-none">Phương án {n + 1}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[15px] font-bold">
            <CalendarDays className="h-4 w-4" /> {o.dates}
          </p>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="lx-serif text-[21px] font-bold leading-snug text-ink">{o.name}</h3>
        <p className="mt-1 text-[14px] text-ink-muted">{o.tagline}</p>
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-teal-light px-3 py-2 text-[14px] leading-snug text-ink">
          <MapPin className="mt-px h-4.5 w-4.5 shrink-0 text-teal" />
          <span>Khởi hành từ <b>{cityOf(o)}</b><span className="block text-[13px] text-ink-muted">{o.start}</span></span>
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13.5px] font-semibold text-ink">
          <span className="flex items-center gap-1.5"><Ship className="h-4 w-4 text-teal" /> {o.ship}</span>
          <span className="flex items-center gap-1.5"><Moon className="h-4 w-4 text-teal" /> {o.duration}</span>
          <span className="flex items-center gap-1.5"><Plane className="h-4 w-4 text-teal" /> {o.air}</span>
        </div>
        <ul className="mt-3 space-y-1.5 text-[14px] leading-snug text-ink">
          {o.highlights.map((h) => (
            <li key={h} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> {h}</li>
          ))}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="leading-tight">
            <span className="block text-[12.5px] text-ink-muted">{!price ? "Giá" : o.city ? "Giá vé tàu từ" : "Trọn gói từ"}</span>
            <b className="lx-serif text-[25px] text-teal-dark">{price ? vndK(price) : "Liên hệ"}</b>
          </p>
          <span className="flex h-11 items-center rounded-full bg-gradient-to-r from-teal to-coral px-5 text-[14px] font-bold text-white">Xem lịch trình</span>
        </div>
      </div>
    </Link>
  );
}

export function Meals({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-sand-light px-3 py-1 text-[13px] font-semibold text-sand-dark">
      <UtensilsCrossed className="h-3.5 w-3.5" /> {text}
    </span>
  );
}
export function List({ items, ok }: { items: string[]; ok?: boolean }) {
  const I = ok ? Check : X;
  return (
    <ul className="space-y-2.5 text-[15px] leading-relaxed text-ink">
      {items.map((x) => (
        <li key={x} className="flex gap-2.5">
          <span className={cn("mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full", ok ? "bg-teal text-white" : "bg-paper-dim text-ink-muted")}>
            <I className="h-3 w-3" strokeWidth={3} />
          </span>
          {x}
        </li>
      ))}
    </ul>
  );
}

function ContactBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-border bg-white/95 px-3 pb-[calc(0.6rem+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur print:hidden sm:inset-x-auto sm:bottom-6 sm:right-6 sm:flex sm:rounded-full sm:border sm:p-2 sm:shadow-float">
      <a href={TEL} className="flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal to-coral px-5 text-[15px] font-bold text-white">
        <Phone className="h-4.5 w-4.5" /> Gọi tư vấn
      </a>
      <a href={ZALO} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center rounded-full bg-[#0068FF] px-5 text-[15px] font-bold text-white">
        Nhắn Zalo
      </a>
    </div>
  );
}

/** Ghi nguồn ảnh — bắt buộc theo giấy phép Creative Commons */
const CREDITS: [string, string, string][] = [
  ["Marcin Konsek, Basile Morin, Maksym Kozlenko, Moheen Reeyad, PenangLion", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  ["Quân Chu Hoàng", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/"],
];
function Footer() {
  return (
    <footer className="bg-[#2b1512] px-5 pb-28 pt-10 text-white sm:px-6 sm:pb-10">
      <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-[1.2fr_1fr] sm:items-end">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-11 w-auto" />
          <p className="mt-3 text-[14px] font-bold">CÔNG TY CỔ PHẦN XÂY DỰNG VÀ DU LỊCH VIVA</p>
          <p className="mt-1 text-[14px] text-white/80">71 Trần Đăng Ninh, Hà Đông, Hà Nội</p>
          <p className="text-[14px] text-white/80">Hotline {HOTLINE_TEXT} · info@vivatrip.vn · vivatrip.vn</p>
        </div>
        <p className="text-[12px] leading-relaxed text-white/60">
          Hình ảnh mang tính minh hoạ. Một số ảnh từ Wikimedia Commons, đã cắt và chỉnh màu:{" "}
          {CREDITS.map(([who, name, url], i) => (
            <span key={url}>{i > 0 && "; "}{who} (<a href={url} target="_blank" rel="noopener noreferrer" className="underline">{name}</a>)</span>
          ))}.
        </p>
      </div>
    </footer>
  );
}
