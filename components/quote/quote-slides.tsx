// BÁO GIÁ DẠNG SLIDE (trình chiếu) — trang khách /bg/<mã> khi báo giá có lịch trình / bộ ảnh.
// Không dùng hook → render ở server (không gửi dữ liệu báo giá xuống trình duyệt). Không thư viện nặng:
// điện thoại = các slide xếp dọc (cuộn bắt dính), màn hình lớn = khung 16:9, In / Tải PDF = mỗi slide 1 trang A4 ngang.
import { CalendarDays, Check, CheckCircle2, Mail, MapPin, MessageCircle, Moon, Phone, Sun, Sunrise, Users, Utensils, XCircle } from "lucide-react";
import { buildSlides, dayLabel, type Slide } from "@/lib/quote-slides";
import { thumbOf } from "@/lib/img-url";
import { COMPANY, type Quote, type QuoteInput } from "@/lib/quote-types";
import { vnd } from "@/lib/tour-utils";
import { cn } from "@/lib/utils";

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

export function QuoteSlides({ quote }: { quote: DeckQuote }) {
  const slides = buildSlides(quote);
  return (
    <div className="qs-deck mx-auto flex w-full max-w-[1120px] flex-col gap-4 sm:gap-6 print:max-w-none print:gap-0">
      <style>{PRINT_CSS}</style>
      {slides.map((s, i) => (
        <SlideView key={i} s={s} n={i + 1} total={slides.length} q={quote} />
      ))}
    </div>
  );
}

function SlideView({ s, n, total, q }: { s: Slide; n: number; total: number; q: DeckQuote }) {
  switch (s.kind) {
    case "cover":
      return <Cover s={s} />;
    case "overview":
      return <Overview s={s} n={n} total={total} />;
    case "day":
      return <Day s={s} n={n} total={total} />;
    case "option":
      return <OptionSlide s={s} n={n} total={total} />;
    case "compare":
      return <Compare s={s} n={n} total={total} />;
    case "price":
      return <Price s={s} n={n} total={total} vatRate={q.vat_rate} />;
    case "terms":
      return <Terms s={s} n={n} total={total} />;
    case "contact":
      return <Contact s={s} />;
  }
}

// ------------------------------------------------------------------ khung

function Box({ children, className, fixed = true, flow = false }: { children: React.ReactNode; className?: string; fixed?: boolean; flow?: boolean }) {
  return (
    <section
      className={cn(
        "qs-slide relative w-full overflow-hidden bg-white text-ink shadow-card sm:rounded-[28px] print:w-[297mm] print:rounded-none print:shadow-none",
        fixed ? "lg:min-h-[600px] print:h-[210mm]" : "lg:min-h-[600px] print:min-h-[210mm]",
        flow && "qs-flow",
        className
      )}
    >
      {children}
    </section>
  );
}

function Counter({ n, total, light }: { n: number; total: number; light?: boolean }) {
  return <span className={cn("absolute right-4 top-4 z-10 rounded-full px-2 py-0.5 text-[10.5px] font-bold tabular-nums print:hidden", light ? "bg-black/30 text-white" : "bg-paper-dim text-ink-muted")}>{n}/{total}</span>;
}

function Kicker({ children }: { children: React.ReactNode }) {
  return <p className="text-[11.5px] font-extrabold uppercase tracking-[0.18em] text-teal">{children}</p>;
}

function Img({ src, alt, className, small, eager }: { src: string; alt: string; className?: string; small?: boolean; eager?: boolean }) {
  if (!src) return <div className={cn("bg-gradient-to-br from-sand-light via-teal-light to-sand-light", className)} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={small ? thumbOf(src) : src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={cn("object-cover", className)} />;
}

const stripDayPrefix = (t: string) => t.replace(/^ngày\s*\d+\s*[:\-–·.]\s*/i, "").trim() || t;

// ------------------------------------------------------------------ slide

function Cover({ s }: { s: Extract<Slide, { kind: "cover" }> }) {
  const dur = s.nights ? `${s.nights + 1} ngày ${s.nights} đêm` : "";
  return (
    <Box className="flex min-h-[86svh] flex-col bg-ink text-white lg:min-h-[620px]">
      {s.hero ? <Img src={s.hero} alt={s.title} eager className="absolute inset-0 h-full w-full" /> : <div className="absolute inset-0 bg-gradient-to-br from-teal via-teal-dark to-sand-dark" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20" />
      <div className="relative flex flex-1 flex-col justify-between p-6 sm:p-10 print:p-[14mm]">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-2xl bg-white/95 px-3 py-2 shadow-float">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/vivatrip-logo.png" alt="VivaTrip" className="h-7 w-auto sm:h-9" />
          </span>
          <span className="text-right text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/80">
            Báo giá chương trình
            {s.number ? <span className="block tracking-normal text-white/60">Số {s.number}</span> : null}
          </span>
        </div>
        <div className="pt-24">
          {s.customer && (
            <p className="mb-2 text-[13px] text-white/85">
              Kính gửi: <b className="text-white">{s.customer}</b>
            </p>
          )}
          <h1 className="max-w-4xl font-display text-[34px] font-bold leading-[1.1] drop-shadow sm:text-[52px] print:text-[46px]">{s.title}</h1>
          {s.tagline && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/90 sm:text-[18px]">{s.tagline}</p>}
          <div className="mt-5 flex flex-wrap gap-2 text-[13px] font-bold">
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
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/30 backdrop-blur">{children}</span>;
}

function Overview({ s, n, total }: { s: Extract<Slide, { kind: "overview" }>; n: number; total: number }) {
  const two = s.days.length > 4;
  return (
    <Box className="bg-paper">
      <Counter n={n} total={total} />
      <div className="flex h-full flex-col p-6 sm:p-10 print:p-[14mm]">
        <Kicker>Tổng quan</Kicker>
        <h2 className="mt-1 font-display text-[26px] font-bold sm:text-[34px]">Hành trình {s.days.length} ngày</h2>
        <ol className={cn("mt-6 grid gap-x-8 gap-y-4", two && "lg:grid-cols-2 print:grid-cols-2")}>
          {s.days.map((d) => (
            <li key={d.n} className="flex gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal font-display text-[17px] font-bold text-white">{d.n}</span>
              <div className="min-w-0">
                <p className="text-[11.5px] font-semibold text-ink-muted">{dayLabel(d.date)}</p>
                <p className="font-bold leading-snug">{stripDayPrefix(d.title)}</p>
                {d.places.length > 0 && <p className="mt-0.5 text-[12.5px] text-ink-muted">{d.places.join(" · ")}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Box>
  );
}

function Day({ s, n, total }: { s: Extract<Slide, { kind: "day" }>; n: number; total: number }) {
  const d = s.day;
  const parts = [
    { label: "Sáng", text: d.morning, icon: Sunrise },
    { label: "Chiều", text: d.afternoon, icon: Sun },
    { label: "Tối", text: d.evening, icon: Moon },
  ].filter((p) => p.text);
  return (
    <Box className="lg:grid lg:grid-cols-[1.05fr_1fr] print:grid print:grid-cols-[1.05fr_1fr]">
      <Counter n={n} total={total} light />
      <DayImages images={s.images} alt={d.places[0] || d.title} />
      <div className="flex min-h-0 flex-col p-5 sm:p-8 print:p-[10mm]">
        <Kicker>
          Ngày {s.n}
          {d.date ? ` · ${dayLabel(d.date)}` : ""}
        </Kicker>
        <h2 className="mt-1 font-display text-[24px] font-bold leading-tight sm:text-[30px]">{stripDayPrefix(d.title)}</h2>
        <ol className="mt-4 space-y-3.5">
          {parts.map(({ label, text, icon: Icon }) => (
            <li key={label} className="flex gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand-light text-sand-dark">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted">{label}</p>
                <p className="whitespace-pre-line text-[14px] leading-relaxed lg:text-[13.5px] print:text-[12px]">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        {(d.meals || d.places.length > 0) && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-4 text-[12px] font-semibold">
            {d.meals && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-light px-2.5 py-1 text-teal-dark">
                <Utensils className="h-3.5 w-3.5" /> {d.meals}
              </span>
            )}
            {d.places.map((p) => (
              <span key={p} className="inline-flex items-center gap-1 rounded-full bg-paper-dim px-2.5 py-1 text-ink">
                <MapPin className="h-3.5 w-3.5 text-teal" /> {p}
              </span>
            ))}
          </div>
        )}
      </div>
    </Box>
  );
}

function DayImages({ images, alt }: { images: string[]; alt: string }) {
  const [a, ...rest] = images;
  const small = rest.slice(0, 2);
  return (
    <div className="relative grid h-64 gap-1 overflow-hidden sm:h-80 lg:h-full print:h-full" style={{ gridTemplateRows: small.length ? "minmax(0,2fr) minmax(0,1fr)" : "minmax(0,1fr)" }}>
      <Img src={a ?? ""} alt={alt} className="h-full min-h-0 w-full" />
      {small.length > 0 && (
        <div className={cn("grid min-h-0 gap-1", small.length === 2 && "grid-cols-2")}>
          {small.map((u) => (
            <Img key={u} src={u} alt={alt} small className="h-full w-full" />
          ))}
        </div>
      )}
    </div>
  );
}

function OptionSlide({ s, n, total }: { s: Extract<Slide, { kind: "option" }>; n: number; total: number }) {
  const o = s.option;
  const [cover, ...more] = s.images;
  const thumbs = more.slice(0, 4);
  return (
    <Box className="lg:grid lg:grid-cols-[1.3fr_1fr] print:grid print:grid-cols-[1.3fr_1fr]">
      <Counter n={n} total={total} light />
      <div className="grid h-72 gap-1 overflow-hidden sm:h-96 lg:h-full print:h-full" style={{ gridTemplateRows: thumbs.length ? "minmax(0,3fr) minmax(0,1fr)" : "minmax(0,1fr)" }}>
        <Img src={cover ?? ""} alt={o.name} className="h-full min-h-0 w-full" />
        {thumbs.length > 0 && (
          <div className="grid min-h-0 gap-1" style={{ gridTemplateColumns: `repeat(${thumbs.length}, minmax(0,1fr))` }}>
            {thumbs.map((u) => (
              <Img key={u} src={u} alt={o.name} small className="h-full w-full" />
            ))}
          </div>
        )}
      </div>
      <div className="flex min-h-0 flex-col p-5 sm:p-8 print:p-[10mm]">
        <div className="flex flex-wrap items-center gap-2">
          <Kicker>
            Phương án {s.index}
            {s.count > 1 ? `/${s.count}` : ""}
          </Kicker>
          {s.best && <span className="rounded-full bg-teal px-2 py-0.5 text-[10.5px] font-bold text-white">Tiết kiệm nhất</span>}
        </div>
        <h2 className="mt-1 font-display text-[26px] font-bold leading-tight sm:text-[32px]">{o.name || `Phương án ${s.index}`}</h2>
        {o.place && (
          <p className="mt-1 flex items-center gap-1 text-[13px] text-ink-muted">
            <MapPin className="h-4 w-4 text-teal" /> {o.place}
          </p>
        )}
        {o.highlights.some(Boolean) && (
          <ul className="mt-4 space-y-2">
            {o.highlights.filter(Boolean).map((h, i) => (
              <li key={i} className="flex gap-2 text-[14px] leading-snug">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> {h}
              </li>
            ))}
          </ul>
        )}
        {s.total > 0 && (
          <div className="mt-auto pt-5">
            <div className="rounded-2xl bg-teal-light px-4 py-3">
              <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-teal-dark">Trọn gói chương trình</p>
              {s.perPax != null ? (
                <>
                  <p className="font-display text-[26px] font-bold leading-tight text-teal-dark tabular-nums">
                    {vnd(s.perPax)}
                    <span className="text-[14px]">/khách</span>
                  </p>
                  <p className="text-[12px] text-ink-muted">Tổng {vnd(s.total)}{s.hasTbd ? " · chưa gồm mục tính theo thực tế" : ""}</p>
                </>
              ) : (
                <p className="font-display text-[26px] font-bold text-teal-dark tabular-nums">{vnd(s.total)}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </Box>
  );
}

function Compare({ s, n, total }: { s: Extract<Slide, { kind: "compare" }>; n: number; total: number }) {
  return (
    <Box className="bg-paper">
      <Counter n={n} total={total} />
      <div className="flex h-full flex-col p-5 sm:p-10 print:p-[12mm]">
        <Kicker>Lựa chọn của Quý khách</Kicker>
        <h2 className="mt-1 font-display text-[26px] font-bold sm:text-[34px]">So sánh phương án</h2>
        <div className={cn("mt-5 grid flex-1 gap-3 sm:gap-4", s.rows.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3")}>
          {s.rows.map((r, i) => (
            <div key={r.id} className={cn("flex flex-col overflow-hidden rounded-2xl bg-white shadow-card", r.best && "ring-2 ring-teal")}>
              <div className="relative">
                <Img src={r.image} alt={r.name} small className="h-32 w-full sm:h-40 print:h-[52mm]" />
                {r.best && <span className="absolute left-2 top-2 rounded-full bg-teal px-2 py-0.5 text-[10.5px] font-bold text-white">Tiết kiệm nhất</span>}
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Phương án {i + 1}</p>
                <p className="font-bold leading-snug">{r.name}</p>
                {r.place && <p className="text-[12px] text-ink-muted">{r.place}</p>}
                <div className="mt-auto pt-3">
                  {r.perPax != null && (
                    <p className="font-display text-[22px] font-bold text-teal-dark tabular-nums">
                      {vnd(r.perPax)}
                      <span className="text-[12px]">/khách</span>
                    </p>
                  )}
                  <p className="text-[12.5px] text-ink-muted tabular-nums">Tổng {vnd(r.total)}</p>
                  {r.hasTbd && <p className="text-[11px] text-ink-muted">Chưa gồm mục tính theo thực tế</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Box>
  );
}

function Price({ s, n, total, vatRate }: { s: Extract<Slide, { kind: "price" }>; n: number; total: number; vatRate: number }) {
  const t = s.totals;
  return (
    <Box fixed={false} flow>
      <Counter n={n} total={total} />
      <div className="p-5 sm:p-8 print:p-[10mm]">
        <Kicker>Chi phí chi tiết{s.count > 1 ? ` · Phương án ${s.index}` : ""}</Kicker>
        <h2 className="mt-1 font-display text-[22px] font-bold leading-tight sm:text-[28px]">{s.option.name || `Phương án ${s.index}`}</h2>
        <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_300px] print:grid-cols-[1fr_72mm]">
          <table className="w-full text-[12.5px] print:text-[10.5px]">
            <thead>
              <tr className="border-b border-border text-[10.5px] uppercase tracking-wider text-ink-muted">
                <th className="py-1.5 pr-2 text-left font-bold">Dịch vụ</th>
                <th className="py-1.5 pr-2 text-left font-bold">Số lượng</th>
                <th className="hidden py-1.5 pr-2 text-right font-bold sm:table-cell print:table-cell">Đơn giá</th>
                <th className="py-1.5 text-right font-bold">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {s.groups.map((g) => (
                <GroupRows key={g.group} g={g} vatRate={vatRate} />
              ))}
            </tbody>
          </table>
          <div className="self-start rounded-2xl bg-paper p-4 text-[13px] tabular-nums lg:sticky lg:top-4">
            <p className="flex justify-between border-b border-border py-1">
              <span className="text-ink-muted">Cộng</span>
              <b>{vnd(t.subtotal)}</b>
            </p>
            {t.vat > 0 && (
              <p className="flex justify-between border-b border-border py-1">
                <span className="text-ink-muted">VAT {vatRate}% (mục có VAT)</span>
                <b>{vnd(t.vat)}</b>
              </p>
            )}
            <div className="mt-2 rounded-xl bg-teal px-3 py-2.5 text-white">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-white/85">Tổng thanh toán</p>
              <p className="font-display text-[24px] font-bold leading-tight">{vnd(t.total)}</p>
              {s.perPax != null && <p className="text-[12.5px] text-white/90">≈ {vnd(s.perPax)}/khách</p>}
            </div>
            {t.hasTbd && <p className="mt-2 text-[11.5px] text-ink-muted">Chưa gồm các mục tính theo thực tế.</p>}
          </div>
        </div>
      </div>
    </Box>
  );
}

function GroupRows({ g, vatRate }: { g: Extract<Slide, { kind: "price" }>["groups"][number]; vatRate: number }) {
  return (
    <>
      <tr className="bg-paper">
        <td colSpan={4} className="px-2 py-1 text-[11.5px] font-bold text-teal-dark">
          {g.group}
        </td>
      </tr>
      {g.lines.map((l) => (
        <tr key={l.id} className="border-b border-border align-top [break-inside:avoid]">
          <td className="py-1.5 pr-2">
            {l.name}
            {l.vat && vatRate > 0 ? <span className="ml-1 text-[10px] text-ink-muted">(+VAT)</span> : null}
            {l.note && <span className="block text-[11px] text-ink-muted">{l.note}</span>}
          </td>
          <td className="py-1.5 pr-2 sm:whitespace-nowrap">{l.qty}</td>
          <td className="hidden whitespace-nowrap py-1.5 pr-2 text-right tabular-nums sm:table-cell print:table-cell">{l.unitPrice != null ? vnd(l.unitPrice) : "—"}</td>
          <td className="whitespace-nowrap py-1.5 text-right font-semibold tabular-nums">{l.amount != null ? vnd(l.amount) : <span className="font-normal text-ink-muted">Theo thực tế</span>}</td>
        </tr>
      ))}
    </>
  );
}

const dmy = (iso: string | null) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");

function Terms({ s, n, total }: { s: Extract<Slide, { kind: "terms" }>; n: number; total: number }) {
  return (
    <Box fixed={false} flow className="bg-paper">
      <Counter n={n} total={total} />
      <div className="p-5 sm:p-10 print:p-[12mm]">
        <Kicker>Điều khoản</Kicker>
        <h2 className="mt-1 font-display text-[26px] font-bold sm:text-[32px]">Dịch vụ & lưu ý</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 print:grid-cols-2">
          {s.included.length > 0 && (
            <div className="rounded-2xl bg-white p-4 shadow-card">
              <p className="mb-2 font-bold text-emerald-700">Giá đã gồm</p>
              <ul className="space-y-1.5 text-[13.5px]">
                {s.included.map((x, i) => (
                  <li key={i} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {x}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {s.excluded.length > 0 && (
            <div className="rounded-2xl bg-white p-4 shadow-card">
              <p className="mb-2 font-bold text-danger">Chưa gồm</p>
              <ul className="space-y-1.5 text-[13.5px]">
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
          <ul className="mt-4 list-disc space-y-1 pl-5 text-[12.5px] text-ink-muted">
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

function Contact({ s }: { s: Extract<Slide, { kind: "contact" }> }) {
  const digits = s.salePhone.replace(/\D/g, "");
  return (
    <Box className="flex flex-col bg-gradient-to-br from-teal via-teal-dark to-[#8f2730] text-white">
      <div className="flex flex-1 flex-col justify-between gap-8 p-6 sm:p-10 print:p-[14mm]">
        <span className="self-start rounded-2xl bg-white px-3 py-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo.png" alt="VivaTrip" className="h-8 w-auto sm:h-10" />
        </span>
        <div>
          <h2 className="font-display text-[30px] font-bold leading-tight sm:text-[44px]">Cảm ơn Quý khách đã tin chọn VivaTrip!</h2>
          <p className="mt-2 max-w-xl text-[15px] text-white/85">Chúng tôi sẵn sàng điều chỉnh chương trình theo mong muốn của đoàn. Liên hệ ngay để giữ chỗ.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 print:grid-cols-2">
          <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/25">
            <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">Người phụ trách</p>
            <p className="text-[19px] font-bold">{s.saleName || "VivaTrip"}</p>
            {digits ? (
              <div className="mt-2 flex flex-wrap gap-2 text-[13.5px] font-bold">
                <a href={`tel:${digits}`} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-teal-dark">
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
            <p className="inline-flex items-center gap-1">
              <Mail className="h-3.5 w-3.5" /> {COMPANY.email} · {COMPANY.website}
            </p>
          </div>
        </div>
      </div>
    </Box>
  );
}
