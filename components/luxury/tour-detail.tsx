import { pdfName, schedule, type load } from "@/app/lt/tau-cao-cap/[pa]/load";
import { SendButtons } from "@/components/luxury/send-buttons";
import { SlimTrip, type SlimTripData } from "@/components/luxury/slim-trip";
import { BASE, TourCard, bannerOf } from "@/components/luxury/tour-card";
import { getTourDates } from "@/lib/alaska-tour";
import { dayKind, daySub } from "@/lib/day-kind";
import { POLICY, cityOf, flightOf, thumb } from "@/lib/luxury-cruises";

export type Loaded = NonNullable<Awaited<ReturnType<typeof load>>>;
const dot = (x: string) => x.replace(/\.?$/, ".");
/** Trang chi tiết 1 tour tàu. `picked` = khách đã chọn tháng; `rieng` = tour nằm trong link riêng, không nối sang trang tàu cao cấp */
export async function TourDetail({ r, picked, rieng }: { r: Loaded; picked: boolean; rieng?: Pick<SlimTripData, "back" | "self" | "sea" | "title"> }) {
  const { o, t, others } = r;
  const all = await getTourDates(o.slug);
  const month = t?.month ? Number(t.month.slice(5)) : null;
  const fixed = picked || all.deps.length === 1;
  const { when, dayLabel, extra } = schedule(r);
  const policy = o.policy ?? POLICY;
  const fly = flightOf(o);
  const known = o.cabins.flatMap((c) => c.price || []);
  const here = t?.price ?? (known.length ? Math.min(...known) : null);
  const banner = bannerOf(o);
  return (
    <SlimTrip
      d={{
        ...(rieng ?? { back: `${BASE}${month ? `#thang-${month}` : "#chon-thang"}`, backLabel: month ? `Tour tháng ${month}` : "Chọn tháng", self: `${BASE}/${o.slug}`, sea: "linear-gradient(180deg,#0b2a45,#0d5570)", title: o.name, credits: true, under: true }),
        ship: o.ship, duration: o.duration, img: { src: banner.src, alt: banner.alt, pos: banner.pos }, route: o.route,
        when: !fixed || !t ? undefined : t.dates.length ? `Ngày đi ${when}${extra ? `. ${extra}` : ""}` : `Tháng ${month}: ngày đi báo theo lịch tàu`, month: fixed ? t?.month : undefined,
        facts: [`Khởi hành từ ${cityOf(o)}. ${o.start}`, `Ngày đi: ${when}${extra ? `. ${extra}` : ""}`, ...(o.air === fly.text ? [] : [`Hàng không: ${o.air}`]), fly.text],
        notice: t?.ref ? "Ngày đi là dự kiến theo lịch tàu, giờ bay và giá để tham khảo. VivaTrip xác nhận khi bạn nhắn Zalo." : undefined,
        low: fixed ? here : all.low ?? here, fly, deps: all.deps, std: null, priceByMonth: true,
        days: o.days.map((d, i) => ({ title: d.title, kind: dayKind(d), sub: daySub(d), date: fixed ? dayLabel(i) : null, meals: d.meals, items: d.items.map((x) => ({ h: x.t, text: x.d })), imgs: d.images.map((x) => ({ src: thumb(x), alt: x.alt })) })),
        cabinTitle: month && t?.price ? `Giá phòng tháng ${month}` : "Giá từng loại phòng", cabins: o.cabins,
        priceNotes: [...o.priceNotes.map(dot), ...(new Set(all.deps.map((d) => d.date.slice(0, 7))).size > 1 ? ["Giá ghi theo từng tháng, bạn bấm số tháng ở đầu trang để xem."] : [])],
        more: [{ t: "Giá đã gồm", list: o.includes }, { t: "Giá chưa gồm", list: o.excludes }, { t: "Visa", list: [o.visa] }, { t: "Đặt chỗ và thanh toán", list: policy.book }, { t: "Quy định huỷ", list: policy.cancel }, { t: "Giấy tờ và lưu ý", list: policy.papers }],
        gallery: o.gallery.map((x) => ({ src: thumb(x), alt: x.alt })),
        send: <SendButtons base={`${BASE}/${o.slug}`} q={`${month ? `thang=${month}&` : ""}v=${r.v}`} file={pdfName(o, t?.month)} />,
        others: !rieng && others.length > 0 ? { title: month ? `Tour khác đi tháng ${month}` : "Tour khác", list: others.map((x) => <TourCard key={x.o.slug} t={x} />) } : undefined,
      }}
    />
  );
}
