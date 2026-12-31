import { PhoneDemo } from "@/components/luxury/phone-demo";
import { GROUP_PATH } from "@/lib/europa-tour-core";

// Bản demo nội bộ: khung điện thoại trên máy tính. Duyệt xong thì gỡ.
export const metadata = { title: "Xem thử trên điện thoại – VivaTrip", robots: { index: false, follow: false } };
export default function Demo() {
  return <PhoneDemo pages={[["Bản mới", `${GROUP_PATH}/demo/trang`], ["Bản đang chạy", GROUP_PATH]]} />;
}
