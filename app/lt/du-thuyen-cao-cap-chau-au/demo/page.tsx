import { PhoneDemo } from "@/components/luxury/phone-demo";
import { GROUP_PATH } from "@/lib/europa-tour-core";

// Bản demo nội bộ: khung điện thoại trên máy tính. Duyệt xong thì gỡ.
export const metadata = { title: "Xem thử trên điện thoại – VivaTrip", robots: { index: false, follow: false } };
export default function Demo() {
  return <PhoneDemo pages={[["Trang chọn tàu", `${GROUP_PATH}/demo/trang`], ["Lịch trình MSC", `${GROUP_PATH}/demo/msc`], ["Lịch trình Royal Princess", `${GROUP_PATH}/demo/alaska`], ["Bản đang chạy", GROUP_PATH]]} />;
}
