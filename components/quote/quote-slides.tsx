// BÁO GIÁ DẠNG SLIDE (trình chiếu) — trang khách /bg/<mã> khi báo giá có lịch trình / bộ ảnh.
// Render ở server (không gửi dữ liệu báo giá xuống trình duyệt); chỉ phần hiệu ứng xuất hiện là client (slide-reveal).
// GIAO DIỆN THEO VÙNG (lib/quote-theme.ts): biển / núi rừng / di sản – đồng quê / mặc định — đổi màu, font, hoạ tiết; bố cục dùng chung.
// Điện thoại = các slide xếp dọc, màn hình lớn = khung ngang, In / Tải PDF = mỗi slide 1 trang A4 ngang (không hiệu ứng).
import { CalendarDays, Check, CheckCircle2, Mail, MapPin, MessageCircle, Moon, Phone, Sparkles, Sun, Sunrise, Users, Utensils, XCircle } from "lucide-react";
import { buildSlides, dayLabel, type Slide } from "@/lib/quote-slides";
import { quoteTheme } from "@/lib/quote-theme";
import { thumbOf } from "@/lib/img-url";
import { COMPANY, type Quote, type QuoteInput, type QuoteTheme } from "@/lib/quote-types";
import { vnd } from "@/lib/tour-utils";
import { cn } from "@/lib/utils";
import { slideFontVars } from "@/components/quote/slide-fonts";
import { CloudScroll, Lotus, Mountains, PalmLeaf, Pines, SceneArt, SlideDecor, Starfish, Waves } from "@/components/quote/slide-decor";
import { SlideReveal } from "@/components/quote/slide-reveal";

type DeckQuote = QuoteInput & Partial<Pick<Quote, "number" | "updated_at" | "created_at">>;

const PRINT_CSS = `
.qs-deck{scroll-snap-type:y proximity}
.qs-slide{scroll-snap-align:start}
@media print{
  @page{size:A4 landscape;margin:0}
  .qs-deck{display:block}
  .qs-slide{break-after:page;break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .qs-slide.qs-flow{break-inside:auto}
  .qs-slide:last-child{break-after:auto}
}`;

/** `animate`: hiệu ứng xuất hiện khi cuộn — tắt ở khung xem trước trong trình soạn (dữ liệu đổi liên tục) */
export function QuoteSlides({ quote, animate = true }: { quote: DeckQuote; animate?: boolean }) {
  const slides = buildSlides(quote);
  const theme = quoteTheme(quote);
  return (
    <div data-theme={theme} className={cn("qs-deck mx-auto flex w-full max-w-[1120px] flex-col gap-5 sm:gap-8 print:max-w-none print:gap-0", `qs-t-${theme}`, slideFontVars)}>
      <style>{PRINT_CSS + SHOW_CSS}</style>
      {animate && <SlideReveal />}
      {slides.map((s, i) => (
        <SlideView key={i} s={s} n={i + 1} total={slides.length} q={quote} theme={theme} />
      ))}
    </div>
  );
}

type Ctx = { n: number; total: number; theme: QuoteTheme };

function SlideView({ s, n, total, q, theme }: { s: Slide; q: DeckQuote } & Ctx) {
  const c = { n, total, theme };
  switch (s.kind) {
    case "cover":
      return <Cover s={s} theme={theme} />;
    case "overview":
      return <Overview s={s} c={c} />;
    case "day":
      return <Day s={s} c={c} />;
    case "option":
      return <OptionSlide s={s} c={c} />;
    case "compare":
      return <Compare s={s} c={c} />;
    case "price":
      return <Price s={s} c={c} vatRate={q.vat_rate} />;
    case "terms":
      return <Terms s={s} c={c} />;
    case "contact":
      return <Contact s={s} theme={theme} />;
  }
}

// ------------------------------------------------------------------ khung

function Box({ children, className, fixed = true, flow = false }: { children: React.ReactNode; className?: string; fixed?: boolean; flow?: boolean }) {
  return (
    <section
      className={cn(
        "qs-slide relative isolate w-full overflow-hidden sm:rounded-[28px] print:w-[297mm] print:rounded-none",
        fixed ? "lg:min-h-[620px] print:h-[210mm] print:min-h-0" : "lg:min-h-[620px] print:min-h-[210mm]",
        flow && "qs-flow",
        className
      )}
    >
      {children}
    </section>
  );
}

function Counter({ n, total, light }: { n: number; total: number; light?: boolean }) {
  return (
    <span className={cn("absolute right-4 top-4 z-20 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tabular-nums print:hidden", light ? "bg-black/30 text-white backdrop-blur" : "qs-chip qs-muted")}>
      {n}/{total}
    </span>
  );
}

/** Tiêu đề kiểu tạp chí: chữ serif lớn + dòng chữ viết tay (trên hoặc dưới) */
function Heading({ kicker, script, title, size = "lg", scriptBelow = false, as: H = "h2", className }: { kicker?: React.ReactNode; script?: string; title: string; size?: "xl" | "lg" | "md"; scriptBelow?: boolean; as?: "h1" | "h2"; className?: string }) {
  const sc = script ? <p className={cn("qs-script", size === "md" ? "qs-s-md" : "qs-s-lg", scriptBelow ? "-mt-1 pl-[12%]" : "-mb-0.5")}>{script}</p> : null;
  return (
    <div className={cn("qs-rv", className)}>
      {kicker && <p className="qs-kicker mb-1">{kicker}</p>}
      {!scriptBelow && sc}
      <H className={cn("qs-title", size === "xl" ? "qs-h-xl" : size === "md" ? "qs-h-md" : "qs-h-lg")}>{title}</H>
      {scriptBelow && sc}
    </div>
  );
}

function Img({ src, alt, className, small, eager, style }: { src: string; alt: string; className?: string; small?: boolean; eager?: boolean; style?: React.CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={small ? thumbOf(src) : src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={cn("object-cover", className)} style={style} />;
}

type Spot = { l?: string; r?: string; t?: string; b?: string; w: string; h: string; rot: number };

/** Vị trí các ảnh trong khung ghép (theo %), nghiêng nhẹ như ảnh polaroid dán tường */
const LAYOUTS: Record<number, Spot[]> = {
  1: [{ l: "6%", t: "7%", w: "88%", h: "84%", rot: -1.5 }],
  2: [
    { l: "4%", t: "5%", w: "74%", h: "70%", rot: -2.5 },
    { r: "4%", b: "5%", w: "46%", h: "44%", rot: 3.5 },
  ],
  3: [
    { l: "4%", t: "8%", w: "70%", h: "62%", rot: -2 },
    { r: "4%", t: "4%", w: "36%", h: "36%", rot: 4 },
    { r: "7%", b: "5%", w: "46%", h: "42%", rot: -3 },
  ],
  4: [
    { l: "4%", t: "5%", w: "84%", h: "60%", rot: -1.5 },
    { l: "3%", b: "4%", w: "31%", h: "34%", rot: -4 },
    { l: "35%", b: "6%", w: "31%", h: "34%", rot: 2.5 },
    { r: "3%", b: "3%", w: "31%", h: "34%", rot: -2 },
  ],
};

/** Khung ghép ảnh polaroid; chưa có ảnh → tranh minh hoạ theo giao diện */
function Collage({ images, alt, theme, max = 3, className }: { images: string[]; alt: string; theme: QuoteTheme; max?: number; className?: string }) {
  const imgs = images.slice(0, max);
  const spots = LAYOUTS[Math.max(1, imgs.length)];
  return (
    <div className={cn("relative", className)}>
      {spots.map((p, i) => (
        <figure
          key={i}
          className={cn("qs-photo qs-polaroid qs-rv qs-zoom absolute m-0", i === 0 && "qs-tape")}
          style={{ left: p.l, right: p.r, top: p.t, bottom: p.b, width: p.w, height: p.h, rotate: `${p.rot}deg`, zIndex: i + 1, ["--d" as string]: `${120 + i * 140}ms` }}
        >
          {imgs[i] ? <Img src={imgs[i]} alt={alt} small={i > 0} className="block h-full w-full" /> : <SceneArt theme={theme} className="h-full w-full" />}
        </figure>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ trình chiếu ảnh trong ngày

/** Mỗi ảnh hiện SHOW_D giây, chuyển mờ dần SHOW_F giây (CSS thuần — không JS) */
const SHOW_D = 5;
const SHOW_F = 1.4;
const pct = (x: number, t: number) => `${((x / t) * 100).toFixed(2)}%`;
/** Keyframes cho 2–6 ảnh: ảnh hiện/ẩn đan xen + phóng chậm (ken burns) + thanh tiến trình */
const SHOW_CSS = [2, 3, 4, 5, 6]
  .map((n) => {
    const T = n * SHOW_D;
    return (
      `@keyframes qs-xf${n}{0%{opacity:0}${pct(SHOW_F, T)}{opacity:1}${pct(SHOW_D, T)}{opacity:1}${pct(SHOW_D + SHOW_F, T)}{opacity:0}100%{opacity:0}}` +
      `@keyframes qs-kb${n}{0%{transform:scale(1.02)}${pct(SHOW_D + SHOW_F, T)}{transform:scale(1.13)}100%{transform:scale(1.13)}}` +
      `@keyframes qs-bar${n}{0%{transform:scaleX(0)}${pct(SHOW_D, T)}{transform:scaleX(1)}${pct(SHOW_D + 0.01, T)}{transform:scaleX(0)}100%{transform:scaleX(0)}}`
    );
  })
  .join("");

/**
 * Ảnh của 1 ngày: ≥2 ảnh → khung trình chiếu (ảnh đan xen ẩn hiện, phóng chậm) xếp trên chồng ảnh nghiêng;
 * máy bật "giảm chuyển động" → đứng yên ở ảnh đầu; khi in → khung ghép ảnh tĩnh. 0–1 ảnh → khung ghép như cũ.
 */
function DayShow({ images, alt, theme, className }: { images: string[]; alt: string; theme: QuoteTheme; className?: string }) {
  const imgs = images.slice(0, 6);
  if (imgs.length < 2) return <Collage images={imgs} alt={alt} theme={theme} className={className} />;
  const n = imgs.length;
  const T = n * SHOW_D;
  return (
    <div className={cn("relative", className)}>
      <div className="qs-show absolute print:hidden" style={{ left: "6%", top: "7%", width: "86%", height: "80%" }}>
        {/* chồng ảnh phía sau cho có chiều sâu */}
        <figure className="qs-photo qs-rv absolute inset-0 m-0" style={{ rotate: "4deg", translate: "3% 2%", ["--d" as string]: "60ms" }}>
          <Img src={imgs[1]} alt={alt} small className="block h-full w-full" />
        </figure>
        {n > 2 && (
          <figure className="qs-photo qs-rv absolute inset-0 m-0" style={{ rotate: "-5deg", translate: "-3% 1%", ["--d" as string]: "30ms" }}>
            <Img src={imgs[2]} alt={alt} small className="block h-full w-full" />
          </figure>
        )}
        <figure className="qs-photo qs-polaroid qs-tape qs-rv qs-zoom absolute inset-0 m-0" style={{ rotate: "-1deg", ["--d" as string]: "140ms" }}>
          <div className="relative h-full w-full overflow-hidden" style={{ borderRadius: "var(--qs-photo-radius)" }}>
            {imgs.map((u, i) => (
              <div key={u} className="qs-xf absolute inset-0" style={{ animation: `qs-xf${n} ${T}s linear ${i * SHOW_D - SHOW_F}s infinite both` }}>
                <Img
                  src={u}
                  alt={alt}
                  eager={i === 0}
                  className="qs-kb block h-full w-full"
                  style={{ animation: `qs-kb${n} ${T}s ease-out ${i * SHOW_D - SHOW_F}s infinite both`, transformOrigin: ["30% 40%", "70% 60%", "50% 30%", "40% 70%", "60% 40%", "35% 55%"][i] }}
                />
              </div>
            ))}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" />
            <div className="qs-bars absolute bottom-3 left-3 right-3 flex gap-1.5" aria-hidden>
              {imgs.map((u, i) => (
                <span key={u} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
                  <span className="qs-bar block h-full origin-left rounded-full bg-white" style={{ animation: `qs-bar${n} ${T}s linear ${i * SHOW_D}s infinite both` }} />
                </span>
              ))}
            </div>
          </div>
        </figure>
      </div>
      <Collage images={imgs} alt={alt} theme={theme} className="absolute inset-0 hidden print:block" />
    </div>
  );
}

const stripDayPrefix = (t: string) => t.replace(/^ngày\s*\d+\s*[:\-–·.]\s*/i, "").trim() || t;
const pad2 = (n: number) => String(n).padStart(2, "0");

// ------------------------------------------------------------------ slide

function Cover({ s, theme }: { s: Extract<Slide, { kind: "cover" }>; theme: QuoteTheme }) {
  const dur = s.nights ? `${s.nights + 1} ngày ${s.nights} đêm` : "";
  return (
    <Box className="flex min-h-[88svh] flex-col text-white lg:min-h-[640px]">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {s.hero ? <Img src={s.hero} alt={s.title} eager className="qs-kenburns h-full w-full" /> : <SceneArt theme={theme} className="h-full w-full" />}
      </div>
      <div className="absolute inset-0 -z-10" style={{ background: "linear-gradient(90deg, rgba(24,12,12,0.55) 0%, rgba(24,12,12,0.2) 45%, transparent 70%), var(--qs-cover-shade)" }} />
      <SlideDecor theme={theme} slot="cover" />
      {/* Màn hình lớn: 2 ảnh phụ dán chéo góc phải */}
      {s.extras.length > 0 && (
        <div className="absolute right-[5%] top-[16%] hidden h-[46%] w-[30%] lg:block print:block">
          {s.extras.map((u, i) => (
            <figure
              key={u}
              className="qs-photo qs-polaroid qs-rv qs-zoom absolute m-0"
              style={{ width: "78%", height: "72%", right: i ? "34%" : "0", top: i ? "36%" : "0", rotate: `${i ? -5 : 4}deg`, ["--d" as string]: `${500 + i * 180}ms` }}
            >
              <Img src={u} alt={s.title} small className="block h-full w-full" />
            </figure>
          ))}
        </div>
      )}
      <div className="relative flex flex-1 flex-col justify-between p-6 sm:p-10 print:p-[14mm]">
        <div className="flex items-start justify-between gap-3">
          {/* Logo trắng đặt thẳng trên ảnh (lớp phủ tối phía trên) — không đóng khung trắng */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="qs-rv h-9 w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] sm:h-12" />
          <span className="qs-rv text-right text-[10.5px] font-bold uppercase tracking-[0.22em] text-white/85" style={{ ["--d" as string]: "120ms" }}>
            Báo giá chương trình
            {s.number ? <span className="block tracking-normal text-white/70">Số {s.number}</span> : null}
          </span>
        </div>
        <div className="max-w-[46rem] pb-6 pt-24 sm:pb-10 lg:max-w-[60%] print:max-w-[62%]">
          {s.customer && (
            <p className="qs-rv qs-script qs-s-md mb-1 !text-white/95 drop-shadow" style={{ ["--d" as string]: "150ms" }}>
              Dành riêng cho {s.customer}
            </p>
          )}
          <h1 className="qs-title qs-title-light qs-h-cover qs-rv" style={{ ["--d" as string]: "250ms" }}>
            {s.title}
          </h1>
          {s.tagline && (
            <p className="qs-rv mt-4 max-w-2xl border-l-2 border-white/60 pl-4 text-[15px] leading-relaxed text-white/90 sm:text-[17.5px]" style={{ ["--d" as string]: "380ms" }}>
              {s.tagline}
            </p>
          )}
          <div className="qs-rv mt-5 flex flex-wrap gap-2 text-[13px] font-bold" style={{ ["--d" as string]: "480ms" }}>
            {s.dates && (
              <Chip>
                <CalendarDays className="h-4 w-4" /> {s.dates}
              </Chip>
            )}
            {dur && <Chip>{dur}</Chip>}
            {s.pax && (
              <Chip>
                <Users className="h-4 w-4" /> {s.pax}
              </Chip>
            )}
          </div>
        </div>
      </div>
    </Box>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-white ring-1 ring-white/45 backdrop-blur-md">{children}</span>;
}

function Overview({ s, c }: { s: Extract<Slide, { kind: "overview" }>; c: Ctx }) {
  // Ít ngày → danh sách bên trái + khung ghép ảnh bên phải; nhiều ngày → danh sách 2 cột toàn khung
  const side = s.days.length <= 5;
  const nights = s.days.length - 1;
  return (
    <Box className={cn(side && "lg:grid lg:grid-cols-[1.15fr_0.85fr] print:grid print:grid-cols-[1.15fr_0.85fr]")}>
      <SlideDecor theme={c.theme} />
      <Counter n={c.n} total={c.total} />
      <div className="relative flex h-full flex-col p-6 pb-20 sm:p-10 sm:pb-24 print:p-[14mm] print:pb-[22mm]">
        <Heading kicker="Tổng quan" title="Hành trình" script={nights > 0 ? `${s.days.length} ngày ${nights} đêm đáng nhớ` : `${s.days.length} ngày`} size="xl" scriptBelow />
        <ol className={cn("mt-6 grid gap-3 sm:gap-4", !side && "lg:grid-cols-2 print:grid-cols-2")}>
          {s.days.map((d, i) => (
            <li key={d.n} className="qs-card qs-rv flex gap-4 p-3.5 sm:p-4" style={{ ["--d" as string]: `${100 + i * 90}ms` }}>
              <span className="qs-display qs-accent w-12 shrink-0 text-center text-[34px] font-bold leading-none sm:text-[40px]">{pad2(d.n)}</span>
              <div className="min-w-0 border-l pl-4" style={{ borderColor: "var(--qs-card-line)" }}>
                {d.date && <p className="qs-muted text-[12px] font-semibold">{dayLabel(d.date)}</p>}
                <p className="text-[15px] font-bold leading-snug">{stripDayPrefix(d.title)}</p>
                {d.places.length > 0 && (
                  <p className="qs-muted mt-0.5 flex items-start gap-1 text-[12.5px]">
                    <MapPin className="qs-accent mt-0.5 h-3.5 w-3.5 shrink-0" /> {d.places.join(" · ")}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      {side && <Collage images={s.images} alt="Hành trình" theme={c.theme} className="hidden lg:block lg:min-h-[620px] print:block print:h-full print:min-h-0" />}
    </Box>
  );
}

function Day({ s, c }: { s: Extract<Slide, { kind: "day" }>; c: Ctx }) {
  const d = s.day;
  const alt = s.n % 2 === 0;
  const parts = [
    { label: "Sáng", text: d.morning, icon: Sunrise },
    { label: "Chiều", text: d.afternoon, icon: Sun },
    { label: "Tối", text: d.evening, icon: Moon },
  ].filter((p) => p.text);
  return (
    <Box className="lg:grid lg:grid-cols-[1.05fr_1fr] print:grid print:grid-cols-[1.05fr_1fr]">
      <SlideDecor theme={c.theme} alt={alt} />
      <Counter n={c.n} total={c.total} />
      <DayShow images={s.images} alt={d.places[0] || d.title} theme={c.theme} className={cn("h-[300px] sm:h-[420px] lg:h-auto lg:min-h-[620px] print:h-full print:min-h-0", alt && "lg:order-2 print:order-2")} />
      <div className="relative flex min-h-0 flex-col px-5 pb-20 pt-2 sm:px-9 sm:pb-24 lg:justify-center lg:py-10 lg:pb-20 print:justify-center print:px-[10mm] print:py-[10mm] print:pb-[18mm]">
        <Heading kicker={d.date ? dayLabel(d.date) : undefined} script={`Ngày ${s.n}`} title={stripDayPrefix(d.title)} />
        <ol className="qs-card qs-rv relative mt-5 space-y-4 p-4 sm:p-5" style={{ ["--d" as string]: "160ms" }}>
          {parts.length > 1 && <span className="absolute bottom-8 left-[33px] top-8 w-px sm:left-[37px]" style={{ background: "var(--qs-card-line)" }} aria-hidden />}
          {parts.map(({ label, text, icon: Icon }) => (
            <li key={label} className="relative flex gap-3">
              <span className="qs-dot relative mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="qs-accent text-[11px] font-extrabold uppercase tracking-[0.16em]">{label}</p>
                <p className="whitespace-pre-line text-[14.5px] leading-relaxed lg:text-[14px] print:text-[12px]">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        {(d.meals || d.places.length > 0) && (
          <div className="qs-rv mt-4 flex flex-wrap gap-1.5 text-[12.5px] font-semibold" style={{ ["--d" as string]: "260ms" }}>
            {d.meals && (
              <span className="qs-chip">
                <Utensils className="qs-accent h-3.5 w-3.5" /> {d.meals}
              </span>
            )}
            {d.places.map((p) => (
              <span key={p} className="qs-chip">
                <MapPin className="qs-accent h-3.5 w-3.5" /> {p}
              </span>
            ))}
          </div>
        )}
      </div>
    </Box>
  );
}

function OptionSlide({ s, c }: { s: Extract<Slide, { kind: "option" }>; c: Ctx }) {
  const o = s.option;
  const hl = o.highlights.filter(Boolean);
  return (
    <Box className="lg:grid lg:grid-cols-[1.2fr_1fr] print:grid print:grid-cols-[1.2fr_1fr]">
      <SlideDecor theme={c.theme} alt />
      <Counter n={c.n} total={c.total} />
      <Collage images={s.images} alt={o.name} theme={c.theme} max={4} className="h-[320px] sm:h-[460px] lg:h-auto lg:min-h-[620px] print:h-full print:min-h-0" />
      <div className="relative flex min-h-0 flex-col px-5 pb-20 pt-2 sm:px-9 sm:pb-24 lg:py-10 lg:pb-20 print:px-[10mm] print:py-[10mm] print:pb-[18mm]">
        <div className="qs-rv flex flex-wrap items-center gap-2">
          {s.best && (
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white" style={{ background: "var(--qs-accent2)" }}>
              <Sparkles className="h-3.5 w-3.5" /> Tiết kiệm nhất
            </span>
          )}
        </div>
        <Heading script={`Phương án ${s.index}${s.count > 1 ? `/${s.count}` : ""}`} title={o.name || `Phương án ${s.index}`} />
        {o.place && (
          <p className="qs-rv qs-muted mt-2 flex items-center gap-1 text-[13.5px]">
            <MapPin className="qs-accent h-4 w-4" /> {o.place}
          </p>
        )}
        {hl.length > 0 && (
          <ul className="qs-card qs-rv mt-4 space-y-2.5 p-4" style={{ ["--d" as string]: "160ms" }}>
            {hl.map((h, i) => (
              <li key={i} className="flex gap-2.5 text-[14.5px] leading-snug">
                <span className="qs-dot mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                {h}
              </li>
            ))}
          </ul>
        )}
        {s.total > 0 && (
          <div className="qs-rv mt-auto pt-5" style={{ ["--d" as string]: "260ms" }}>
            <div className="qs-price rounded-[20px] px-5 py-4">
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-white/85">Trọn gói chương trình</p>
              {s.perPax != null ? (
                <>
                  <p className="qs-display text-[30px] font-bold leading-tight tabular-nums">
                    {vnd(s.perPax)}
                    <span className="text-[15px] font-semibold"> /khách</span>
                  </p>
                  <p className="text-[12.5px] text-white/85">
                    Tổng {vnd(s.total)}
                    {s.hasTbd ? " · chưa gồm mục tính theo thực tế" : ""}
                  </p>
                </>
              ) : (
                <p className="qs-display text-[30px] font-bold tabular-nums">{vnd(s.total)}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </Box>
  );
}

function Compare({ s, c }: { s: Extract<Slide, { kind: "compare" }>; c: Ctx }) {
  return (
    <Box>
      <SlideDecor theme={c.theme} />
      <Counter n={c.n} total={c.total} />
      <div className="relative flex h-full flex-col p-5 pb-20 sm:p-10 sm:pb-24 print:p-[12mm] print:pb-[18mm]">
        <Heading kicker="Lựa chọn của Quý khách" title="So sánh" script="các phương án" size="xl" scriptBelow />
        <div className={cn("mt-6 grid flex-1 gap-4 sm:gap-5", s.rows.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-3")}>
          {s.rows.map((r, i) => (
            <div key={r.id} className={cn("qs-card qs-rv relative flex flex-col p-3", r.best && "ring-2")} style={{ ["--d" as string]: `${120 + i * 120}ms`, ...(r.best ? { ["--tw-ring-color" as string]: "var(--qs-accent2)" } : {}) }}>
              <figure className="qs-photo m-0 h-40 sm:h-44 print:h-[50mm]" style={{ rotate: `${i % 2 ? 1.2 : -1.2}deg` }}>
                {r.image ? <Img src={r.image} alt={r.name} small className="block h-full w-full" /> : <SceneArt theme={c.theme} className="h-full w-full" />}
              </figure>
              {r.best && (
                <span className="absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow" style={{ background: "var(--qs-accent2)" }}>
                  <Sparkles className="h-3.5 w-3.5" /> Tiết kiệm nhất
                </span>
              )}
              <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3.5">
                <p className="qs-script text-[20px]">Phương án {i + 1}</p>
                <p className="qs-display text-[19px] font-bold leading-snug">{r.name}</p>
                {r.place && (
                  <p className="qs-muted mt-0.5 flex items-center gap-1 text-[12.5px]">
                    <MapPin className="qs-accent h-3.5 w-3.5" /> {r.place}
                  </p>
                )}
                <div className="mt-auto pt-3">
                  {r.perPax != null && (
                    <p className="qs-display qs-accent text-[24px] font-bold tabular-nums">
                      {vnd(r.perPax)}
                      <span className="text-[13px]"> /khách</span>
                    </p>
                  )}
                  <p className="qs-muted text-[12.5px] tabular-nums">Tổng {vnd(r.total)}</p>
                  {r.hasTbd && <p className="qs-muted text-[11px]">Chưa gồm mục tính theo thực tế</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Box>
  );
}

function Price({ s, c, vatRate }: { s: Extract<Slide, { kind: "price" }>; c: Ctx; vatRate: number }) {
  const t = s.totals;
  return (
    <Box fixed={false} flow>
      <SlideDecor theme={c.theme} alt />
      <Counter n={c.n} total={c.total} />
      <div className="relative p-5 pb-20 sm:p-9 sm:pb-24 print:p-[10mm] print:pb-[16mm]">
        <Heading kicker={s.count > 1 ? `Phương án ${s.index}` : undefined} script="Chi phí chi tiết" title={s.option.name || `Phương án ${s.index}`} size="md" />
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px] print:grid-cols-[1fr_72mm]">
          <div className="qs-card qs-rv px-3 py-2 sm:px-4 print:py-1" style={{ ["--d" as string]: "120ms" }}>
            <table className="qs-table w-full text-[13px] print:text-[10.5px]">
              <thead>
                <tr className="qs-muted border-b text-[10.5px] uppercase tracking-wider" style={{ borderColor: "var(--qs-card-line)" }}>
                  <th className="py-2 pr-2 text-left font-bold">Dịch vụ</th>
                  <th className="py-2 pr-2 text-left font-bold">Số lượng</th>
                  <th className="hidden py-2 pr-2 text-right font-bold sm:table-cell print:table-cell">Đơn giá</th>
                  <th className="py-2 text-right font-bold">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {s.groups.map((g) => (
                  <GroupRows key={g.group} g={g} vatRate={vatRate} />
                ))}
              </tbody>
            </table>
          </div>
          <div className="qs-card qs-rv self-start p-4 text-[13px] tabular-nums lg:sticky lg:top-20" style={{ ["--d" as string]: "220ms" }}>
            <p className="flex justify-between border-b py-1.5" style={{ borderColor: "var(--qs-card-line)" }}>
              <span className="qs-muted">Cộng</span>
              <b>{vnd(t.subtotal)}</b>
            </p>
            {t.vat > 0 && (
              <p className="flex justify-between gap-2 border-b py-1.5" style={{ borderColor: "var(--qs-card-line)" }}>
                <span className="qs-muted">VAT {vatRate}% (mục có VAT)</span>
                <b>{vnd(t.vat)}</b>
              </p>
            )}
            <div className="qs-price mt-3 rounded-2xl px-4 py-3">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/85">Tổng thanh toán</p>
              <p className="qs-display text-[27px] font-bold leading-tight">{vnd(t.total)}</p>
              {s.perPax != null && <p className="text-[12.5px] text-white/90">≈ {vnd(s.perPax)}/khách</p>}
            </div>
            {t.hasTbd && <p className="qs-muted mt-2 text-[11.5px]">Chưa gồm các mục tính theo thực tế.</p>}
          </div>
        </div>
      </div>
    </Box>
  );
}

function GroupRows({ g, vatRate }: { g: Extract<Slide, { kind: "price" }>["groups"][number]; vatRate: number }) {
  return (
    <>
      <tr className="qs-group">
        <td colSpan={4} className="pb-1 pt-3 print:pb-0.5 print:pt-1.5">
          <span className="qs-soft qs-accent inline-block rounded-full px-2.5 py-0.5 text-[11.5px] font-bold">{g.group}</span>
        </td>
      </tr>
      {g.lines.map((l) => (
        <tr key={l.id} className="border-b align-top [break-inside:avoid]" style={{ borderColor: "var(--qs-card-line)" }}>
          <td className="py-2 pr-2 print:py-[3px]">
            {l.name}
            {l.vat && vatRate > 0 ? <span className="qs-muted ml-1 text-[10px]">(+VAT)</span> : null}
            {l.note && <span className="qs-muted block text-[11.5px]">{l.note}</span>}
          </td>
          <td className="py-2 pr-2 sm:whitespace-nowrap print:py-[3px]">{l.qty}</td>
          <td className="hidden whitespace-nowrap py-2 pr-2 text-right tabular-nums sm:table-cell print:table-cell print:py-[3px]">{l.unitPrice != null ? vnd(l.unitPrice) : "—"}</td>
          <td className="whitespace-nowrap py-2 text-right font-semibold tabular-nums print:py-[3px]">{l.amount != null ? vnd(l.amount) : <span className="qs-muted font-normal">Theo thực tế</span>}</td>
        </tr>
      ))}
    </>
  );
}

const dmy = (iso: string | null) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");

function Terms({ s, c }: { s: Extract<Slide, { kind: "terms" }>; c: Ctx }) {
  return (
    <Box fixed={false} flow>
      <SlideDecor theme={c.theme} />
      <Counter n={c.n} total={c.total} />
      <div className="relative p-5 pb-20 sm:p-10 sm:pb-24 print:p-[12mm] print:pb-[18mm]">
        <Heading kicker="Điều khoản" title="Dịch vụ" script="và những lưu ý" size="xl" scriptBelow />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 print:grid-cols-2">
          {s.included.length > 0 && (
            <div className="qs-card qs-rv p-5" style={{ ["--d" as string]: "100ms" }}>
              <p className="qs-display mb-3 text-[20px] font-bold text-emerald-700">Giá đã gồm</p>
              <ul className="space-y-2 text-[14px]">
                {s.included.map((x, i) => (
                  <li key={i} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {x}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {s.excluded.length > 0 && (
            <div className="qs-card qs-rv p-5" style={{ ["--d" as string]: "200ms" }}>
              <p className="qs-display mb-3 text-[20px] font-bold text-danger">Chưa gồm</p>
              <ul className="space-y-2 text-[14px]">
                {s.excluded.map((x, i) => (
                  <li key={i} className="flex gap-2">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" /> {x}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {(s.notes.length > 0 || s.validUntil) && (
          <ul className="qs-rv qs-muted mt-5 list-disc space-y-1 pl-5 text-[13px]">
            {s.validUntil && <li>Báo giá có hiệu lực đến {dmy(s.validUntil)}.</li>}
            {s.notes.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        )}
      </div>
    </Box>
  );
}

/** Hoạ tiết nền slide cuối (nền gradient thương hiệu) — nét trắng mờ, chỉ gợi vùng miền */
function EndDecor({ theme }: { theme: QuoteTheme }) {
  const d = "qs-decor pointer-events-none absolute select-none";
  const glow = <span className={cn(d, "-right-24 -top-24 h-80 w-80 rounded-full bg-white/15 blur-3xl")} />;
  if (theme === "bien")
    return (
      <>
        {glow}
        <PalmLeaf className={cn(d, "qs-sway -right-12 -top-14 w-48 opacity-30 sm:w-64")} color="#ffffff" />
        <Starfish className={cn(d, "qs-float bottom-16 right-6 w-14 opacity-90 sm:w-20")} color="#F7B27A" style={{ rotate: "18deg" }} />
        <Waves className={cn(d, "bottom-0 left-0 h-14 w-full sm:h-20")} c1="rgba(255,255,255,.16)" c2="rgba(255,255,255,.14)" c3="rgba(255,255,255,.2)" />
      </>
    );
  if (theme === "nui")
    return (
      <>
        {glow}
        <Mountains className={cn(d, "bottom-0 left-0 h-24 w-full sm:h-36")} c1="rgba(255,255,255,.12)" c2="rgba(255,255,255,.14)" c3="rgba(255,255,255,.18)" />
        <Pines className={cn(d, "bottom-0 right-4 w-24 opacity-25 sm:w-32")} color="#ffffff" />
      </>
    );
  if (theme === "di-san")
    return (
      <>
        {glow}
        <span className={cn(d, "inset-3 rounded-[22px] border border-white/30")} />
        <CloudScroll className={cn(d, "right-6 top-6 w-32 opacity-50 sm:w-44")} color="#ffffff" />
        <CloudScroll className={cn(d, "bottom-8 left-6 w-28 -scale-x-100 opacity-30 sm:w-36")} color="#ffffff" />
        <Lotus className={cn(d, "qs-float-slow bottom-5 right-6 w-16 sm:w-24")} />
      </>
    );
  return glow;
}

function Contact({ s, theme }: { s: Extract<Slide, { kind: "contact" }>; theme: QuoteTheme }) {
  const digits = s.salePhone.replace(/\D/g, "");
  return (
    <Box className="qs-end flex flex-col">
      <EndDecor theme={theme} />
      <div className="relative flex flex-1 flex-col justify-between gap-8 p-6 pb-20 sm:p-10 sm:pb-24 print:p-[14mm] print:pb-[20mm]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="qs-rv h-10 w-auto self-start drop-shadow-[0_2px_6px_rgba(120,20,20,0.3)] sm:h-14" />
        <div className="qs-rv" style={{ ["--d" as string]: "120ms" }}>
          <p className="qs-script qs-s-lg !text-white/95">Cảm ơn Quý khách</p>
          <h2 className="qs-title qs-title-light qs-h-xl">đã tin chọn VivaTrip!</h2>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/85">Chúng tôi sẵn sàng điều chỉnh chương trình theo mong muốn của đoàn. Liên hệ ngay để giữ chỗ.</p>
        </div>
        <div className="qs-rv grid gap-4 sm:grid-cols-2 print:grid-cols-2" style={{ ["--d" as string]: "240ms" }}>
          <div className="rounded-[20px] bg-white/10 p-4 ring-1 ring-white/30 backdrop-blur-md">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/75">Người phụ trách</p>
            <p className="text-[20px] font-bold">{s.saleName || "VivaTrip"}</p>
            {digits ? (
              <div className="mt-2 flex flex-wrap gap-2 text-[13.5px] font-bold">
                <a href={`tel:${digits}`} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5" style={{ color: "var(--qs-accent)" }}>
                  <Phone className="h-4 w-4" /> {s.salePhone}
                </a>
                <a href={`https://zalo.me/${digits}`} className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 print:hidden">
                  <MessageCircle className="h-4 w-4" /> Zalo
                </a>
              </div>
            ) : (
              <p className="mt-1 text-[14px]">{COMPANY.hotline}</p>
            )}
          </div>
          <div className="text-[12.5px] leading-relaxed text-white/85">
            <p className="font-bold text-white">{COMPANY.name}</p>
            <p>{COMPANY.address}</p>
            <p>{COMPANY.hotline}</p>
            <p className="inline-flex flex-wrap items-center gap-1">
              <Mail className="h-3.5 w-3.5" /> {COMPANY.email} · {COMPANY.website}
            </p>
          </div>
        </div>
      </div>
    </Box>
  );
}
