import type { Metadata } from "next";
import { Heading, Photo, Shell, ZALO } from "@/components/luxury/parts";
import { TourCard } from "@/components/luxury/tour-card";
import { MonthTours } from "@/components/luxury/month-tours";
import { IMG, MONTHS } from "@/lib/luxury-cruises";
import { getPlan } from "@/lib/cruise-plan";
import { toursOfMonth } from "@/lib/cruise-plan-core";
import { todayVN } from "@/lib/tour-utils";

export const revalidate = 300;
const title = "Lịch trình tàu cao cấp 2027 – VivaTrip";
const description = "Hành trình du thuyền 5 sao: Singapore – Melaka, Penang – Phuket, Hong Kong – Quảng Châu, Đài Loan – Nhật Bản, Alaska. Chọn tháng đi từ tháng 1 đến tháng 10/2027.";
export const metadata: Metadata = { title, description, robots: { index: false, follow: false }, openGraph: { title, description, siteName: "VivaTrip", images: [{ url: "/tau/genting-melaka_t.webp" }] } };

const ONBOARD = [
  { i: IMG.gentingPool, t: "Khách sạn 5 sao trên biển", d: "Cabin ấm cúng hoặc ban công riêng ngắm biển, ngủ một đêm là tới điểm đến mới." },
  { i: IMG.marinaSunset, t: "Mỗi sáng một thành phố", d: "Singapore hiện đại, Melaka cổ kính, Hong Kong rực rỡ. Không phải thu dọn hành lý mỗi ngày." },
  { i: IMG.voyager2, t: "Ăn uống, giải trí trọn gói", d: "Các bữa ăn tiêu chuẩn, nhà hát, hồ bơi và hoạt động trên tàu đã nằm trong giá." },
];

export default async function LuxuryCruisePage() {
  const { plan, extras } = await getPlan();
  const today = todayVN();
  const months = MONTHS.filter((m) => m >= today.slice(0, 7)).map((m) => {
    const tours = toursOfMonth(m, plan, today, extras);
    const empty = tours.every((t) => !t.dates.length);
    return {
      n: Number(m.slice(5)),
      year: m.slice(0, 4),
      count: tours.length,
      body: (
        <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-8">
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {tours.map((t) => <TourCard key={t.o.slug} t={t} />)}
          </div>
          <p className="mt-6 rounded-2xl bg-teal-light p-4 text-[15px] leading-relaxed text-ink">
            {empty ? `Lịch tàu tháng ${Number(m.slice(5))} đang được cập nhật thêm.` : "Chưa thấy ngày hoặc hành trình phù hợp?"}{" "}
            <a href={ZALO} target="_blank" rel="noopener noreferrer" className="font-bold text-teal-dark underline">Nhắn Zalo</a> để VivaTrip tìm chuyến theo ngày bạn muốn đi.
          </p>
        </div>
      ),
    };
  });
  return (
    <Shell>
      <header className="relative isolate flex min-h-[46svh] flex-col overflow-hidden bg-[#2b1512] text-white sm:min-h-[50vh]">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Photo i={IMG.genting} eager sizes="100vw" className="qs-kenburns object-[62%_60%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(25,10,8,.5)_0%,rgba(25,10,8,0)_30%,rgba(43,21,18,.35)_58%,rgba(43,21,18,.92)_100%)]" />
        </div>
        <div className="mx-auto w-full max-w-6xl px-5 pt-5 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-10 w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,.45)] sm:h-12" />
        </div>
        <div className="mx-auto mt-auto w-full max-w-6xl px-5 pb-12 pt-24 text-center sm:px-6 sm:pb-16">
          <p className="lx-script text-[28px] leading-none drop-shadow sm:text-[42px]">Lịch trình tàu cao cấp</p>
          <h1 className="lx-serif mt-1.5 text-[30px] font-bold leading-[1.12] drop-shadow-lg sm:text-[56px]">Du thuyền 5 sao 2027</h1>
        </div>
      </header>

      <MonthTours months={months} />

      <section className="mt-12 bg-[#fff4ef] px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Trên du thuyền" title="Vì sao nên đi bằng tàu" center />
          <div className="mt-8 grid gap-6 sm:mt-12 sm:grid-cols-3">
            {ONBOARD.map((x, i) => (
              <div key={x.t} className="qs-rv" style={{ ["--d" as string]: `${i * 90}ms` }}>
                <div className="aspect-[4/3] overflow-hidden rounded-3xl"><Photo i={x.i} sizes="(max-width: 640px) 100vw, 33vw" /></div>
                <h3 className="lx-serif mt-4 text-[21px] font-bold text-ink">{x.t}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
