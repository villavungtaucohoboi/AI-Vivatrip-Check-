import { Check, Phone, UtensilsCrossed, X, Info } from "lucide-react";
import { HOTLINE, thumb, type CruiseImage } from "@/lib/luxury-cruises";
import { slideFontVars } from "@/components/quote/slide-fonts";
import { SlideReveal } from "@/components/quote/slide-reveal";
import { cn } from "@/lib/utils";

// Các mảnh ghép dùng chung của trang LỊCH TRÌNH TÀU CAO CẤP (gửi khách) — không có gì nội bộ.
export const ZALO = `https://zalo.me/${HOTLINE}`;
export const TEL = `tel:${HOTLINE}`;
export const HOTLINE_TEXT = "0942 988 699";

/** nguonAnh=false: chương trình riêng, chân trang không có link sang trang tàu cao cấp */
export function Shell({ children, nguonAnh = true, gon }: { children: React.ReactNode; nguonAnh?: boolean; /** thanh Gọi / Zalo thấp hơn trên điện thoại */ gon?: boolean }) {
  return (
    <div className={cn(slideFontVars, "qs-deck lx min-h-dvh !block !max-w-none bg-white !p-0 text-ink")}>
      <SlideReveal />
      {children}
      <Footer nguonAnh={nguonAnh} />
      <ContactBar gon={gon} />
    </div>
  );
}

/** Ảnh: điện thoại lấy bản nhỏ, màn hình lớn lấy bản đầy đủ */
export function Photo({ i, className, eager, sizes = "(max-width: 640px) 100vw, 50vw" }: { i: CruiseImage; className?: string; eager?: boolean; sizes?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={i.src}
      srcSet={`${thumb(i)} ${i.small ? 600 : 720}w, ${i.src} 1920w`}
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

// Zalo Android báo khoảng trống đáy quá lớn (~50px) nên chỉ lấy tối đa 0.5rem
function ContactBar({ gon }: { gon?: boolean }) {
  const size = gon ? "h-10 text-[14px] sm:h-12 sm:text-[15px]" : "h-12 text-[15px]";
  return (
    <div className={cn("fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-border bg-white/95 px-3 backdrop-blur print:hidden sm:inset-x-auto sm:bottom-6 sm:right-6 sm:flex sm:rounded-full sm:border sm:p-2 sm:shadow-float", gon ? "pb-[calc(0.4rem+min(env(safe-area-inset-bottom),0.5rem))] pt-1.5" : "pb-[calc(0.6rem+min(env(safe-area-inset-bottom),0.5rem))] pt-2.5")}>
      <a href={TEL} className={cn("flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-teal to-coral px-4 font-bold text-white sm:px-5", size)}>
        <Phone className="h-4.5 w-4.5" /> Gọi tư vấn
      </a>
      <a href={ZALO} target="_blank" rel="noopener noreferrer" className={cn("flex items-center justify-center rounded-full bg-[#0068FF] px-5 font-bold text-white", size)}>
        Nhắn Zalo
      </a>
    </div>
  );
}

const Ask = ({ children }: { children: string }) => <a href={ZALO} target="_blank" rel="noopener noreferrer" className="font-bold text-teal-dark underline">{children}</a>;
/** Lưu ý giá cho khách: bản ngắn ở danh sách tour, bản đủ dưới bảng giá */
export function PriceNote({ short }: { short?: boolean }) {
  if (short)
    return (
      <p className="flex gap-2.5 rounded-2xl bg-sand-light px-4 py-3 text-[14.5px] leading-relaxed text-ink">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-sand-dark" />
        <span><b>Giá có thể tăng hoặc giảm</b> theo số cabin còn trống. Bạn <Ask>hỏi chuyên viên</Ask> để có giá đúng trước khi chốt nhé.</span>
      </p>
    );
  return (
    <aside aria-label="Lưu ý về giá" className="rounded-3xl bg-sand-light p-5 text-ink sm:p-6">
      <h3 className="flex items-center gap-2.5 text-[17px] font-bold"><Info className="h-5 w-5 shrink-0 text-sand-dark" /> Lưu ý về giá</h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed marker:text-sand-dark">
        <li><b>Giá không cố định</b>, chỉ áp dụng tại thời điểm xác nhận đặt chỗ.</li>
        <li><b>Giá tăng hoặc giảm</b> theo số cabin còn trống, ngày đi và giá vé máy bay.</li>
        <li><b>Trước khi chốt</b>, bạn vui lòng <Ask>kiểm tra lại với chuyên viên VivaTrip</Ask> để có giá và chỗ chính xác nhất.</li>
      </ul>
    </aside>
  );
}

/** Tác giả ảnh, hiện ở /tau-cao-cap/nguon-anh — bắt buộc theo giấy phép Creative Commons, đừng xoá khi còn dùng ảnh */
export const CREDITS: [string, string, string][] = [
  ["Marcin Konsek, Basile Morin, Maksym Kozlenko, Moheen Reeyad, PenangLion", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  ["Quân Chu Hoàng", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/"],
];
function Footer({ nguonAnh }: { nguonAnh: boolean }) {
  return (
    <footer className="bg-sea px-5 pb-28 pt-10 text-white sm:px-6 sm:pb-10">
      <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-[1.2fr_1fr] sm:items-end">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-11 w-auto" />
          <p className="mt-3 text-[14px] font-bold">CÔNG TY CỔ PHẦN XÂY DỰNG VÀ DU LỊCH VIVA</p>
          <p className="mt-1 text-[14px] text-white/80">71 Trần Đăng Ninh, Hà Đông, Hà Nội</p>
          <p className="text-[14px] text-white/80">Hotline {HOTLINE_TEXT} · info@vivatrip.vn · vivatrip.vn</p>
        </div>
        {nguonAnh && <a href="/lt/tau-cao-cap/nguon-anh" className="text-[13px] text-white/60 hover:text-white sm:text-right">Nguồn ảnh</a>}
      </div>
    </footer>
  );
}
