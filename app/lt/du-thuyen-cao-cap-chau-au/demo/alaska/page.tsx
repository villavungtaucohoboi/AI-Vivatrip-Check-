import { notFound } from "next/navigation";
import { load, pdfName, schedule, type P } from "@/app/lt/tau-cao-cap/[pa]/load";
import { SendButtons } from "@/components/luxury/send-buttons";
import { SlimTrip } from "@/components/luxury/slim-trip";
import { BASE } from "@/components/luxury/tour-card";
import { ALASKA, getAlaska } from "@/lib/alaska-tour";
import { GROUP_PATH } from "@/lib/europa-tour-core";
import { POLICY, cityOf, flightOf, thumb } from "@/lib/luxury-cruises";

export const metadata = { title: "Bản demo lịch trình Royal Princess – VivaTrip", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: Pick<P, "searchParams">) {
  const [r, al] = await Promise.all([load({ params: Promise.resolve({ pa: ALASKA }), searchParams }), getAlaska()]);
  if (!r) notFound();
  const { o, t } = r;
  const picked = Boolean((await searchParams).thang);
  const month = t?.month ? Number(t.month.slice(5)) : null;
  const { dayLabel } = schedule(r);
  const policy = o.policy ?? POLICY;
  return (
    <SlimTrip d={{
      back: `${GROUP_PATH}/demo/trang`, self: `${GROUP_PATH}/demo/alaska`,
      ship: o.ship, title: "Mỹ – Canada, Alaska", duration: o.duration,
      img: { src: (o.hero ?? o.cover).src, alt: (o.hero ?? o.cover).alt, pos: "50% 62%" }, route: o.route,
      facts: [`Khởi hành từ ${cityOf(o)}. ${o.start}`, `Hàng không: ${o.air}`, flightOf(o).text],
      low: picked ? t?.price ?? null : al.low, fly: flightOf(o), deps: al.deps, std: null, priceByMonth: true,
      days: o.days.map((d, i) => ({ title: d.title, sub: `${picked ? "ăn" : "Ăn"} ${d.meals.toLowerCase()}`, date: picked ? dayLabel(i) : null, meals: d.meals, items: d.items.map((x) => ({ h: x.t, text: x.d })), imgs: d.images.map((x) => ({ src: thumb(x), alt: x.alt })) })),
      cabinTitle: month && t?.price ? `Giá từng loại phòng, tháng ${month}` : "Giá từng loại phòng", cabins: o.cabins, priceNotes: [...o.priceNotes.map((x) => x.replace(/\.?$/, ".")), ...(al.deps.length > 1 ? ["Mỗi tháng một giá, bạn bấm số tháng ở đầu trang để xem."] : [])],
      more: [{ t: "Giá đã gồm", list: o.includes }, { t: "Giá chưa gồm", list: o.excludes }, { t: "Visa", list: [o.visa] }, { t: "Đặt chỗ và thanh toán", list: policy.book }, { t: "Quy định huỷ", list: policy.cancel }, { t: "Giấy tờ và lưu ý", list: policy.papers }],
      gallery: o.gallery.map((x) => ({ src: thumb(x), alt: x.alt })),
      send: <SendButtons base={`${BASE}/${o.slug}`} q={`${month ? `thang=${month}&` : ""}v=${r.v}`} file={pdfName(o, t?.month)} />,
    }} />
  );
}
