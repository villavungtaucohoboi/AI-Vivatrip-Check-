import { notFound } from "next/navigation";
import { HOTLINE_TEXT } from "@/components/luxury/parts";
import { shipInset } from "@/components/luxury/tour-card";
import { slideFontVars } from "@/components/quote/slide-fonts";
import { cityOf, flightOf, vndK } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";
import { load, schedule, type P } from "../load";
import { Pic, embed } from "../in/pic";

export const metadata = { title: "Tóm tắt lịch trình du thuyền – VivaTrip", robots: { index: false, follow: false } };

const CSS = `html, body { padding: 0 !important; min-height: 0 !important; background: #fff !important; } body > section, [data-sonner-toaster] { display: none !important; }`;

/** 1 ảnh tóm tắt gửi Zalo (../anh chụp trang này). Chữ to vì khách xem ngay trong khung chat. */
export default async function CruiseSummary(p: P) {
  const r = await load(p);
  if (!r) notFound();
  const { o, t } = r;
  const { when, dayLabel, extra } = schedule(r);
  const month = t && Number(t.month.slice(5));
  const fly = flightOf(o);
  const cover = await embed(o.cover);
  const inset = shipInset(o);
  return (
    <div data-tomtat className={cn(slideFontVars, "lx w-[540px] bg-white text-ink")}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <header className="bg-sea pb-7 text-white">
        <div className="relative h-[350px]">
          <Pic i={cover} />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,24,42,.5)_0%,rgba(6,24,42,0)_32%,rgba(11,42,69,0)_62%,#0B2A45_100%)]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="absolute left-8 top-7 h-12 w-auto" />
          {inset && <div className="absolute bottom-4 right-8 h-[104px] w-[150px] overflow-hidden rounded-2xl border-4 border-white"><Pic i={inset} /></div>}
        </div>
        <div className="px-8">
          <p className="lx-serif text-[42px] font-bold leading-tight">{o.ship}</p>
          <h1 className="mt-1 text-[24px] font-bold leading-snug">{o.name}</h1>
          <p className="mt-3 text-[21px] leading-snug"><b>{o.duration}</b>, từ {cityOf(o)}</p>
          <p className="mt-1 text-[21px] leading-snug">{t?.dates.length ? "" : "Ngày đi: "}{when}{extra && <span className="block text-[18px] text-white/85">{extra}</span>}</p>
        </div>
      </header>

      <section className="px-8 pt-7">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="lx-serif text-[29px] font-bold leading-tight text-sea">{o.city ? "Giá vé tàu" : "Giá trọn gói"}{month && t?.price ? `, tháng ${month}` : ""}</h2>
        </div>
        <ul className="mt-2">
          {o.cabins.map((c, i) => (
            <li key={c.name} className={cn("flex items-baseline justify-between gap-3 py-2.5", i > 0 && "border-t border-[#c9d8e0]")}>
              <span className="text-[21px] font-semibold leading-snug">{c.name}</span>
              <b className="lx-serif shrink-0 text-[29px] leading-none text-teal-dark">{c.price ? vndK(c.price) : "Liên hệ"}</b>
            </li>
          ))}
        </ul>
        <p className="text-[18px] leading-snug text-ink-muted">Giá mỗi khách, ở 2 khách/cabin. <b className={fly.ok ? "text-[#1a7a45]" : "text-[#a34a00]"}>{fly.text}.</b> Giá thay đổi theo số cabin còn trống.</p>
      </section>

      {/* Hải trình: đường biển nối các ngày với nhau */}
      <section className="mt-8 bg-sea-light px-8 pb-8 pt-7">
        <h2 className="lx-serif text-[29px] font-bold leading-tight text-sea">Đi đâu mỗi ngày</h2>
        <ol className="mt-5">
          {o.days.map((d, i) => {
            const pic = d.images.find((x) => !x.small) ?? d.images[0];
            const last = i === o.days.length - 1;
            return (
              <li key={i} className={cn("relative flex gap-4 pl-8", !last && "pb-5")}>
                {!last && <i className="absolute bottom-[-12px] left-[8px] top-[14px] border-l-[3px] border-dotted border-sea-mid" />}
                <i className="absolute left-0 top-[5px] h-[19px] w-[19px] rounded-full border-[5px] border-sea-mid bg-white" />
                <div className="min-w-0 flex-1">
                  <p className="text-[18px] font-semibold leading-snug text-sea-mid">Ngày {i + 1}{dayLabel(i) && `, ${dayLabel(i)}`}</p>
                  <h3 className="mt-0.5 text-[21px] font-bold leading-snug">{d.title}</h3>
                </div>
                {pic && <div className="h-[92px] w-[138px] shrink-0 overflow-hidden rounded-xl"><Pic i={pic} /></div>}
              </li>
            );
          })}
        </ol>
      </section>

      <footer className="flex items-end justify-between gap-4 bg-sea px-8 py-6 text-white">
        <p className="text-[19px] leading-snug">Gọi hoặc nhắn Zalo<b className="lx-serif block text-[36px] leading-tight">{HOTLINE_TEXT}</b></p>
        <p className="pb-1 text-right text-[17px] leading-snug text-white/90">VivaTrip<br />vivatrip.vn</p>
      </footer>
    </div>
  );
}
