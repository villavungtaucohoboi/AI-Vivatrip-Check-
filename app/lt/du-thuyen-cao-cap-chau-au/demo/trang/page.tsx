import { CruiseChooser } from "@/components/luxury/cruise-chooser";
import { GROUP_PATH } from "@/lib/europa-tour-core";

export const revalidate = 300;
export const metadata = { title: "Bản demo trang chọn tàu – VivaTrip", robots: { index: false, follow: false } };
export default function DemoPage() {
  return <CruiseChooser eu={`${GROUP_PATH}/demo/msc`} al={`${GROUP_PATH}/demo/alaska`} />;
}
