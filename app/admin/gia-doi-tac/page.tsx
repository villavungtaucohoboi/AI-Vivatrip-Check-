import { PriceSync } from "@/components/admin/price-sync";

export const metadata = { title: "Đồng bộ bảng giá đối tác · VivaTrip" };

export default function PriceSyncPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-7">
      <PriceSync />
    </main>
  );
}
