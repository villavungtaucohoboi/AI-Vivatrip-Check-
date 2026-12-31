import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generateMetadata as tourMetadata } from "@/app/lt/tau-cao-cap/[pa]/page";
import { load, pdfName, schedule, type P } from "@/app/lt/tau-cao-cap/[pa]/load";
import { SendButtons } from "@/components/luxury/send-buttons";
import { SlimTrip } from "@/components/luxury/slim-trip";
import { BASE } from "@/components/luxury/tour-card";
import { ALASKA, getAlaska } from "@/lib/alaska-tour";
import { ALASKA_PATH, GROUP_PATH } from "@/lib/europa-tour-core";
import { POLICY, type CruiseDay, cityOf, flightOf, thumb } from "@/lib/luxury-cruises";

type Q = Pick<P, "searchParams">;
const at = ({ searchParams }: Q): P => ({ params: Promise.resolve({ pa: ALASKA }), searchParams });
export const generateMetadata = (p: Q): Promise<Metadata> => tourMetadata(at(p));

/** Giờ tàu ghé bến lấy từ chính lịch trình (Admin sửa thì đổi theo); không có giờ thì ghi bữa ăn */
const portTime = (d: CruiseDay) => {
  const inn = d.items.find((x) => x.t && /^Tàu (cập|tiến)/.test(x.d))?.t;
  const out = d.items.find((x) => x.t && /^Tàu rời/.test(x.d))?.t ?? d.items.map((x) => x.d.match(/(\d\d:\d\d) tàu (rời|đi)/)?.[1]).find(Boolean);
  if (inn && out) return `Tàu ghé ${inn} – ${out}`;
  if (out) return `Tàu rời bến ${out}`;
  return `Bữa ăn: ${d.meals.toLowerCase()}`;
};
const kindOf = (title: string) => (/Việt Nam|^Đến /.test(title) ? "bay" : /vẹn trên biển|Glacier/.test(title) ? "bien" : "cang");

export default async function Page({ searchParams }: Q) {
  const [r, al] = await Promise.all([load(at({ searchParams })), getAlaska()]);
  if (!r) notFound();
  const { o, t } = r;
  const picked = Boolean((await searchParams).thang);
  const month = t?.month ? Number(t.month.slice(5)) : null;
  const { dayLabel } = schedule(r);
  const policy = o.policy ?? POLICY;
  return (
    <SlimTrip d={{
      back: GROUP_PATH, self: ALASKA_PATH,
      sea: "linear-gradient(180deg,#0b2a45,#2a6485)", ship: o.ship, title: "Mỹ – Canada, sông băng Alaska", duration: o.duration,
      img: { src: (o.hero ?? o.cover).src, alt: (o.hero ?? o.cover).alt, pos: "50% 62%" }, route: o.route,
      facts: [`Khởi hành từ ${cityOf(o)}. ${o.start}`, `Hàng không: ${o.air}`, flightOf(o).text],
      low: picked ? t?.price ?? null : al.low, fly: flightOf(o), deps: al.deps, std: null, priceByMonth: true,
      days: o.days.map((d, i) => ({ title: d.title, kind: kindOf(d.title), sub: portTime(d), date: picked ? dayLabel(i) : null, meals: d.meals, items: d.items.map((x) => ({ h: x.t, text: x.d })), imgs: d.images.map((x) => ({ src: thumb(x), alt: x.alt })) })),
      cabinTitle: month && t?.price ? `Giá phòng tháng ${month}` : "Giá từng loại phòng", cabins: o.cabins, priceNotes: [...(t?.ref ? ["Ngày đi và giá tháng này là dự kiến, VivaTrip xác nhận khi bạn nhắn Zalo."] : []), ...o.priceNotes.map((x) => x.replace(/\.?$/, ".")), ...(al.deps.length > 1 ? ["Mỗi tháng một giá, bạn bấm số tháng ở đầu trang để xem."] : [])],
      more: [{ t: "Giá đã gồm", list: o.includes }, { t: "Giá chưa gồm", list: o.excludes }, { t: "Visa", list: [o.visa] }, { t: "Đặt chỗ và thanh toán", list: policy.book }, { t: "Quy định huỷ", list: policy.cancel }, { t: "Giấy tờ và lưu ý", list: policy.papers }],
      gallery: o.gallery.map((x) => ({ src: thumb(x), alt: x.alt })),
      send: <SendButtons base={`${BASE}/${o.slug}`} q={`${month ? `thang=${month}&` : ""}v=${r.v}`} file={pdfName(o, t?.month)} />,
    }} />
  );
}
