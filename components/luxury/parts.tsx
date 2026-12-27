import Link from "next/link";
import { CalendarDays, Check, ChevronDown, MapPin, Moon, Phone, Plane, Ship, UtensilsCrossed, X } from "lucide-react";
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

/**
 * Thanh chọn hành trình (dính trên cùng).
 * Điện thoại: 1 dòng nói rõ hành trình đang xem + số ngày đêm, chạm vào mở danh sách đủ thông tin (không phải kéo ngang).
 * Máy tính: các ô chia đều, thấy hết cùng lúc.
 */
export function OptionTabs({ current }: { current?: string }) {
  const cur = OPTIONS.find((o) => o.slug === current);
  return (
    <nav aria-label="Chọn hành trình" className="sticky top-0 z-30 border-b border-border bg-white">
      {/* Trang chính: các thẻ bên dưới đã đủ thông tin, chỉ cần 2 nút nhảy nhanh */}
      {!cur && (
        <div className="grid grid-cols-2 gap-2 px-4 py-2 sm:px-6 lg:hidden">
          <a href="#phuong-an" className="flex h-11 items-center justify-center rounded-full bg-teal-light text-[14.5px] font-bold text-teal-dark">{OPTIONS.length} hành trình</a>
          <a href="#lich" className="flex h-11 items-center justify-center rounded-full border border-border text-[14.5px] font-bold text-ink">Lịch khởi hành</a>
        </div>
      )}
      {cur && <details key={cur.slug} className="group lg:hidden">
        <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 px-4 py-2 sm:px-6 [&::-webkit-details-marker]:hidden">
          {/* Nền tối phủ trang khi mở; chạm vào nền là đóng */}
          <span aria-hidden className="absolute inset-x-0 top-full hidden h-dvh bg-black/45 group-open:block" />
          <span className="min-w-0 flex-1">
            <span className="block text-[15.5px] font-bold leading-snug text-ink">{cur.leg}</span>
            <span className="block truncate text-[13.5px] leading-snug text-ink-muted">
              <b className="text-teal-dark">{cur.duration}</b> · {cur.ship}
            </span>
          </span>
          <span className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-teal-light px-4 text-[14px] font-bold text-teal-dark">
            <span className="group-open:hidden">Đổi tour</span>
            <span className="hidden group-open:inline">Đóng</span>
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
          </span>
        </summary>
        <ul className="absolute inset-x-0 top-full max-h-[calc(100dvh-150px)] divide-y divide-border overflow-y-auto overscroll-contain rounded-b-3xl border-t border-border bg-white shadow-xl">
          {OPTIONS.map((o) => (
            <li key={o.slug}>
              <Link href={`${BASE}/${o.slug}`} aria-current={current === o.slug ? "page" : undefined} className={cn("flex items-center gap-3 px-4 py-3 sm:px-6", current === o.slug && "bg-teal-light")}>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold leading-snug text-ink">{o.name}</span>
                  <span className="mt-0.5 block text-[13.5px] leading-snug text-ink-muted">{o.ship} · <span className="inline-block">{o.dates}</span></span>
                </span>
                <Nights text={o.duration} />
              </Link>
            </li>
          ))}
          <li>
            <Link href={BASE} className="flex min-h-[52px] items-center justify-center px-4 text-[15px] font-bold text-teal-dark">Xem tất cả và lịch khởi hành</Link>
          </li>
        </ul>
      </details>}

      <div className="mx-auto hidden max-w-6xl items-stretch gap-2 px-6 py-2.5 lg:flex">
        <Link href={BASE} className={cn("flex shrink-0 items-center rounded-2xl px-4 text-[14px] font-bold", !current ? "bg-ink text-white" : "border border-border text-ink-muted hover:border-teal")}>
          Tất cả
        </Link>
        {OPTIONS.map((o) => {
          const on = current === o.slug;
          return (
            <Link key={o.slug} href={`${BASE}/${o.slug}`} aria-current={on ? "page" : undefined} className={cn("min-w-0 flex-1 rounded-2xl px-3 py-2 text-center leading-snug", on ? "bg-teal-dark text-white" : "border border-border bg-white text-ink hover:border-teal")}>
              <span className="block truncate text-[14px] font-bold">{o.short}</span>
              <span className={cn("block truncate text-[12.5px] font-medium", on ? "text-white" : "text-ink-muted")}>{o.duration}</span>
              <span className={cn("block truncate text-[12.5px]", on ? "text-white/90" : "text-ink-muted")}>{/^\d/.test(o.dates) ? `Đi ${o.dates.replace(/\/\d{4}$/, "").replace(/ – .*/, "")}` : "Theo lịch tàu"}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** "5 ngày 4 đêm" thành 2 dòng, số đêm nổi bật */
function Nights({ text }: { text: string }) {
  const [, d, n] = text.match(/^(\d+ ngày) (\d+ đêm)$/) ?? [, text, ""];
  return (
    <span className="shrink-0 rounded-xl border border-teal/30 bg-white px-3 py-1.5 text-center leading-tight">
      <span className="block text-[13px] font-medium text-ink-muted">{d}</span>
      {n && <span className="block text-[15px] font-bold text-teal-dark">{n}</span>}
    </span>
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
