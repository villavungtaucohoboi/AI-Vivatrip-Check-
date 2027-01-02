import type { Metadata } from "next";
import { Heading, Photo, PriceNote, Shell, ZALO } from "@/components/luxury/parts";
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
  { i: IMG.voyagerSuite, t: "Không gian cao cấp", d: "Sảnh lớn sang trọng, nhà hàng, quầy bar và spa ngay trên tàu." },
  { i: IMG.navPool, t: "Trải nghiệm cùng gia đình", d: "Hồ bơi, máng trượt, khu trẻ em. Ông bà, bố mẹ và các bé đều có chỗ vui chơi." },
  { i: IMG.marinaSunset, t: "Mỗi sáng một thành phố", d: "Một chuyến đi, nhiều điểm đến. Không phải thu dọn hành lý mỗi ngày." },
  { i: IMG.voyagerLobby, t: "Ẩm thực Á – Âu mỗi ngày", d: "Các bữa ăn tiêu chuẩn tại nhà hàng và buffet trên tàu đã nằm trong giá." },
  { i: IMG.gentingShow, t: "Đêm diễn như ở nhà hát", d: "Ca múa nhạc, nhạc kịch, trò chơi và tiệc tối, mỗi đêm một không khí." },
  { i: IMG.snPalm, t: "Thảnh thơi cho người lớn tuổi", d: "Ít phải ngồi xe đường dài. Mệt thì về cabin nghỉ, khoẻ lại ra boong ngắm biển." },
  { i: IMG.navNight, t: "Kỷ niệm cho hai người", d: "Hoàng hôn trên boong, bữa tối diện đồ đẹp, hợp tuần trăng mật và ngày kỷ niệm." },
  { i: IMG.glacier, t: "Cảnh đẹp chỉ thấy từ biển", d: "Sông băng Alaska, vịnh Victoria hay đảo xanh Okinawa hiện ra ngay trước mũi tàu." },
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
        <div className="mx-auto max-w-6xl px-2.5 sm:px-6 sm:pt-8">
          <div className="pt-2.5 grid gap-2.5 sm:mt-6 sm:pt-0 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {tours.map((t) => <TourCard key={t.o.slug} t={t} />)}
          </div>
          <div className="mt-4 [&_p]:!text-[13px] sm:[&_p]:!text-[14.5px]"><PriceNote short /></div>
          <p className="mt-3 rounded-2xl bg-white p-4 text-[13.5px] leading-relaxed text-ink">
            {empty ? `Lịch tàu tháng ${Number(m.slice(5))} đang được cập nhật thêm.` : "Chưa thấy ngày hoặc hành trình phù hợp?"}{" "}
            <a href={ZALO} target="_blank" rel="noopener noreferrer" className="font-bold text-teal-dark underline">Nhắn Zalo</a> để VivaTrip tìm chuyến theo ngày bạn muốn đi.
          </p>
        </div>
      ),
    };
  });
  return (
    <Shell gon>
      <header className="relative isolate flex min-h-[46svh] flex-col overflow-hidden bg-sea text-white sm:min-h-[50vh]">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Photo i={IMG.genting} eager sizes="100vw" className="qs-kenburns object-[62%_60%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,24,42,.5)_0%,rgba(6,24,42,0)_30%,rgba(11,42,69,.35)_58%,rgba(11,42,69,.92)_100%)]" />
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

      <section className="bg-white px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Trên du thuyền" title="Vì sao nên đi bằng tàu" center />
          <div className="mt-8 grid grid-cols-2 gap-x-3.5 gap-y-7 sm:mt-12 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10">
            {ONBOARD.map((x, i) => (
              <div key={x.t} className="qs-rv last:col-span-2 sm:last:col-span-1" style={{ ["--d" as string]: `${(i % 3) * 90}ms` }}>
                <div className="aspect-[4/3] overflow-hidden rounded-2xl sm:rounded-3xl"><Photo i={x.i} sizes="(max-width: 640px) 50vw, 33vw" /></div>
                <h3 className="lx-serif mt-3 text-[17px] font-bold leading-snug text-ink sm:mt-4 sm:text-[21px]">{x.t}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted sm:text-[15px]">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
