import type { Metadata } from "next";
import { CruiseChooser } from "@/components/luxury/cruise-chooser";
import { GROUP_PATH } from "@/lib/europa-tour-core";

const TITLE = "Du thuyền cao cấp Châu Âu – VivaTrip";
const DESC = "Chọn 1 trong 2 hành trình: MSC World Europa đi Tây Ban Nha – Pháp – Ý – Malta, hoặc Royal Princess ngắm sông băng Alaska. Xem ngày khởi hành và giá từng tour.";
export const revalidate = 300;
// Link gửi riêng cho khách: không cho Google tìm, không nối sang trang tàu cao cấp.
export const metadata: Metadata = {
  title: TITLE, description: DESC, robots: { index: false, follow: false },
  openGraph: { title: TITLE, description: DESC, url: `https://baogia.vivatrip.vn${GROUP_PATH}`, type: "website", locale: "vi_VN", images: [{ url: "https://baogia.vivatrip.vn/tau/msc-world-europa/bia.jpg" }] },
};

export default function EuropeCruises() {
  return <CruiseChooser />;
}
