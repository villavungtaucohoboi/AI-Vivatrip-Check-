import { BadgeCheck, CalendarDays, MapPin, Moon, Plane, Ship } from "lucide-react";
import { Heading, List, Meals, PriceNote, Shell, ZALO } from "@/components/luxury/parts";
import { getEuropa } from "@/lib/europa-tour";
import { EUROPA_PATH, STATUS, describeDate, lowest, todayVN, upcoming } from "@/lib/europa-tour-core";
import { cn } from "@/lib/utils";

const LINK = `https://baogia.vivatrip.vn${EUROPA_PATH}`;
const TITLE = "Du thuyền MSC World Europa: Tây Ban Nha – Pháp – Ý – Malta, 10 ngày 9 đêm – VivaTrip";
const vnd = (n: number | null) => (n ? `${new Intl.NumberFormat("vi-VN").format(n)}đ` : "Liên hệ");
export const revalidate = 300; // ngày đã qua tự ẩn, kho lỗi thì tự đọc lại
// Chương trình riêng, chỉ gửi bằng link: không liệt kê hay nối vào trang tàu cao cấp, không cho Google tìm.
export async function generateMetadata() {
  const info = await getEuropa();
  const deps = upcoming(info.departures, todayVN());
  const low = lowest(info, deps);
  const days = deps.filter((d) => d.status !== "het").slice(0, 4).map((d) => describeDate(d.date).go);
  const description = `Barcelona – Marseille – Genoa – Rome – Palermo – Valletta. ${low ? `Từ ${vnd(low)}/người, chưa gồm vé máy bay, visa và tham quan trên bờ.` : "Liên hệ VivaTrip để có giá."} ${days.length ? `Khởi hành: ${days.join(", ")}.` : "Khởi hành theo lịch tàu."}`;
  return {
    title: TITLE, description, robots: { index: false, follow: false },
    openGraph: { title: TITLE, description, url: LINK, type: "website", locale: "vi_VN", images: [{ url: "https://baogia.vivatrip.vn/tau/msc-world-europa/bia.jpg" }] },
  };
}

type K = "ok" | "dk" | "gy";
const T: Record<K, [string, string]> = {
  ok: ["Giờ tàu", "bg-sea-light text-sea-mid"], dk: ["Đã gồm", "bg-sand-light text-sand-dark"],
  gy: ["Tự chọn, chưa gồm", "bg-white text-teal-dark ring-1 ring-inset ring-teal/40"],
};
const Tag = ({ k }: { k: K }) => <span className={cn("mr-2 inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 align-[1px] text-[12.5px] font-bold", T[k][1])}>{T[k][0]}</span>;
const Img = ({ s, a, className }: { s: string; a: string; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/tau/msc-world-europa/${s}.jpg`} alt={a} className={cn("h-full w-full object-cover", className)} />
);
type Day = { title: string; meals: string; items: [K, string, string?][]; note?: string; img?: [string, string][]; cap?: string };
const DAYS: Day[] = [
  { title: "Việt Nam – Doha – Barcelona", meals: "Ăn trên máy bay", items: [
    ["gy", "Bay từ Tân Sơn Nhất đi Barcelona, quá cảnh Doha. Hãng tham khảo: Qatar Airways."]],
    note: "Giờ bay báo khi có ngày khởi hành. Vé máy bay chưa gồm trong giá." },
  { title: "Barcelona – Lên du thuyền", meals: "Sáng, trưa, tối", img: [["bobien", "Toàn cảnh bờ biển Barcelona"]], cap: "Bờ biển Barcelona", items: [
    ["gy", "Dạo đại lộ La Rambla dài 1,2 km và quảng trường Catalunya."], ["dk", "Ăn trưa tại nhà hàng địa phương."], ["dk", "Làm thủ tục lên tàu, nhận phòng, tập huấn cứu hộ bắt buộc khoảng 30 phút.", "13:30"], ["ok", "Tàu rời Barcelona.", "19:00"], ["dk", "Ăn tối và xem nhạc sống trên tàu.", "20:00"]] },
  { title: "Marseille, Pháp", meals: "Sáng, trưa, tối", img: [["lounge", "Panorama Lounge trên MSC World Europa"]], cap: "Buổi tối trên tàu: Panorama Lounge", items: [
    ["ok", "Tàu cập Marseille.", "08:00"], ["gy", "Nhà thờ Notre-Dame de la Garde trên đồi cao 154 m, rồi Cảng Cũ (Vieux-Port)."], ["dk", "Ăn trưa tại nhà hàng địa phương."], ["gy", "Lâu đài nước Palais Longchamp và dinh thự Palais du Pharo."], ["ok", "Tàu rời Marseille.", "20:00"]] },
  { title: "Genoa, Ý", meals: "Sáng, trưa, tối", img: [["sushi", "Quầy sushi Kaito trên MSC World Europa"]], cap: "Trên tàu: quầy sushi Kaito, nhà hàng đặc biệt tính phí riêng", items: [
    ["ok", "Tàu cập Genoa.", "08:00"], ["gy", "Tượng đài Christopher Columbus, thánh đường San Lorenzo, quảng trường Piazza de Ferrari."], ["dk", "Ăn trưa tại nhà hàng địa phương."], ["gy", "Chụp hình với hải đăng La Lanterna, cổng Porta Soprana, ghé chợ Mercato Orientale."], ["ok", "Tàu rời Genoa.", "18:00"]] },
  { title: "Civitavecchia – Rome, Ý", meals: "Sáng, trưa, tối", img: [["colosseum", "Đấu trường La Mã, Rome"], ["vatican", "Quảng trường Thánh Phêrô, Vatican"], ["trevi", "Đài phun nước Trevi, Rome"]], cap: "Đấu trường La Mã (trên), quảng trường Thánh Phêrô và đài phun nước Trevi (dưới)", items: [
    ["ok", "Tàu cập Civitavecchia, cách Rome khoảng 80 km.", "07:00"], ["gy", "Đấu trường La Mã và toà thánh Vatican."], ["dk", "Ăn trưa tại nhà hàng địa phương."], ["gy", "Quảng trường Venezia và đài phun nước Trevi."], ["ok", "Tàu rời Civitavecchia.", "19:00"]] },
  { title: "Palermo, Ý", meals: "Sáng, trưa, tối", img: [["boong", "Boong tàu MSC World Europa buổi tối, có ống trượt"]], cap: "Buổi tối trên tàu: boong ngoài trời và khu ống trượt", items: [
    ["ok", "Tàu cập Palermo, thủ phủ đảo Sicilia.", "09:00"], ["gy", "Giao lộ Quattro Canti và đài phun nước Fontana Pretoria."], ["dk", "Ăn trưa tại nhà hàng địa phương."], ["gy", "Nhà thờ Palermo và nhà hát Massimo, nhà hát opera lớn nhất nước Ý."], ["ok", "Tàu rời Palermo.", "17:00"]] },
  { title: "Valletta, Malta", meals: "Sáng, trưa, tối", img: [["zen", "Zen Pool trên MSC World Europa"]], cap: "Trên tàu: hồ bơi Zen Pool lúc hoàng hôn", items: [
    ["ok", "Tàu cập Valletta, thành phố di sản UNESCO.", "10:00"], ["gy", "Đi thuyền từ Sliema ngắm Valletta và Ba Thành phố: Vittoriosa, Senglea, Cospicua."], ["dk", "Ăn trưa tại nhà hàng địa phương.", "12:00"], ["gy", "Nhà thờ Thánh John, phố Cộng hoà và phố Thương gia."], ["ok", "Tàu rời Valletta.", "18:00"]] },
  { title: "Một ngày trọn vẹn trên biển", meals: "Sáng, trưa, tối", img: [["hotrongnha", "Hồ bơi trong nhà trên MSC World Europa"], ["xedien", "Khu xe điện đụng"], ["giaitri", "Khu giải trí trong nhà"]], cap: "Hồ bơi trong nhà (trên), khu xe điện đụng và khu giải trí trong nhà (dưới)", items: [
    ["ok", "Tàu chạy trên biển cả ngày, không ghé cảng."], ["dk", "Hồ bơi, nhà hát, biểu diễn hằng đêm và các bữa tại nhà hàng chính, buffet."], ["gy", "Spa, casino, nhà hàng đặc biệt và đồ uống có cồn."]] },
  { title: "Barcelona – Bay về Việt Nam", meals: "Sáng trên tàu, các bữa sau tuỳ giờ bay", img: [["barcelona", "Barcelona nhìn từ trên cao, có nhà thờ Sagrada Família"]], cap: "Barcelona và nhà thờ Sagrada Família nhìn từ trên cao", items: [
    ["ok", "Tàu về Barcelona, kết thúc hải trình.", "07:00"], ["gy", "Chụp hình bên ngoài nhà thờ Sagrada Família, mua sắm trên đại lộ Passeig de Gràcia."], ["gy", "Ra sân bay Barcelona, bay về qua Doha."]] },
  { title: "Về đến TP.HCM", meals: "Ăn trên máy bay", items: [
    ["gy", "Nối chuyến tại Doha, về đến Tân Sơn Nhất. Kết thúc chương trình."]] },
];
const ACC: [string, string[]][] = [
  ["Giờ tàu tham khảo", ["Ngày 2: rời Barcelona 19:00", "Ngày 3: Marseille 08:00 – 20:00", "Ngày 4: Genoa 08:00 – 18:00", "Ngày 5: Civitavecchia 07:00 – 19:00", "Ngày 6: Palermo 09:00 – 17:00", "Ngày 7: Valletta 10:00 – 18:00", "Ngày 8: trên biển", "Ngày 9: về Barcelona 07:00", "Thứ tự cảng và giờ tàu có thể đổi theo ngày khởi hành. VivaTrip báo lại lịch chính thức của hãng trước khi bạn đặt chỗ."]],
  ["Đặt chỗ, thanh toán và huỷ", ["VivaTrip gửi mức cọc, hạn thanh toán và quy định huỷ cùng báo giá chính thức khi có ngày khởi hành."]],
  ["Giấy tờ và visa", ["Cần visa Schengen. Tàu ghé Tây Ban Nha, Pháp, Ý và Malta. Phí và thủ tục visa chưa gồm trong giá.", "Hồ sơ cơ bản: hộ chiếu gốc còn hạn trên 6 tháng, 2 ảnh 3,5 x 4,5 nền trắng chụp trong 3 tháng, giấy tờ nhân thân, đăng ký kết hôn hoặc ly hôn nếu có, chứng minh công việc.", "Trẻ dưới 12 tuổi không đi cùng cha mẹ cần giấy uỷ quyền của cha và mẹ.", "Việc cấp visa và nhập cảnh do cơ quan chức năng từng nước quyết định."]],
];
const Ask = () => <a href={ZALO} target="_blank" rel="noopener noreferrer" className="flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-teal to-coral px-6 text-[15px] font-bold text-white sm:w-auto">Hỏi giá và chỗ qua Zalo</a>;
export default async function Page() {
  const info = await getEuropa();
  const deps = upcoming(info.departures, todayVN());
  const first = deps.find((d) => d.status !== "het") ?? deps[0];
  const low = lowest(info, deps);
  const facts = [
    { I: MapPin, k: "Khởi hành từ", v: "TP.HCM", s: "Sân bay Tân Sơn Nhất" },
    { I: CalendarDays, k: "Ngày đi", v: first ? describeDate(first.date).go : "Theo lịch tàu", s: deps.length > 1 ? `Có ${deps.length} ngày để chọn` : first ? STATUS[first.status] : "Đang cập nhật ngày" },
    { I: Moon, k: "Thời gian", v: "10 ngày 9 đêm", s: "7 đêm trên tàu, 2 đêm trên máy bay" },
    { I: Ship, k: "Du thuyền", v: "MSC World Europa", s: "MSC Cruises" },
    { I: Plane, k: "Hàng không", v: "Vé chưa gồm", s: "Tham khảo Qatar Airways qua Doha" },
  ];
  return (
    <Shell nguonAnh={false}>
      <p className="bg-sea px-4 py-2.5 text-center text-[13.5px] font-semibold leading-snug text-white">Chương trình tham khảo. <span className="text-[#ffd2b0]">{deps.length ? "Giá và chỗ được xác nhận khi đặt." : "Ngày khởi hành đang cập nhật, giá và chỗ chưa xác nhận."}</span></p>
      <nav aria-label="Tour đang xem" className="sticky top-0 z-30 border-b border-border bg-white">
        <div className="mx-auto flex min-h-[60px] max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <p className="min-w-0 text-[15.5px] font-bold leading-snug text-ink">Tây Ban Nha – Pháp – Ý – Malta<span className="block text-[13.5px] font-medium text-ink-muted"><b className="text-teal-dark">10 ngày 9 đêm</b> · MSC World Europa</span></p>
          <a href="#gia" className="flex h-11 shrink-0 items-center rounded-full bg-teal-light px-4 text-[14px] font-bold text-teal-dark">Xem giá</a>
        </div>
      </nav>
      <header className="relative isolate flex flex-col justify-end overflow-hidden bg-sea text-white">
        <div className="absolute inset-x-0 top-0 -z-10 h-[250px] overflow-hidden sm:h-[36vw]">
          <Img s="bia" a="Du thuyền MSC World Europa" className="object-[60%_45%] sm:object-[50%_38%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,24,42,.35)_0%,rgba(6,24,42,0)_28%,rgba(11,42,69,0)_66%,rgba(11,42,69,1)_100%)]" />
        </div>
        <div className="absolute inset-x-0 top-0 mx-auto w-full max-w-6xl px-5 pt-5 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/vivatrip-logo-white.png" alt="VivaTrip" className="h-10 w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,.45)] sm:h-12" />
        </div>
        <div className="mx-auto w-full max-w-6xl px-5 pb-8 pt-[226px] sm:px-6 sm:pb-10 sm:pt-[29vw]">
          <p className="lx-script text-[29px] leading-none sm:text-[40px]">Du thuyền MSC World Europa</p>
          <h1 className="lx-serif mt-2 max-w-4xl text-[34px] font-bold leading-[1.12] drop-shadow-lg sm:text-[52px]">Tây Ban Nha – Pháp – Ý – Malta</h1>
          <p className="mt-3 flex flex-wrap gap-2 text-[14.5px] font-bold">
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-ink"><Moon className="h-4 w-4 text-teal" />10 ngày 9 đêm</span>
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-ink"><CalendarDays className="h-4 w-4 text-teal" />{first ? `Khởi hành ${describeDate(first.date).go}` : "Khởi hành theo lịch tàu"}</span>
            {deps.length > 1 && <a href="#ngay-di" className="flex items-center rounded-full px-3 py-1.5 text-white underline underline-offset-4">Xem {deps.length} ngày đi</a>}
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14.5px] font-semibold text-white/95"><MapPin className="h-4 w-4 text-sand" />{["TP.HCM", "Barcelona", "Marseille", "Genoa", "Rome", "Palermo", "Valletta", "Barcelona", "TP.HCM"].map((r, i) => <span key={i}>{i > 0 && <span className="mr-2 text-white/60">→</span>}{r}</span>)}</p>
          <div className="mt-3.5 flex flex-col gap-3.5 border-t border-white/25 pt-3 sm:mt-5 sm:flex-row sm:items-end sm:justify-between sm:gap-5 sm:pt-5">
            <a href="#gia" className="block w-fit">
              <span className="block text-[14.5px] font-semibold text-white/90">{low ? "Giá từ, chưa gồm" : "Giá chưa gồm"} vé máy bay và visa</span>
              <span className="mt-0.5 flex flex-wrap items-baseline gap-x-2"><b className="lx-serif text-[36px] leading-tight sm:text-[46px]">{vnd(low)}</b>{low && <span className="text-[16px] font-semibold">/người</span>}</span>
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
            <li><Tag k="ok" />Giờ tàu tham khảo, chốt theo ngày khởi hành.</li><li><Tag k="dk" />Có trong giá.</li>
            <li><Tag k="gy" />Điểm nên đi hoặc dịch vụ mua thêm, không có trong giá.</li>
          </ul>
        </div>
      </div>
      {deps.length > 0 && (
        <section id="ngay-di" className="scroll-mt-16 px-4 pt-12 sm:px-6 sm:pt-16 lg:scroll-mt-24">
          <div className="mx-auto max-w-6xl">
            <Heading kicker="Chọn ngày" title="Ngày khởi hành" />
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {deps.map((d) => {
                const t = describeDate(d.date);
                const het = d.status === "het";
                return (
                  <li key={d.date} className={cn("flex flex-col rounded-2xl p-4 ring-1", het ? "bg-[#f6f4f2] text-ink-muted ring-border" : "bg-white text-ink ring-teal/30")}>
                    <p className="flex items-center justify-between gap-2 text-[14px]"><span>{t.dow}</span><b className={cn("rounded-full px-2.5 py-0.5 text-[12.5px]", het ? "bg-border/60" : d.status === "it" ? "bg-sand-light text-sand-dark" : "bg-sea-light text-sea-mid")}>{STATUS[d.status]}</b></p>
                    <p className="lx-serif mt-1 text-[26px] font-bold leading-tight">{t.go}</p>
                    <p className="text-[14px] text-ink-muted">Về {t.back}</p>
                    <div className="mt-3 flex items-end justify-between gap-3 border-t border-border pt-3">
                      <p className="text-[13px] text-ink-muted">Phòng tiêu chuẩn<b className={cn("block text-[17px]", het ? "text-ink-muted" : "text-teal-dark")}>{vnd(d.price ?? info.std)}</b></p>
                      {!het && <a href={ZALO} target="_blank" rel="noopener noreferrer" className="flex h-11 shrink-0 items-center rounded-full bg-teal-light px-4 text-[14px] font-bold text-teal-dark">Hỏi chỗ ngày này</a>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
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
                    <p className="flex items-baseline gap-3"><span className="lx-script text-[32px] leading-none text-teal sm:text-[38px]">Ngày {i + 1}</span></p>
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
      <section id="gia" className="scroll-mt-16 bg-[linear-gradient(180deg,#eaf4f8,#fff)] px-4 py-12 sm:px-6 sm:py-20 lg:scroll-mt-24">
        <div className="mx-auto max-w-6xl">
          <Heading kicker="Giá dự kiến" title="Chọn hạng phòng" center />
          <div className="mx-auto mt-8 grid max-w-5xl gap-4 sm:grid-cols-3 sm:gap-5">
            {[["Tiêu chuẩn", "Hạng phòng tiêu chuẩn", vnd(info.std), info.std ? "mỗi khách, ở 2 khách/phòng" : "VivaTrip báo giá khi có ngày đi"], ["Ban công hướng phố", "Nhìn vào phố đi bộ giữa tàu", vnd(info.street), info.street ? "mỗi khách, ở 2 khách/phòng" : "VivaTrip báo giá khi có ngày đi"], ["Ban công hướng biển", "Ban công riêng nhìn ra biển", vnd(info.sea), info.sea ? "mỗi khách, ở 2 khách/phòng" : "VivaTrip báo giá khi có ngày đi"]].map(([n, o, p, s], i) => (
              <div key={n} className={cn("qs-rv rounded-3xl p-6", i === 2 ? "bg-gradient-to-br from-teal to-coral text-white shadow-lg" : "bg-white shadow-card ring-1 ring-border")}>
                <h3 className="lx-serif text-[22px] font-bold">{n}</h3><p className={cn("mt-0.5 text-[14px]", i === 2 ? "text-white" : "text-ink-muted")}>{o}</p>
                <p className="lx-serif mt-5 text-[32px] font-bold leading-none">{p}</p><p className={cn("mt-1.5 text-[14px]", i === 2 ? "text-white" : "text-ink-muted")}>{s}</p>
              </div>
            ))}
          </div>
          <div className="mx-auto mt-6 max-w-3xl"><PriceNote /></div>
        </div>
      </section>
      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <p className="mx-auto mb-8 max-w-6xl rounded-2xl bg-teal-light p-4 text-[14.5px] leading-relaxed text-ink"><b>Phạm vi dưới đây là dự kiến.</b> Giá và chỗ chưa xác nhận, chưa có dịch vụ nào được đặt. VivaTrip gửi báo giá chính thức trước khi bạn đặt chỗ.</p>
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 sm:gap-14">
          <div><h2 className="lx-serif mb-4 text-[26px] font-bold text-ink">Giá dự kiến gồm</h2><List ok items={["Phòng du thuyền MSC World Europa, 7 đêm, 2 khách/phòng", "Các bữa trên tàu tại buffet, nhà hàng chính và quầy ăn nhẹ 24 giờ", "Các bữa trên bờ ghi “Đã gồm” trong lịch trình", "Hồ bơi, nhà hát, biểu diễn và giải trí hằng đêm trên tàu", "Các loại thuế hiện hành"]} /></div>
          <div><h2 className="lx-serif mb-4 text-[26px] font-bold text-ink">Chưa gồm</h2><List items={["Vé máy bay khứ hồi", "Visa nhập cảnh", "Tham quan trên bờ khi tàu cập cảng", "Spa, casino, cửa hàng miễn thuế, nhà hàng đặc biệt, nước ngọt, bia, rượu", "Phụ phí phòng đơn, hành lý quá cước, chi phí cá nhân"]} />
            <p className="mt-6 flex gap-2.5 rounded-2xl bg-teal-light p-4 text-[14.5px] leading-relaxed text-ink"><BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal" /> Cần visa Schengen. Bạn nên bắt đầu hồ sơ sớm, việc cấp visa do cơ quan chức năng quyết định.</p></div>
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
