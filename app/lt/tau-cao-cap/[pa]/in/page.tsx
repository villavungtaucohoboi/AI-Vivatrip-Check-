import { notFound } from "next/navigation";
import { Anchor, CalendarDays, Check, MapPin, Moon, Phone, Plane, X } from "lucide-react";
import { HOTLINE_TEXT, TEL, ZALO } from "@/components/luxury/parts";
import { shipInset } from "@/components/luxury/tour-card";
import { slideFontVars } from "@/components/quote/slide-fonts";
import { R2_PUBLIC_URL } from "@/lib/img-url";
import { POLICY, cityOf, flightOf, vndK, type CruiseImage } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";
import { load, schedule, type P } from "../load";

export const metadata = { title: "Lịch trình du thuyền – VivaTrip", robots: { index: false, follow: false } };

const CSS = `
@page { size: 540px 960px; margin: 0; }
@page bia { size: 540px 960px; margin: 0; background: #0B2A45; }
@page trang { size: 540px 960px; margin: 38px 36px 54px;
  @bottom-left { content: "VivaTrip · Hotline ${HOTLINE_TEXT}"; font: 600 14px sans-serif; color: #4F5953; }
  @bottom-right { content: counter(page) " / " counter(pages); font: 600 14px sans-serif; color: #4F5953; } }
.pdf-bia { page: bia; width: 540px; height: 960px; overflow: hidden; break-after: page; }
.pdf-trang { page: trang; width: 468px; }
.pdf-khoi { break-inside: avoid; }
.pdf * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
html, body { padding: 0 !important; min-height: 0 !important; background: #fff !important; }
body > section, [data-sonner-toaster] { display: none !important; }
`;
// eslint-disable-next-line @next/next/no-img-element
const Pic = ({ i, className }: { i: CruiseImage; className?: string }) => <img data-photo src={i.src} alt={i.alt} className={cn("block h-full w-full object-cover", className)} />;
const Title = ({ children }: { children: React.ReactNode }) => <h2 className="lx-serif pt-2 text-[31px] font-bold leading-tight text-sea">{children}</h2>;
const Lines = ({ items, ok }: { items: string[]; ok: boolean }) => (
  <ul className="mt-3 space-y-2.5">
    {items.map((x) => (
      <li key={x} className="pdf-khoi flex gap-2.5 text-[18.5px] leading-snug">
        {ok ? <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#1a7a45]" strokeWidth={3} /> : <X className="mt-0.5 h-5 w-5 shrink-0 text-[#a34a00]" strokeWidth={3} />}
        <span>{x}</span>
      </li>
    ))}
  </ul>
);

/** Ảnh bìa Admin tải lên nằm ở kho ảnh khác tên miền: nhúng thẳng vào trang để nén lại được */
async function embed(i: CruiseImage): Promise<CruiseImage> {
  if (!i.src.startsWith(`${R2_PUBLIC_URL}/`)) return i;
  const res = await fetch(i.src, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!res?.ok) return i;
  return { ...i, src: `data:${res.headers.get("content-type") ?? "image/webp"};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}` };
}

/** Bản in PDF của lịch trình (khách không mở trực tiếp trang này, xem ../pdf) */
export default async function CruisePrint(p: P) {
  const r = await load(p);
  if (!r) notFound();
  const { o, t } = r;
  const { when, dayLabel, extra } = schedule(r);
  const month = t && Number(t.month.slice(5));
  const fly = flightOf(o);
  const policy = o.policy ?? POLICY;
  const cover = await embed(o.cover);
  const inset = shipInset(o);
  const online = `https://baogia.vivatrip.vn/tau-cao-cap/${o.slug}${month ? `?thang=${month}` : ""}`;
  return (
    <div className={cn(slideFontVars, "pdf lx bg-white text-ink")}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="pdf-bia relative flex flex-col bg-sea text-white">
        <div className="relative h-[470px] w-full shrink-0">
          <Pic i={cover} />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,24,42,.55)_0%,rgba(6,24,42,0)_30%,rgba(11,42,69,0)_60%,#0B2A45_100%)]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="absolute left-9 top-8 h-12 w-auto" />
          {inset && <div className="absolute bottom-5 right-9 h-[104px] w-[150px] overflow-hidden rounded-2xl border-4 border-white"><Pic i={inset} /></div>}
        </div>
        <div className="flex flex-1 flex-col px-9 pb-9">
          <p className="lx-script text-[32px] leading-none text-[#ffd2b0]">Du thuyền 5 sao</p>
          <p className="lx-serif mt-1 text-[42px] font-bold leading-tight">{o.ship}</p>
          <h1 className="mt-2 text-[23px] font-bold leading-snug">{o.name}</h1>
          <ul className="mt-4 space-y-2.5 text-[20px] leading-snug">
            <li className="flex gap-2.5"><Moon className="mt-0.5 h-5 w-5 shrink-0 text-[#ffb27a]" /><b>{o.duration}</b></li>
            <li className="flex gap-2.5"><CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-[#ffb27a]" /><span>{t?.dates.length ? "" : "Ngày đi: "}{when}{extra && <span className="block text-[16px] text-white/85">{extra}</span>}</span></li>
            <li className="flex gap-2.5"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#ffb27a]" />Khởi hành từ {cityOf(o)}</li>
          </ul>
          <div className="mt-auto flex items-end justify-between gap-3 border-t border-white/25 pt-4">
            <p className="text-[16px] leading-snug text-white/90">
              {t?.price ? (t.ref ? "Giá tham khảo từ" : "Giá từ") : "Giá tour"}
              <b className="lx-serif block text-[36px] leading-tight text-white">{t?.price ? vndK(t.price) : "Liên hệ"}</b>
            </p>
            <p className={cn("max-w-[170px] text-right text-[16px] font-bold leading-snug", fly.ok ? "text-[#8fe3b4]" : "text-[#ffc38a]")}>{fly.text}</p>
          </div>
        </div>
      </section>

      <main className="pdf-trang">
        <div data-vua>
        <Title>Hải trình</Title>
        <p className="mt-3 flex gap-3 rounded-2xl bg-sea-light px-4 py-3.5 text-[19.5px] font-semibold leading-relaxed text-sea"><Anchor className="mt-1 h-5 w-5 shrink-0 text-sea-mid" /><span>{o.route.join(" → ")}</span></p>
        <p className="mt-3 flex gap-3 px-4 text-[18.5px] leading-snug"><Plane className="h-5 w-5 shrink-0 text-teal" /><span><b>{o.air}</b>. {o.start}</span></p>

        <p className="mt-3 px-4 text-[18.5px] leading-snug"><b>{o.city ? "Tàu ghé, khách tự do tham quan" : "Điểm tham quan"}:</b> {o.sights.join(", ")}.</p>

        <section className="pdf-khoi mt-7">
          <Title>{o.city ? "Giá vé tàu" : "Giá trọn gói"}{month && t?.price ? `, tháng ${month}` : ""}</Title>
          <div className="mt-3 overflow-hidden rounded-2xl border-2 border-sea">
            {o.cabins.map((c, i) => (
              <div key={c.name} className={cn("flex items-center justify-between gap-3 px-4 py-2.5", i > 0 && "border-t border-[#c9d8e0]", i % 2 === 0 && "bg-sea-light")}>
                <p className="text-[18px] font-bold leading-snug">{c.name}<span className="block text-[15.5px] font-normal text-ink-muted">{c.note}</span>{c.single && <span className="block text-[16.5px] font-normal text-ink-muted">Ở một mình, thêm {vndK(c.single)}</span>}</p>
                <b className="lx-serif shrink-0 text-[24px] text-teal-dark">{c.price ? vndK(c.price) : "Liên hệ"}</b>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[17px] text-ink-muted">Giá mỗi khách, ở 2 khách/cabin. {fly.text}.</p>
          {o.priceNotes.length > 0 && <ul className="mt-2 space-y-1 text-[17px] leading-snug text-ink-muted">{o.priceNotes.map((x) => <li key={x}>• {x}</li>)}</ul>}
          <p className="mt-3 rounded-2xl bg-sand-light px-4 py-2.5 text-[17px] leading-normal"><b>Giá không cố định</b>, tăng giảm theo số cabin còn trống, ngày đi và giá vé máy bay. Bạn kiểm tra lại với chuyên viên VivaTrip trước khi chốt nhé.</p>
        </section>

        </div>
        {/* Mỗi ngày gọn trong 1 trang: ../pdf thu nhỏ ảnh (data-co) khi ngày đó nhiều chữ */}
        <div className="break-before-page" />
        {o.days.map((d, i) => {
          const big = d.images.find((x) => !x.small);
          const rest = d.images.filter((x) => x !== big).slice(0, 3);
          return (
            <section key={i} data-ngay className={cn("pdf-khoi", i > 0 && "pt-6")}>
              <div className="pdf-khoi">
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-sea px-4 py-3 text-white">
                  <h3 className="text-[20px] font-bold leading-snug"><span className="lx-script mr-2 text-[27px] leading-none text-[#ffd2b0]">Ngày {i + 1}</span>{d.title}</h3>
                  {dayLabel(i) && <b className="shrink-0 text-[17px]">{dayLabel(i)}</b>}
                </div>
                {big && <div data-co className="mt-3 h-[262px] overflow-hidden rounded-2xl"><Pic i={big} /></div>}
                {rest.length > 0 && <div className={cn("mt-2.5 grid gap-2.5", rest.length === 3 ? "grid-cols-3" : "grid-cols-2")}>{rest.map((x) => <div key={x.src} data-co className={cn("overflow-hidden rounded-xl", rest.length === 1 && "col-span-2", rest.length === 3 ? "h-[108px]" : "h-[150px]")}><Pic i={x} /></div>)}</div>}
                <p className="mt-3 text-[18px] font-semibold text-[#8a4a12]">Bữa ăn: {d.meals}</p>
              </div>
              <ul className="mt-2.5 space-y-2.5">
                {d.items.map((x) => (
                  <li key={x.d} className="pdf-khoi flex gap-3 text-[19.5px] leading-[1.42]"><i className="mt-[10px] h-2 w-2 shrink-0 rounded-full bg-teal" /><span>{x.t && <b className="mr-1.5 text-teal-dark">{x.t}</b>}{x.d}</span></li>
                ))}
              </ul>
            </section>
          );
        })}

        <section className="pdf-khoi mt-9"><Title>Giá đã gồm</Title><Lines items={o.includes} ok /></section>
        <section className="pdf-khoi mt-8"><Title>Chưa gồm</Title><Lines items={o.excludes} ok={false} /><p className="pdf-khoi mt-4 rounded-2xl bg-teal-light px-4 py-3 text-[18px] leading-relaxed">{o.visa}</p></section>
        {([["Đặt chỗ và thanh toán", policy.book], ["Quy định huỷ", policy.cancel], ["Giấy tờ và lưu ý", policy.papers]] as const).map(([h, l]) => (
          <section key={h} className="pdf-khoi mt-7">
            <h2 className="text-[23px] font-bold text-sea">{h}</h2>
            <ul className="mt-2 space-y-2 text-[18px] leading-snug">{l.map((x) => <li key={x} className="flex gap-2.5"><i className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sea-mid" />{x}</li>)}</ul>
          </section>
        ))}
        <section className="pdf-khoi mt-9 rounded-3xl bg-sea p-6 text-white">
          <p className="lx-serif text-[27px] font-bold leading-tight">Hỏi giá và giữ chỗ</p>
          <a href={TEL} className="mt-4 flex h-14 items-center justify-center gap-2.5 rounded-full bg-teal text-[20px] font-bold text-white"><Phone className="h-5 w-5" /> Gọi {HOTLINE_TEXT}</a>
          <a href={ZALO} className="mt-3 flex h-14 items-center justify-center rounded-full bg-[#0068FF] text-[20px] font-bold text-white">Nhắn Zalo</a>
          <a href={online} className="mt-3 flex h-14 items-center justify-center rounded-full bg-white text-[18px] font-bold text-sea">Xem bản đầy đủ trên web</a>
          <p className="mt-4 text-[15px] leading-relaxed text-white/85">Công ty Cổ phần Xây dựng và Du lịch Viva<br />71 Trần Đăng Ninh, Hà Đông, Hà Nội · vivatrip.vn</p>
        </section>
      </main>
    </div>
  );
}
