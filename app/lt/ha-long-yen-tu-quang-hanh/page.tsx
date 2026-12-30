import { CalendarDays, MapPin, Moon, Ship, Users } from "lucide-react";
import { Heading, List, Meals, Shell, ZALO } from "@/components/luxury/parts";
import { getSolo } from "@/lib/solo-tour";
import { SOLO_PATH, vnd } from "@/lib/solo-tour-core";
import { cn } from "@/lib/utils";

// Chương trình riêng, chỉ gửi bằng link: không liệt kê ở trang nào, không cho Google tìm. Giá, ngày, số khách: Admin điền ở /admin/gia-ha-long.
export const revalidate = 300; // lỡ kho giá lỗi lúc dựng trang thì 5 phút sau tự đọc lại
const TITLE = "Hạ Long – Yên Tử – Quang Hanh, 6 ngày 5 đêm – VivaTrip";
const DESC = "Tour riêng cao cấp: Legacy Yên Tử, du thuyền đẳng cấp 6 sao trên vịnh Hạ Long và khoáng nóng Quang Hanh.";
export const metadata = {
  title: TITLE, description: DESC, robots: { index: false, follow: false },
  openGraph: { title: TITLE, description: DESC, url: `https://baogia.vivatrip.vn${SOLO_PATH}`, type: "website", locale: "vi_VN", images: [{ url: "https://baogia.vivatrip.vn/tau/ha-long-yen-tu/hoanghon.jpg" }] },
};

const Img = ({ s, a, className, eager }: { s: string; a: string; className?: string; eager?: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/tau/ha-long-yen-tu/${s}.jpg`} alt={a} loading={eager ? "eager" : "lazy"} decoding="async" className={cn("h-full w-full object-cover", className)} />
);
const Note = ({ b, children }: { b: string; children: string }) => <p className="rounded-2xl bg-teal-light p-4 text-[14.5px] leading-relaxed text-ink"><b className="text-teal-dark">{b}</b> {children}</p>;

const HIGHLIGHTS: [string, string, string, string][] = [
  ["legacy", "Hồ bơi và các dãy nhà mái ngói của Legacy Yên Tử giữa rừng núi", "Legacy Yên Tử giữa rừng núi", "Khu nghỉ mang kiến trúc thời Trần ngay dưới chân núi thiêng, có tắm thảo dược và thiền."],
  ["taubay", "Du thuyền Grand Pioneers I nhìn từ trên cao", "Du thuyền đẳng cấp 6 sao", "Hai đêm trên vịnh trong suite lớn nhất tàu, có sân hiên, jacuzzi và quản gia riêng."],
  ["hoanghon", "Hoàng hôn trên vịnh Hạ Long", "Vịnh Hạ Long, Bái Tử Long", "Di sản thế giới với hang động, làng chài nổi và những buổi hoàng hôn trên boong."],
  ["khoang", "Bể khoáng nóng ngoài trời bên thác nước và hàng tre", "Khoáng nóng Quang Hanh", "Nước khoáng mặn tự nhiên, tốt cho sức khỏe: thư giãn cơ bắp, giảm căng thẳng và giúp ngủ ngon."],
];
const DAYS: { title: string; meals: string; img: [string, string]; cap: string; items: [string, string][] }[] = [
  { title: "Hà Nội – Yên Tử", meals: "Trưa, tối", img: ["legacytc", "Toàn cảnh Legacy Yên Tử với sân cỏ, cầu đá và rừng bao quanh"], cap: "Legacy Yên Tử MGallery", items: [["09:00", "Xe riêng đón tại Hà Nội, đi khoảng 120–140 km."], ["12:30", "Ăn trưa tại khu nghỉ dưới chân núi."], ["15:00", "Nhận Presidential Suite, nghỉ ngơi trên ban công nhìn hồ và rừng."], ["16:30", "Tắm thảo dược tại Trung tâm Am Tuệ Tĩnh."], ["18:30", "Ăn tối tại khu nghỉ. Nghỉ đêm tại Legacy Yên Tử MGallery."]] },
  { title: "Yên Tử – Chùa Đồng", meals: "Sáng, trưa, tối", img: ["chuadong", "Chùa Đồng trên đỉnh Yên Tử lúc sáng sớm"], cap: "Chùa Đồng, Yên Tử", items: [["07:30", "Cáp treo lên chùa Hoa Yên, thăm Tháp Huệ Quang và chùa Một Mái."], ["10:00", "Tuyến cáp thứ hai lên khu An Kỳ Sinh, đi bộ dốc khoảng 1 km tới chùa Đồng, đỉnh núi 1.068 m."], ["13:00", "Xuống núi, ăn trưa."], ["16:00", "Thiền hoặc nghỉ bên bể bơi ngoài trời."], ["18:30", "Ăn tối. Nghỉ đêm tại Legacy Yên Tử MGallery."]] },
  { title: "Yên Tử – Hạ Long – Lên du thuyền (dự kiến)", meals: "Sáng, trưa, tối", img: ["vinh", "Vịnh Hạ Long nước xanh ngọc giữa các đảo đá vôi"], cap: "Vịnh Hạ Long", items: [["09:15", "Xe đi cảng Tuần Châu, khoảng 1 giờ."], ["11:15 – 11:45", "Làm thủ tục tại phòng chờ Grand Pioneers, 12:00 ra tàu."], ["13:00 – 14:30", "Ăn trưa buffet."], ["15:00 – 16:30", "Thăm hang Sửng Sốt."], ["17:30 – 18:30", "Lớp nấu ăn và Happy Hour."], ["19:00 – 21:00", "Ăn tối. Nghỉ đêm tại Owner’s Suite (dự kiến)."]] },
  { title: "Vịnh Bái Tử Long – Làng chài Vung Viêng (dự kiến)", meals: "Sáng, trưa, tối", img: ["vungvieng", "Nhà bè mái đỏ của làng chài trên vịnh"], cap: "Làng chài Vung Viêng, điểm dừng dự kiến", items: [["06:00 – 08:00", "Thái cực quyền trên boong, ăn sáng."], ["08:30 – 10:00", "Tàu ngày Explora qua hòn Đầu Người, hang Trống, hang Trinh Nữ."], ["10:00 – 11:30", "Làng chài Vung Viêng bằng thuyền nan hoặc kayak."], ["12:00 – 13:30", "Ăn trưa trên Explora."], ["13:30 – 14:15", "Hang Thiên Cảnh Sơn, tự chọn ra bãi biển hoặc kayak."], ["14:20 – 15:40", "Trà chiều, sau đó về du thuyền."], ["19:00 – 21:00", "Ăn tối theo thực đơn. Nghỉ đêm thứ hai tại Owner’s Suite (dự kiến)."]] },
  { title: "Hang Luồn – Khoáng nóng Quang Hanh", meals: "Sáng, trưa, tối", img: ["villa", "Phòng ngủ giường King, ban công nhìn núi"], cap: "Phòng ngủ, biệt thự 5 phòng ngủ, Hilton Quang Hanh", items: [["07:30 – 08:45", "Ăn sáng nhẹ, thăm hang Luồn (dự kiến)."], ["09:00 – 10:15", "Trả phòng và dùng bữa lửng trên tàu."], ["10:45", "Về bến Tuần Châu, xe đi Quang Hanh."], ["12:30", "Ăn trưa nhẹ tại khu nghỉ."], ["15:00", "Nhận biệt thự, ngâm khoáng nóng tại onsen riêng, thư giãn cơ thể sau hành trình."], ["18:30", "Ăn tối món Nhật tại nhà hàng Genji. Nghỉ đêm tại Hilton Quang Hanh."]] },
  { title: "Quang Hanh – Hà Nội", meals: "Sáng, trưa", img: ["onsen", "Bể onsen lát đá trong sân riêng có hàng tre"], cap: "Onsen riêng của biệt thự 3 phòng ngủ, Hilton Quang Hanh", items: [["07:00", "Ngâm khoáng buổi sáng, ăn sáng."], ["09:30", "Khu onsen chung hoặc liệu trình spa đặt trước."], ["12:00", "Trả phòng, ăn trưa."], ["13:30", "Xe về Hà Nội, khoảng 2,5 giờ."]] },
];
const ROOMS: [string, string, string, string, string, string][] = [
  ["presidential", "Presidential Suite, Legacy Yên Tử", "Presidential Suite", "Legacy Yên Tử MGallery, 2 đêm", "106 m², giường King, phòng khách riêng, ban công lớn nhìn hồ và rừng.", "2–4 khách, xác nhận khi đặt."],
  ["owner", "Phòng khách Owner’s Suite nhìn ra vịnh", "Owner’s Suite", "Du thuyền Grand Pioneers I, 2 đêm (dự kiến)", "350 m² gồm sân hiên riêng khoảng 200 m², hai phòng ngủ, jacuzzi riêng, quản gia.", "Tối đa 4 người lớn và 2 trẻ em."],
  ["villa", "Phòng ngủ biệt thự 5 phòng ngủ, Hilton Quang Hanh", "Biệt thự cao cấp 5 phòng ngủ", "Hilton Quang Hanh Onsen Resort, 1 đêm", "1.250 m², có onsen riêng.", "Tối đa 10 khách."],
];
const ACC: [string, string[]][] = [
  ["Tàu, phòng và lịch chờ xác nhận", ["Tàu Grand Pioneers I, Owner’s Suite và lịch hai đêm: VivaTrip xác nhận với hãng tàu theo ngày bạn chọn.", "Phòng tại Legacy Yên Tử và Hilton Quang Hanh: xác nhận theo ngày và số khách.", "“6 sao” là cách gọi phân khúc cao cấp trên thị trường, không phải xếp hạng chính thức."]],
  ["Đặt chỗ, thanh toán và huỷ", ["Mức cọc, hạn thanh toán và quy định huỷ gửi cùng báo giá chính thức, theo điều kiện của du thuyền và từng khu nghỉ."]],
  ["Giấy tờ và lưu ý", ["Gửi thông tin giấy tờ tuỳ thân ít nhất 24 giờ trước khi lên tàu.", "Báo trước ăn chay, dị ứng và trẻ em đi cùng.", "Đoạn lên chùa Đồng dốc, nên mang giày bám tốt.", "Người mang thai, có bệnh tim mạch hoặc huyết áp nên hỏi bác sĩ trước khi ngâm khoáng nóng."]],
];

export default async function Page() {
  const { price, dates, guests } = await getSolo();
  const facts = [
    { I: MapPin, k: "Khởi hành từ", v: "Hà Nội", s: "Xe riêng đón, dự kiến" },
    { I: CalendarDays, k: "Ngày đi", v: dates || "Theo ngày bạn chọn" },
    { I: Moon, k: "Thời gian", v: "6 ngày 5 đêm" },
    { I: Ship, k: "Du thuyền", v: "Grand Pioneers I", s: "2 đêm, dự kiến" },
    { I: Users, k: "Số khách", v: guests || "Theo yêu cầu" },
  ];
  const amount = price ? vnd(price) : "Liên hệ";
  return (
    <Shell nguonAnh={false}>
      <nav aria-label="Tour đang xem" className="sticky top-0 z-30 border-b border-border bg-white">
        <div className="mx-auto flex min-h-[60px] max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <p className="min-w-0 text-[15.5px] font-bold leading-snug text-ink">Hạ Long – Yên Tử – Quang Hanh<span className="block text-[13.5px] font-medium text-ink-muted"><b className="text-teal-dark">6 ngày 5 đêm</b> · Tour riêng</span></p>
          <a href="#gia" className="flex h-11 shrink-0 items-center rounded-full bg-teal-light px-4 text-[14px] font-bold text-teal-dark">Xem giá</a>
        </div>
      </nav>
      <header className="relative isolate flex flex-col justify-end overflow-hidden bg-sea text-white">
        <div className="absolute inset-x-0 top-0 -z-10 h-[270px] overflow-hidden sm:h-[46vw] sm:max-h-[760px]">
          <Img eager s="tau" a="Du thuyền sáng đèn trên vịnh Hạ Long lúc hoàng hôn" className="object-[34%_50%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,24,42,.4)_0%,rgba(6,24,42,0)_26%,rgba(11,42,69,0)_68%,rgba(11,42,69,1)_100%)]" />
        </div>
        <div className="absolute inset-x-0 top-0 mx-auto w-full max-w-6xl px-5 pt-5 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-10 w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,.45)] sm:h-12" />
        </div>
        <div className="mx-auto w-full max-w-6xl px-5 pb-8 pt-[238px] sm:px-6 sm:pb-10 sm:pt-[min(38vw,630px)]">
          <p className="lx-script text-[29px] leading-none sm:text-[40px]">Du thuyền đẳng cấp 6 sao</p>
          <h1 className="lx-serif mt-2 max-w-4xl text-[34px] font-bold leading-[1.12] drop-shadow-lg sm:text-[52px]">Hạ&nbsp;Long – Yên&nbsp;Tử – Quang&nbsp;Hanh</h1>
          <p className="mt-3 flex flex-wrap gap-2 text-[14.5px] font-bold">
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-ink"><Moon className="h-4 w-4 text-teal" />6 ngày 5 đêm</span>
            {dates && <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-ink"><CalendarDays className="h-4 w-4 text-teal" />{dates}</span>}
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14.5px] font-semibold text-white/95"><MapPin className="h-4 w-4 text-sand" />{["Hà Nội", "Yên Tử", "Hạ Long", "Bái Tử Long", "Quang Hanh", "Hà Nội"].map((r, i) => <span key={i}>{i > 0 && <span className="mr-2 text-white/60">→</span>}{r}</span>)}</p>
          <a href="#gia" className="mt-4 block border-t border-white/25 pt-4">
            <span className="block text-[14.5px] font-semibold text-white/90">Giá trọn gói</span>
            <span className="mt-0.5 flex flex-wrap items-baseline gap-x-2"><b className="lx-serif text-[36px] leading-tight sm:text-[46px]">{amount}</b>{price && <span className="text-[16px] font-semibold">/người</span>}</span>
            <span className="mt-1 block text-[14.5px] font-bold underline underline-offset-4">Xem hạng phòng</span>
          </a>
        </div>
      </header>
      <section className="border-b border-border bg-white px-4 sm:px-6">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-4 py-5 sm:grid-cols-5 sm:py-7">
          {facts.map(({ I, k, v, s }) => <div key={k} className="flex gap-2.5"><I className="mt-0.5 h-5 w-5 shrink-0 text-teal" /><div className="min-w-0"><dt className="text-[13px] text-ink-muted">{k}</dt><dd className="text-[15px] font-bold leading-snug text-ink">{v}{s && <span className="block text-[13px] font-medium text-ink-muted">{s}</span>}</dd></div></div>)}
        </dl>
      </section>
      <div className="mx-auto mt-5 max-w-6xl px-4 sm:px-6"><Note b="Phương án dự kiến, chờ hãng tàu xác nhận.">Tàu Grand Pioneers I, Owner’s Suite và tuyến 2 đêm trên vịnh chưa được chốt. Tàu hoặc hạng suite có thể thay đổi.</Note></div>
      <section className="px-4 pt-12 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Điểm nhấn hành trình" title="Núi thiêng, di sản và khoáng nóng" />
          <div className="mt-6 grid gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-6">
            {HIGHLIGHTS.map(([s, a, t, x]) => <article key={s} className="qs-rv overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-border"><div className="aspect-[16/10] overflow-hidden"><Img s={s} a={a} /></div><div className="p-5 sm:p-6"><h3 className="lx-serif text-[21px] font-bold leading-snug text-ink sm:text-[23px]">{t}</h3><p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{x}</p></div></article>)}
          </div>
        </div>
      </section>
      <section className="px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Từng ngày một" title="Lịch trình chi tiết" />
          <div className="mt-6"><Note b="Ngày 3 đến ngày 5 là dự kiến.">Giờ và điểm dừng theo lịch hãng tàu công bố, có thể đổi theo thời tiết và thủy triều. Tàu, ngày chạy và Owner’s Suite được xác nhận khi đặt chỗ.</Note></div>
          <ol className="mt-8 space-y-12 sm:mt-12 sm:space-y-20">
            {DAYS.map((d, i) => (
              <li key={d.title} className="grid items-center gap-5 sm:grid-cols-2 sm:gap-12">
                <figure className={cn("qs-rv", i % 2 && "sm:order-2")}><div className="aspect-[4/3] overflow-hidden rounded-3xl shadow-[0_18px_50px_-24px_rgba(60,20,15,0.5)]"><Img s={d.img[0]} a={d.img[1]} /></div><figcaption className="mt-2.5 text-[13px] leading-snug text-ink-muted">{d.cap}</figcaption></figure>
                <div className="qs-rv" style={{ ["--d" as string]: "120ms" }}>
                  <p className="lx-script text-[32px] leading-none text-teal sm:text-[38px]">Ngày {i + 1}</p>
                  <h3 className="lx-serif mt-1.5 text-[24px] font-bold leading-snug text-ink sm:text-[30px]">{d.title}</h3>
                  <div className="mt-3"><Meals text={d.meals} /></div>
                  <ul className="mt-4 space-y-3 border-l-2 border-teal-light pl-4">{d.items.map(([h, x]) => <li key={h} className="relative text-[15.5px] leading-relaxed text-ink"><i className="absolute -left-[21px] top-2.5 h-2 w-2 rounded-full bg-teal" /><b className="mr-1.5 whitespace-nowrap text-teal-dark">{h}</b>{x}</li>)}</ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section id="gia" className="scroll-mt-16 bg-[linear-gradient(180deg,#eaf4f8,#fff)] px-4 py-12 sm:px-6 sm:py-20 lg:scroll-mt-24">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Giá trọn gói" title="Hạng phòng cao nhất ở mỗi chặng" center />
          <div className="mt-8 grid gap-5 sm:grid-cols-3 sm:gap-6">
            {ROOMS.map(([s, a, t, w, x, c]) => <article key={t} className="qs-rv overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-border"><div className="aspect-[4/3] overflow-hidden"><Img s={s} a={a} /></div><div className="p-5"><h3 className="lx-serif text-[21px] font-bold leading-snug text-ink">{t}</h3><p className="mt-1 text-[14.5px] font-bold text-ink">{w}</p><p className="mt-2 text-[15px] leading-relaxed text-ink">{x}</p><p className="mt-2 text-[14px] text-ink-muted">{c}</p></div></article>)}
          </div>
          <div className="qs-rv mx-auto mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-br from-teal to-coral p-6 text-white shadow-lg sm:p-7">
            <p className="text-[16px] font-bold">Giá mỗi khách<span className="block text-[14px] font-medium">Trọn gói 6 ngày 5 đêm</span></p>
            <p className="lx-serif text-[32px] font-bold leading-none sm:text-[40px]">{amount}</p>
          </div>
          <p className="mt-4 text-center text-[14.5px] leading-relaxed text-ink-muted">Giá thay đổi theo ngày đi, số khách và hạng phòng. VivaTrip xác nhận giá cuối cùng khi phòng và suite đã được giữ.</p>
        </div>
      </section>
      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 sm:gap-14">
          <div><h2 className="lx-serif mb-4 text-[26px] font-bold text-ink">Giá dự kiến gồm</h2><List ok items={["2 đêm Legacy Yên Tử, 2 đêm du thuyền (dự kiến), 1 đêm Hilton Quang Hanh", "Xe riêng và hướng dẫn viên suốt tuyến", "5 bữa sáng, 6 bữa trưa, 5 bữa tối", "Cáp treo Yên Tử, vé tham quan theo lịch", "Tắm thảo dược tại Yên Tử, onsen tại Quang Hanh"]} /></div>
          <div><h2 className="lx-serif mb-4 text-[26px] font-bold text-ink">Chưa gồm</h2><List items={["Vé máy bay, đêm khách sạn trước và sau tour", "Đồ uống, minibar, chi phí cá nhân", "Spa, trị liệu ngoài chương trình", "Phụ thu lễ, Tết, mùa cao điểm", "Tiền tip"]} /></div>
        </div>
        <div className="mx-auto mt-10 max-w-6xl divide-y divide-border border-y border-border">
          {ACC.map(([t, l]) => (
            <details key={t} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[17px] font-bold text-ink">{t}<span className="text-[24px] font-normal leading-none text-teal transition-transform group-open:rotate-45">+</span></summary>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-ink-muted">{l.map((x) => <li key={x}>{x}</li>)}</ul>
            </details>
          ))}
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-3xl bg-sea p-5 text-white sm:p-7">
          <p className="lx-serif text-[22px] font-bold leading-snug sm:text-[26px]">Bạn quan tâm hành trình này?<span className="mt-1 block font-sans text-[14.5px] font-normal text-white/85">VivaTrip kiểm tra giá và chỗ mới nhất theo ngày bạn chọn.</span></p>
          <a href={ZALO} target="_blank" rel="noopener noreferrer" className="flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-teal to-coral px-6 text-[15px] font-bold text-white sm:w-auto">Hỏi giá và chỗ qua Zalo</a>
        </div>
      </section>
    </Shell>
  );
}
