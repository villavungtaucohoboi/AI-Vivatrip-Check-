import type { SlimDay } from "@/components/luxury/day-list";
import { SlimTrip } from "@/components/luxury/slim-trip";
import { getEuropa } from "@/lib/europa-tour";
import { EUROPA_PATH, GROUP_PATH, describeDate, lowest, todayVN, upcoming } from "@/lib/europa-tour-core";
import { ACC, DAYS, EXCLUDES, INCLUDES, ROUTE, type Day } from "@/lib/msc-trip";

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

const TAG = { ok: undefined, dk: "đã gồm", gy: "tự chọn, chưa gồm" };
/** Giờ tàu ghé cảng lấy từ chính lịch trình, không gõ lại */
const portTime = (d: Day) => {
  const hours = d.items.flatMap(([k, , h]) => (k === "ok" && h ? [h] : []));
  if (hours.length === 2) return `Tàu ghé ${hours[0]} – ${hours[1]}`;
  if (hours.length === 1) return d.items.some(([k, x]) => k === "ok" && x.includes("Tàu về")) ? `Tàu về cảng ${hours[0]}` : `Tàu rời cảng ${hours[0]}`;
  return d.items.some(([k]) => k === "ok") ? "Tàu chạy cả ngày, không ghé cảng" : d.meals;
};
const days: SlimDay[] = DAYS.map((d) => ({
  title: d.title, kind: d.items.some(([k]) => k === "ok") ? (d.items.some(([k, , h]) => k === "ok" && h) ? "cang" : "bien") : "bay", sub: portTime(d), meals: d.meals, note: d.note,
  items: d.items.map(([k, text, h]) => ({ h, text, tag: TAG[k], free: k === "dk" })),
  imgs: (d.img ?? []).map(([s, alt]) => ({ src: `/tau/msc-world-europa/${s}.jpg`, alt })),
}));

export default async function Page() {
  const info = await getEuropa();
  const deps = upcoming(info.departures, todayVN());
  return (
    <SlimTrip d={{
      back: GROUP_PATH, self: EUROPA_PATH,
      sea: "linear-gradient(180deg,#0b2a45,#0d5570)", ship: "MSC World Europa", title: "Tây Ban Nha, Pháp, Ý và Malta", duration: "10 ngày 9 đêm",
      img: { src: "/tau/msc-world-europa/bia.jpg", alt: "Du thuyền MSC World Europa", pos: "50% 40%" }, route: ROUTE,
      facts: ["Khởi hành từ TP.HCM, sân bay Tân Sơn Nhất", "7 đêm trên tàu, 2 đêm trên máy bay", "Vé máy bay chưa gồm, tham khảo Qatar Airways qua Doha", "Chương trình tham khảo, giá và chỗ được xác nhận khi đặt"],
      low: lowest(info, deps), fly: { ok: false, text: "Chưa gồm vé máy bay" }, deps, std: info.std, days,
      cabinTitle: "Giá từng loại phòng", priceNotes: ["Chưa gồm vé máy bay và visa."],
      cabins: [{ name: "Tiêu chuẩn", note: "Hạng phòng tiêu chuẩn", price: info.std }, { name: "Ban công hướng phố", note: "Nhìn vào phố đi bộ giữa tàu", price: info.street }, { name: "Ban công hướng biển", note: "Ban công riêng nhìn ra biển", price: info.sea }],
      more: [{ t: "Giá đã gồm", list: INCLUDES }, { t: "Giá chưa gồm", list: EXCLUDES }, ...ACC.map(([t, list]) => ({ t, list }))],
    }} />
  );
}
