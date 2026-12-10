import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AttractionsManager } from "@/components/admin/attractions-manager";
import { priceMap, type Attraction } from "@/lib/ai-quote";
import { loadServicePrices } from "@/lib/ai-quote-server";
import { createServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";
export const metadata = { title: "Điểm tham quan & giá dịch vụ · Admin", robots: { index: false } };

export default async function AdminAttractionsPage() {
  const { data, error } = await createServiceClient().from("attractions").select("*").order("area").order("sort").order("name");
  const prices = [...priceMap(await loadServicePrices()).values()].sort((a, b) => a.sort - b.sort);
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" />
        Quay lại quản lý sản phẩm
      </Link>
      <h1 className="mb-1 font-display text-2xl text-ink">Điểm tham quan & giá dịch vụ</h1>
      <p className="mb-5 text-sm text-ink-muted">
        Thư viện dùng cho <b>Tạo báo giá bằng AI</b> (/bao-gia): AI chọn điểm tham quan theo khu vực, giá vé × số khách được cộng vào báo giá. Ảnh điểm tham quan hiện trên slide lịch trình gửi khách.
      </p>
      {error ? (
        <p className="rounded-xl bg-danger-light p-4 text-danger">Chưa chạy SQL 0039_attractions_ai_quote.sql trên Supabase ({error.message}).</p>
      ) : (
        <AttractionsManager initial={(data ?? []) as Attraction[]} initialPrices={prices} />
      )}
    </main>
  );
}
