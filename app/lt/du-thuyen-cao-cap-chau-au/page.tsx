import type { Metadata } from "next";
import { Check, MapPin, Moon, X } from "lucide-react";
import { DepartureMonths } from "@/components/luxury/departure-months";
import { PriceNote, Shell, ZALO } from "@/components/luxury/parts";
import { getAlaska } from "@/lib/alaska-tour";
import { getEuropa } from "@/lib/europa-tour";
import { ALASKA_PATH, EUROPA_PATH, GROUP_PATH, lowest, todayVN, upcoming, type Departure } from "@/lib/europa-tour-core";
import { IMG, cityOf, flightOf, vndK, type CruiseImage } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";

const TITLE = "Du thuyền cao cấp Châu Âu và Mỹ – Canada 2027 – VivaTrip";
const DESC = "Chọn 1 trong 2 hành trình: MSC World Europa đi Tây Ban Nha – Pháp – Ý – Malta, hoặc Royal Princess ngắm sông băng Alaska. Xem ngày khởi hành và giá từng tour.";
export const revalidate = 300;
// Link gửi riêng cho khách: không cho Google tìm, không nối sang trang tàu cao cấp.
export const metadata: Metadata = {
  title: TITLE, description: DESC, robots: { index: false, follow: false },
  openGraph: { title: TITLE, description: DESC, url: `https://baogia.vivatrip.vn${GROUP_PATH}`, type: "website", locale: "vi_VN", images: [{ url: "https://baogia.vivatrip.vn/tau/msc-world-europa/bia.jpg" }] },
};

interface Trip {
  id: string; href: string; img: string; alt: string; inset?: CruiseImage; area: string; ship: string; name: string; duration: string; from: string; route: string[];
  low: number | null; fly: { text: string; ok: boolean }; deps: Departure[]; std: number | null; tripDays: number; cabin: string; priceHref?: string;
}

export default async function EuropeCruises() {
  const [eu, al] = await Promise.all([getEuropa(), getAlaska()]);
  const euDeps = upcoming(eu.departures, todayVN());
  const { o } = al;
  const trips: Trip[] = [
    {
      id: "chau-au", href: EUROPA_PATH, img: "/tau/msc-world-europa/bia.jpg", alt: "Du thuyền MSC World Europa", area: "Châu Âu", ship: "MSC World Europa", name: "Tây Ban Nha – Pháp – Ý – Malta",
      duration: "10 ngày 9 đêm", from: "TP.HCM", route: ["Barcelona", "Marseille", "Genoa", "Rome", "Palermo", "Valletta"],
      low: lowest(eu, euDeps), fly: { text: "Chưa gồm vé máy bay, visa, tham quan trên bờ", ok: false }, deps: euDeps, std: eu.std, tripDays: 10, cabin: "Phòng tiêu chuẩn",
    },
    {
      id: "my-canada", href: ALASKA_PATH, img: o.cover.src, alt: o.cover.alt, inset: IMG.rpDeck, area: "Mỹ – Canada", ship: o.ship, name: o.name,
      duration: o.duration, from: cityOf(o), route: o.route.filter((x, i, a) => x !== "Việt Nam" && a.indexOf(x) === i),
      low: al.low, fly: flightOf(o), deps: al.deps, std: null, tripDays: o.days.length, cabin: o.cabins[0].name, priceHref: ALASKA_PATH,
    },
  ];
  return (
    <Shell nguonAnh={false}>
      <header className="bg-sea px-4 pb-24 pt-5 text-white sm:px-6 sm:pb-32 sm:pt-8">
        <div className="mx-auto max-w-6xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-10 w-auto sm:h-12" />
          <h1 className="lx-serif mt-7 max-w-3xl text-[34px] font-bold leading-[1.14] sm:mt-10 sm:text-[52px]">Du thuyền cao cấp Châu Âu và Mỹ{"\u00a0"}–{"\u00a0"}Canada</h1>
          <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-white/90">Có 2 hành trình để bạn chọn. Bấm vào tháng để xem ngày khởi hành.</p>
        </div>
      </header>
      <main className="px-4 pb-14 sm:px-6 sm:pb-20">
        <div className="mx-auto -mt-16 grid max-w-6xl items-start gap-6 sm:-mt-24 lg:grid-cols-2">
          {trips.map((t) => (
            <article key={t.id} id={t.id} className="scroll-mt-6 overflow-hidden rounded-3xl bg-white shadow-[0_22px_50px_-22px_rgba(11,42,69,0.55)]">
              <a href={t.href} className="relative block aspect-[16/10] overflow-hidden bg-sea">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.img} alt={t.alt} className="h-full w-full object-cover" />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,42,69,0)_45%,rgba(11,42,69,.92)_100%)]" />
                <span className="absolute inset-x-0 bottom-0 px-5 pb-4 text-white"><span className="lx-script block text-[28px] leading-none text-[#ffd2b0]">{t.area}</span><b className="lx-serif mt-1 block text-[28px] leading-tight">{t.ship}</b></span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {t.inset && <img src={t.inset.src} alt={t.inset.alt} className="absolute bottom-4 right-4 h-[78px] w-[112px] rounded-2xl border-[3px] border-white object-cover sm:h-[100px] sm:w-[144px]" />}
              </a>
              <div className="p-5 sm:p-6">
                <h2 className="lx-serif text-[23px] font-bold leading-snug text-sea lg:min-h-[2.75em] xl:min-h-0">{t.name}</h2>
                <ul className="mt-3 space-y-1.5 text-[15px] text-ink">
                  <li className="flex gap-2"><Moon className="mt-1 h-4 w-4 shrink-0 text-teal" /><span><b>{t.duration}</b>, từ {t.from}</span></li>
                  <li className="flex gap-2"><MapPin className="mt-1 h-4 w-4 shrink-0 text-teal" />{t.route.join(", ")}</li>
                </ul>
                <div className="mt-4 rounded-2xl bg-sea p-4 text-white">
                  <p className="flex flex-wrap items-baseline gap-x-1.5">{t.low && <span className="text-[14px]">Giá từ</span>}<b className="lx-serif text-[29px] leading-tight">{t.low ? vndK(t.low) : "Liên hệ báo giá"}</b>{t.low && <span className="text-[15px] font-semibold">/người</span>}</p>
                  <p className={cn("mt-1 flex gap-1.5 text-[14.5px] font-bold leading-snug", t.fly.ok ? "text-[#8fe3b4]" : "text-[#ffc38a]")}>{t.fly.ok ? <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={3} /> : <X className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={3} />}{t.fly.text}</p>
                  <a href={t.href} className="mt-3.5 flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-teal to-coral text-[15px] font-bold text-white">Xem lịch trình</a>
                </div>
                <h3 className="lx-serif mt-6 text-[21px] font-bold text-ink">Lịch khởi hành</h3>
                {t.deps.length ? <DepartureMonths compact deps={t.deps} std={t.std} zalo={ZALO} tripDays={t.tripDays} cabin={t.cabin} priceHref={t.priceHref} /> : <p className="mt-2 text-[15px] text-ink-muted">Ngày khởi hành đang cập nhật, bạn nhắn Zalo để VivaTrip báo lịch nhé.</p>}
              </div>
            </article>
          ))}
        </div>
        <div className="mx-auto mt-10 max-w-3xl"><PriceNote /></div>
      </main>
    </Shell>
  );
}
