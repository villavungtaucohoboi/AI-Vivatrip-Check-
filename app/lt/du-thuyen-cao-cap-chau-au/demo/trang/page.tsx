import { CruiseChooser } from "@/components/luxury/cruise-chooser";

export const revalidate = 300;
export const metadata = { title: "Bản demo trang chọn tàu – VivaTrip", robots: { index: false, follow: false } };
export default function DemoPage() {
  return <CruiseChooser />;
}
