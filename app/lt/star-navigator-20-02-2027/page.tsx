import { BadgeCheck, CalendarDays, MapPin, Moon, Plane, Ship } from "lucide-react";
import { Heading, List, Meals, PriceNote, Shell, ZALO } from "@/components/luxury/parts";
import { cn } from "@/lib/utils";

const LINK = "https://baogia.vivatrip.vn/star-navigator-20-02-2027";
const TITLE = "Du thuyền Star Navigator 20–27/02/2027, 8 ngày 7 đêm – VivaTrip";
const DESC = "TP.HCM – Đài Bắc – Busan – Sasebo – Okinawa. Giá dự kiến 52.559.000đ/người, gồm vé máy bay, visa và tham quan, chưa chốt. Chỗ và giờ bay chưa xác nhận.";
// Chương trình riêng, chỉ gửi bằng link: không liệt kê hay nối vào trang tàu cao cấp, không cho Google tìm.
export const metadata = {
  title: TITLE, description: DESC, robots: { index: false, follow: false },
  openGraph: { title: TITLE, description: DESC, url: LINK, type: "website", locale: "vi_VN", images: [{ url: "https://baogia.vivatrip.vn/tau/star-navigator-20-02-2027/tau.jpg" }] },
};

type K = "ok" | "dk" | "gy" | "no";
const T: Record<K, [string, string]> = {
  ok: ["Theo lịch hãng", "bg-sea-light text-sea-mid"], dk: ["Dự kiến", "bg-sand-light text-sand-dark"],
  gy: ["Gợi ý", "bg-white text-teal-dark ring-1 ring-inset ring-teal/40"], no: ["Chưa xác nhận", "bg-teal-light text-teal-dark"],
};
const Tag = ({ k }: { k: K }) => <span className={cn("mr-2 inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 align-[1px] text-[12.5px] font-bold", T[k][1])}>{T[k][0]}</span>;
const Img = ({ s, a, className }: { s: string; a: string; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/tau/star-navigator-20-02-2027/${s}.jpg`} alt={a} className={cn("h-full w-full object-cover", className)} />
);
type Day = { d: string; title: string; meals: string; items: [K, string, string?][]; note?: string; img?: [string, string][]; cap?: string };
const DAYS: Day[] = [
  { d: "20/02", title: "TP.HCM – Đài Bắc", meals: "Dự kiến: tối", img: [["daibac", "Toàn cảnh Đài Bắc với tháp Taipei 101"]], cap: "Toàn cảnh Đài Bắc", items: [
    ["dk", "Bay thẳng Vietjet, đến Đào Viên 18:00.", "13:35"], ["dk", "Xe đón về trung tâm Đài Bắc, ăn tối, nhận phòng khách sạn 4 sao."], ["gy", "Nâng khách sạn 5 sao; xe riêng đón gia đình tại sân bay."]],
    note: "20/02 là thứ Bảy, trùng dịp Rằm tháng Giêng. Phòng có thể tăng giá, nên giữ phòng sớm." },
  { d: "21/02", title: "Keelung – Lên du thuyền Star Navigator", meals: "Chưa chốt bữa ăn", img: [["nhamau", "Dãy nhà màu ở cảng cá Zhengbin, Keelung"], ["keelung", "Bờ biển Keelung, Đài Loan"]], cap: "Dãy nhà màu cảng cá Zhengbin (trên), bờ biển Keelung (dưới)", items: [
    ["dk", "Sáng trả phòng, đi Keelung, làm thủ tục lên tàu."], ["gy", "Phố cổ Cửu Phần (Jiufen) buổi sáng, hoặc dãy nhà màu Zhengbin và bờ biển Keelung, gần cảng hơn. Chọn một để không trễ tàu."], ["ok", "Tàu rời Keelung.", "19:00"], ["no", "Giờ mở và đóng quầy thủ tục, nhà ga Đông hay Tây."]],
    note: "Điểm tham quan chỉ chốt sau khi hãng báo giờ đóng quầy." },
  { d: "22/02", title: "Một ngày trọn vẹn trên biển", meals: "Dự kiến: ăn trên tàu", img: [["boongsau", "Hồ bơi boong sau Star Navigator"], ["hoboi", "Hồ bơi chính Star Navigator"], ["sanh", "Sảnh chính Star Navigator"]], cap: "Hồ bơi boong sau, hồ bơi chính và sảnh tàu Star Navigator", items: [
    ["ok", "Tàu chạy trên biển cả ngày, không ghé cảng."], ["dk", "Các bữa tại nhà hàng miễn phí trên tàu, xem biểu diễn, hồ bơi."], ["gy", "Teppanyaki hoặc lẩu hải sản tại nhà hàng tính phí. Nên hỏi chỗ ngay khi lên tàu."], ["gy", "Spa, hoặc nâng lên cabin ban công."]],
    note: "Giá và giờ mở của nhà hàng tính phí, spa chưa có bảng chính thức cho chuyến này." },
  { d: "23/02", title: "Busan, Hàn Quốc", meals: "Dự kiến: ăn trên tàu, bữa trên bờ chưa chốt", img: [["haedong", "Chùa Haedong Yonggungsa bên biển, Busan"], ["gamcheon", "Làng văn hoá Gamcheon, Busan"]], cap: "Chùa Haedong Yonggungsa (trên), làng văn hoá Gamcheon (dưới). Đèn lồng treo theo mùa lễ Phật đản, tháng 2 có thể không có", items: [
    ["ok", "Tàu cập Busan.", "10:00"], ["dk", "Tham quan hướng đông: chùa Haedong Yonggungsa sát biển, rồi khu biển Haeundae."], ["dk", "Hoặc tham quan hướng tây: làng văn hoá Gamcheon, chợ cá Jagalchi, phố Nampo."], ["ok", "Tàu rời Busan.", "20:00"], ["no", "Phép lên bờ Hàn Quốc cho hộ chiếu Việt Nam."]],
    note: "Chương trình đi một trong hai hướng, vì hai hướng ngược nhau và đi cả hai thì mất nhiều giờ ngồi xe." },
  { d: "24/02", title: "Sasebo, Nhật Bản", meals: "Dự kiến: ăn trên tàu, bữa trên bờ chưa chốt", img: [["kuju", "Tàu tham quan giữa vịnh Kujukushima, Sasebo"]], cap: "Vịnh Kujukushima, Sasebo", items: [
    ["ok", "Tàu cập Sasebo.", "07:00"], ["dk", "Ngắm vịnh Kujukushima từ đài quan sát, rồi đi tàu tham quan khoảng 50 phút."], ["gy", "Ăn trưa burger Sasebo hoặc hải sản."], ["ok", "Tàu rời Sasebo.", "16:00"], ["no", "Phép lên bờ Nhật Bản. Giờ chạy tàu tham quan ngày 24/02, tàu có thể nghỉ khi thời tiết xấu."]],
    note: "Không xếp công viên Huis Ten Bosch vì giờ lên bờ ngắn." },
  { d: "25/02", title: "Naha – Okinawa, Nhật Bản", meals: "Dự kiến: ăn trên tàu, bữa trên bờ chưa chốt", img: [["kokusai", "Phố Kokusai Dori, Naha"], ["naminoue", "Cổng đền Naminoue, Naha"], ["umikaji", "Umikaji Terrace trên đảo Senaga nhìn từ trên cao"]], cap: "Phố Kokusai Dori (trên), đền Naminoue và Umikaji Terrace (dưới)", items: [
    ["ok", "Tàu cập Naha.", "15:00"], ["dk", "Đền Naminoue lúc chiều. Quầy bùa của đền đóng khoảng 16:30."], ["dk", "Dạo phố Kokusai Dori."], ["gy", "Ăn tối món Okinawa trên phố Kokusai Dori."], ["gy", "Hoặc ngắm hoàng hôn ở Umikaji Terrace, cần đi xe."], ["ok", "Tàu rời Naha.", "22:00"], ["no", "Phép lên bờ Nhật Bản và cầu cảng tàu cập. Nếu là bến Wakasa thì đi bộ tới đền khoảng 10 phút, tới Kokusai Dori khoảng 20 phút."]],
    note: "Không xếp vào trong thành Shuri vì tàu đến lúc 15:00, quá sát giờ." },
  { d: "26/02", title: "Về Keelung – Đài Bắc", meals: "Dự kiến: tối", img: [["t101", "Tháp Taipei 101, Đài Bắc"]], cap: "Tháp Taipei 101, Đài Bắc", items: [
    ["ok", "Tàu về Keelung, kết thúc hải trình.", "15:00"], ["dk", "Nhập cảnh, xe về Đài Bắc, ăn tối, nghỉ đêm khách sạn 4 sao."], ["gy", "Đài quan sát Taipei 101 buổi tối, nếu thông quan sớm."]],
    note: "Sát kỳ nghỉ dài 27/02 – 01/03 của Đài Loan, phòng và đường có thể căng. Đây là lần nhập cảnh Đài Loan thứ hai." },
  { d: "27/02", title: "Đài Bắc – TP.HCM", meals: "Chưa chốt bữa ăn", img: [["tuongniem", "Nhà tưởng niệm Tưởng Giới Thạch, Đài Bắc"]], cap: "Nhà tưởng niệm Tưởng Giới Thạch, Đài Bắc", items: [
    ["gy", "Sáng thăm Bảo tàng Cố cung Quốc gia, hoặc tắm suối nước nóng riêng tại Beitou."], ["gy", "Hoặc ghé Nhà tưởng niệm Tưởng Giới Thạch trong trung tâm. Cần kiểm tra giờ mở cửa ngày 27/02."], ["dk", "Ra sân bay Đào Viên trước giờ bay khoảng 3 tiếng."], ["dk", "Bay thẳng Vietjet, về TP.HCM 21:25.", "19:00"]] },
];
const ACC: [string, string[]][] = [
  ["Giờ tàu theo hãng", ["21/02 (CN): rời Keelung 19:00", "22/02 (T2): trên biển", "23/02 (T3): Busan 10:00 – 20:00", "24/02 (T4): Sasebo 07:00 – 16:00", "25/02 (T5): Naha 15:00 – 22:00", "26/02 (T6): về Keelung 15:00", "Giờ địa phương tại từng cảng. Hàn Quốc và Nhật Bản đi trước Đài Loan 1 giờ, trước Việt Nam 2 giờ. Đồng hồ trên tàu có thể theo giờ Đài Loan.", "Theo lịch StarCruises công bố, xem ngày 30/12/2026. Hãng có thể đổi lịch mà không báo trước."]],
  ["Đặt chỗ, thanh toán và huỷ", ["Chưa có điều kiện chính thức cho chuyến này. VivaTrip gửi mức cọc, hạn thanh toán và quy định huỷ cùng báo giá chính thức."]],
  ["Giấy tờ và visa", ["Đài Loan: khách nhập cảnh hai lần, ngày 20/02 và 26/02. Giấy tờ phải còn hiệu lực cho cả hai lần. Chưa xác nhận.", "Hàn Quốc và Nhật Bản: cần hãng tàu xác nhận khách Việt Nam được cấp phép lên bờ theo tàu hay phải có visa riêng. Chưa xác nhận.", "Hộ chiếu: hạn tối thiểu theo quy định của hãng và từng nơi đến. Chưa xác nhận."]],
];
const Ask = () => <a href={ZALO} target="_blank" rel="noopener noreferrer" className="flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-teal to-coral px-6 text-[15px] font-bold text-white sm:w-auto">Hỏi giá và chỗ qua Zalo</a>;
export default function Page() {
  const facts = [
    { I: MapPin, k: "Khởi hành từ", v: "TP.HCM", s: "Sân bay Tân Sơn Nhất" },
    { I: CalendarDays, k: "Ngày đi", v: "20/02 – 27/02/2027", s: "Dự kiến" },
    { I: Moon, k: "Thời gian", v: "8 ngày 7 đêm", s: "5 đêm trên tàu, 2 đêm Đài Loan" },
    { I: Ship, k: "Du thuyền", v: "Star Navigator", s: "StarCruises" },
    { I: Plane, k: "Hàng không", v: "Vietjet (dự kiến)", s: "Bay thẳng, chưa giữ chỗ" },
  ];
  return (
    <Shell nguonAnh={false}>
      <p className="bg-sea px-4 py-2.5 text-center text-[13.5px] font-semibold leading-snug text-white">Chương trình dự kiến. <span className="text-[#ffd2b0]">Giá, chỗ và giờ bay chưa xác nhận, chưa có dịch vụ nào được đặt.</span></p>
      <nav aria-label="Tour đang xem" className="sticky top-0 z-30 border-b border-border bg-white">
        <div className="mx-auto flex min-h-[60px] max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <p className="min-w-0 text-[15.5px] font-bold leading-snug text-ink">Đài Loan – Busan – Sasebo – Okinawa<span className="block text-[13.5px] font-medium text-ink-muted"><b className="text-teal-dark">8 ngày 7 đêm</b> · Star Navigator</span></p>
          <a href="#gia" className="flex h-11 shrink-0 items-center rounded-full bg-teal-light px-4 text-[14px] font-bold text-teal-dark">Xem giá</a>
        </div>
      </nav>
      <header className="relative isolate flex flex-col justify-end overflow-hidden bg-sea text-white">
        <div className="absolute inset-x-0 top-0 -z-10 h-[250px] overflow-hidden sm:h-[36vw]">
          <Img s="tau" a="Toàn cảnh du thuyền Star Navigator trên biển" className="object-[58%_60%] sm:object-[50%_56%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,24,42,.35)_0%,rgba(6,24,42,0)_28%,rgba(11,42,69,0)_66%,rgba(11,42,69,1)_100%)]" />
        </div>
        <div className="absolute inset-x-0 top-0 mx-auto w-full max-w-6xl px-5 pt-5 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-10 w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,.45)] sm:h-12" />
        </div>
        <div className="mx-auto w-full max-w-6xl px-5 pb-8 pt-[226px] sm:px-6 sm:pb-10 sm:pt-[29vw]">
          <p className="lx-script text-[29px] leading-none sm:text-[40px]">Du thuyền Star Navigator</p>
          <h1 className="lx-serif mt-2 max-w-4xl text-[34px] font-bold leading-[1.12] drop-shadow-lg sm:text-[52px]">Đài Loan – Hàn Quốc – Nhật Bản</h1>
          <p className="mt-3 flex flex-wrap gap-2 text-[14.5px] font-bold">
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-ink"><Moon className="h-4 w-4 text-teal" />8 ngày 7 đêm</span>
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-ink"><CalendarDays className="h-4 w-4 text-teal" />20/02 – 27/02/2027</span>
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14.5px] font-semibold text-white/95"><MapPin className="h-4 w-4 text-sand" />{["TP.HCM", "Đài Bắc", "Keelung", "Busan", "Sasebo", "Naha", "Keelung", "Đài Bắc", "TP.HCM"].map((r, i) => <span key={i}>{i > 0 && <span className="mr-2 text-white/60">→</span>}{r}</span>)}</p>
          <div className="mt-3.5 flex flex-col gap-3.5 border-t border-white/25 pt-3 sm:mt-5 sm:flex-row sm:items-end sm:justify-between sm:gap-5 sm:pt-5">
            <a href="#gia" className="block w-fit">
              <span className="block text-[14.5px] font-semibold text-white/90">Giá dự kiến, gồm vé máy bay, visa, tham quan</span>
              <span className="mt-0.5 flex flex-wrap items-baseline gap-x-2"><b className="lx-serif text-[36px] leading-tight sm:text-[46px]">52.559.000đ</b><span className="text-[16px] font-semibold">/người</span></span>
              <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[14.5px] font-bold"><span className="text-[#ffc38a]">Chưa chốt giá và chỗ</span><span className="underline underline-offset-4">Xem phạm vi giá</span></span>
            </a>
          </div>
        </div>
      </header>
      <section className="border-b border-border bg-white px-4 sm:px-6">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-4 py-5 sm:grid-cols-5 sm:py-7">
          {facts.map(({ I, k, v, s }) => <div key={k} className="flex gap-2.5"><I className="mt-0.5 h-5 w-5 shrink-0 text-teal" /><div className="min-w-0"><dt className="text-[13px] text-ink-muted">{k}</dt><dd className="text-[15px] font-bold leading-snug text-ink">{v}<span className="block text-[13px] font-medium text-ink-muted">{s}</span></dd></div></div>)}
        </dl>
      </section>
      <div className="mx-auto mt-5 max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl border border-dashed border-sand bg-white p-4 text-[14.5px] leading-relaxed text-ink">
          <b>Cách đọc lịch trình</b>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            <li><Tag k="ok" />Giờ do hãng tàu công bố, chưa phải là đã đặt chỗ.</li><li><Tag k="dk" />Có trong chương trình và giá dự kiến, chưa đặt.</li>
            <li><Tag k="gy" />Điểm nên đi, chưa bao gồm trong giá.</li><li><Tag k="no" />Chờ hãng hoặc cơ quan chức năng trả lời.</li>
          </ul>
        </div>
      </div>
      <section className="px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Từng ngày một" title="Lịch trình chi tiết" />
          <ol className="mt-8 space-y-12 sm:mt-12 sm:space-y-20">
            {DAYS.map((d, i) => {
              const pic = d.img;
              return (
                <li key={i} className={cn("grid items-center gap-5 sm:gap-12", pic ? "sm:grid-cols-2" : "mx-auto w-full max-w-2xl")}>
                  {pic && <div className={cn("qs-rv", i % 2 && "sm:order-2")}>
                    <div className="aspect-[4/3] overflow-hidden rounded-3xl shadow-[0_18px_50px_-24px_rgba(60,20,15,0.5)]"><Img s={pic[0][0]} a={pic[0][1]} /></div>
                    {d.img?.[1] && <div className={cn("mt-2.5 grid gap-2.5", d.img.length > 2 && "grid-cols-2")}>{d.img.slice(1).map(([x, y]) => <div key={x} className={cn("overflow-hidden rounded-2xl", d.img!.length > 2 ? "aspect-[4/3]" : i === 3 ? "aspect-[21/9]" : "aspect-[16/9]")}><Img s={x} a={y} /></div>)}</div>}
                    {d.cap && <p className="mt-2.5 text-[13px] leading-snug text-ink-muted">{d.cap}</p>}
                  </div>}
                  <div className="qs-rv" style={{ ["--d" as string]: "120ms" }}>
                    <p className="flex items-baseline gap-3"><span className="lx-script text-[32px] leading-none text-teal sm:text-[38px]">Ngày {i + 1}</span><span className="text-[14px] font-bold text-ink-muted">{d.d}</span></p>
                    <h3 className="lx-serif mt-1.5 text-[24px] font-bold leading-snug text-ink sm:text-[30px]">{d.title}</h3>
                    <div className="mt-3"><Meals text={d.meals} /></div>
                    <ul className="mt-4 space-y-3 border-l-2 border-teal-light pl-4">
                      {d.items.map(([k, x, h]) => <li key={x} className="relative text-[15.5px] leading-relaxed text-ink"><i className="absolute -left-[21px] top-2.5 h-2 w-2 rounded-full bg-teal" /><Tag k={k} />{h && <b className="mr-1.5 text-teal-dark">{h}</b>}{x}</li>)}
                    </ul>
                    {d.note && <p className="mt-4 rounded-2xl bg-sand-light px-4 py-3 text-[14.5px] leading-relaxed text-ink">{d.note}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
      <section className="px-4 pb-12 sm:px-6 sm:pb-20">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Trên du thuyền" title="Khám phá Star Navigator" />
          <div className="mt-6 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-6">
            <figure className="qs-rv"><div className="aspect-[4/3] overflow-hidden rounded-3xl"><Img s="mui" a="Mũi tàu Star Navigator tại cảng" /></div><figcaption className="mt-2.5 text-[14px] leading-snug text-ink-muted">Star Navigator tại cảng</figcaption></figure>
            <figure className="qs-rv"><div className="aspect-[4/3] overflow-hidden rounded-3xl"><Img s="palm" a="Palm Court trên Star Navigator" /></div><figcaption className="mt-2.5 text-[14px] leading-snug text-ink-muted">Palm Court nhìn ra biển</figcaption></figure>
          </div>
        </div>
      </section>
      <section id="gia" className="scroll-mt-16 bg-[linear-gradient(180deg,#eaf4f8,#fff)] px-4 py-12 sm:px-6 sm:py-20 lg:scroll-mt-24">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Giá dự kiến" title="Chọn hạng cabin, tháng 2" center />
          <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2 sm:gap-6">
            {[["Cabin trong", "Ấm cúng, không cửa sổ", "52.559.000đ", "mỗi khách, ở 2 khách/cabin, gồm vé máy bay. Giá dự kiến, chưa chốt"], ["Nâng hạng cabin", "Cửa sổ biển, ban công hoặc The Palace", "Liên hệ", "chưa có giá xác nhận cho chuyến này"]].map(([n, o, p, s], i) => (
              <div key={n} className={cn("qs-rv rounded-3xl p-6", i ? "bg-gradient-to-br from-teal to-coral text-white shadow-lg" : "bg-white shadow-card ring-1 ring-border")}>
                <h3 className="lx-serif text-[22px] font-bold">{n}</h3><p className={cn("mt-0.5 text-[14px]", i ? "text-white" : "text-ink-muted")}>{o}</p>
                <p className="lx-serif mt-5 text-[32px] font-bold leading-none">{p}</p><p className={cn("mt-1.5 text-[14px]", i ? "text-white" : "text-ink-muted")}>{s}</p>
              </div>
            ))}
          </div>
          <div className="mx-auto mt-6 max-w-3xl"><PriceNote /></div>
        </div>
      </section>
      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <p className="mx-auto mb-8 max-w-6xl rounded-2xl bg-teal-light p-4 text-[14.5px] leading-relaxed text-ink"><b>Phạm vi dưới đây là dự kiến.</b> Giá, chỗ, visa và dịch vụ đều chưa xác nhận. VivaTrip gửi báo giá chính thức trước khi bạn đặt chỗ.</p>
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 sm:gap-14">
          <div><h2 className="lx-serif mb-4 text-[26px] font-bold text-ink">Giá dự kiến gồm</h2><List ok items={["Cabin trong, 2 người/cabin, 5 đêm, gồm phí cảng", "Vé máy bay Vietjet khứ hồi TP.HCM – Đài Bắc, gồm thuế phí và hành lý ký gửi", "2 đêm khách sạn 4 sao, 2 người/phòng", "Xe và bữa ăn tại Đài Loan theo chương trình dự kiến", "Visa Đài Loan, và visa Hàn Quốc, Nhật Bản nếu cần", "Tham quan tại Busan, Sasebo, Naha theo các điểm ghi “Dự kiến”", "Phí phục vụ tàu, trưởng đoàn, bảo hiểm"]} /></div>
          <div><h2 className="lx-serif mb-4 text-[26px] font-bold text-ink">Chưa gồm</h2><List items={["Các điểm và bữa ăn ghi “Gợi ý”", "Nâng hạng cabin, khách sạn, nhà hàng và spa", "Chi tiêu cá nhân, phụ thu ở một mình"]} />
            <p className="mt-6 flex gap-2.5 rounded-2xl bg-teal-light p-4 text-[14.5px] leading-relaxed text-ink"><BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal" /> Khách nhập cảnh Đài Loan hai lần. Giá đã gồm phí visa, nhưng việc cấp visa và cho lên bờ do cơ quan chức năng quyết định, hiện chưa xác nhận.</p></div>
        </div>
        <div className="mx-auto mt-10 max-w-6xl divide-y divide-border border-y border-border">
          {ACC.map(([t, l], i) => (
            <details key={t} className="group py-4" open={i !== 1}>
              <summary className="flex cursor-pointer list-none items-center justify-between text-[17px] font-bold text-ink">{t}<span className="text-[24px] font-normal leading-none text-teal transition-transform group-open:rotate-45">+</span></summary>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-ink-muted">{l.map((x) => <li key={x}>{x}</li>)}</ul>
            </details>
          ))}
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-3xl bg-sea p-5 text-white sm:p-7">
          <p className="lx-serif text-[22px] font-bold leading-snug sm:text-[26px]">Bạn quan tâm hành trình này?<span className="mt-1 block font-sans text-[14.5px] font-normal text-white/85">VivaTrip kiểm tra lại giá và chỗ mới nhất cho bạn.</span></p>
          <Ask />
        </div>
      </section>
    </Shell>
  );
}
