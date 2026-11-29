import { createClient } from "@/lib/supabase/server";
import { fetchAll } from "@/lib/fetch-all";
import { BulkPageHeader } from "@/components/admin/bulk/bulk-ui";
import { ResortPricingSheet, type ResortRow } from "@/components/admin/bulk/resort-pricing-sheet";
import type { HotelRate } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ResortBulkEditPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  // select("*") để vẫn chạy khi chưa chạy SQL 0026 (các cột mới sẽ là undefined)
  // Đọc ĐỦ theo trang (trước: cắt 1.000 dòng + .in(hàng trăm mã) → URL quá dài)
  const [resorts, allRates, allImgs] = await Promise.all([
    fetchAll((a, b) => supabase.from("products").select("*").in("type", ["resort", "hotel", "homestay"]).order("area").order("product_name").order("id").range(a, b)),
    fetchAll((a, b) => supabase.from("hotel_rates").select("*").order("id").range(a, b)),
    fetchAll((a, b) => supabase.from("product_images").select("product_id, image_url, sort_order").order("sort_order").order("id").range(a, b)),
  ]);
  const idSet = new Set(resorts.map((r) => r.id as string));
  const rates = allRates.filter((r) => idSet.has(r.product_id as string));
  const imgs = allImgs.filter((r) => idSet.has(r.product_id as string));
  const images: Record<string, string[]> = {};
  for (const im of (imgs ?? []) as { product_id: string; image_url: string }[]) {
    (images[im.product_id] ??= []).push(im.image_url);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <BulkPageHeader
        title="Resort · Khách sạn · Homestay — Bảng giá"
        subtitle="Mỗi nơi tự khai các GIAI ĐOẠN giá (thường, cao điểm, đỉnh điểm, lễ Tết…) với khoảng ngày riêng. Dán hợp đồng / ảnh bảng giá để AI điền sẵn, xem lại rồi Lưu."
      />
      <a href="/admin/bulk/resort/import" className="mb-3 inline-flex items-center gap-1.5 rounded-xl border border-teal/40 bg-teal-light/50 px-3 py-2 text-[13px] font-bold text-teal-dark">
        📥 Nhập file Excel bảng giá (nhiều khách sạn 1 lần)
      </a>
      <ResortPricingSheet resorts={(resorts ?? []) as ResortRow[]} rates={(rates ?? []) as HotelRate[]} images={images} openNew={sp.new === "1"} />
    </main>
  );
}
