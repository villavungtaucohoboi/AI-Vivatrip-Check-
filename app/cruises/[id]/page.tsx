import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public-client";
import { fetchCruiseById } from "@/lib/cruise-data";
import { publicCruise } from "@/lib/cruise-public";
import { CruiseSaleView } from "@/components/cruises/cruise-sale-view";
import type { Cruise } from "@/lib/cruise-types";

export const dynamic = "force-dynamic";

// Trang công khai của 1 du thuyền — đây là "Link lịch trình" Sale copy gửi khách.
// Bỏ giá, chiết khấu, file và link gốc của đối tác TRƯỚC khi gửi xuống trình duyệt.
const load = cache(async (id: string): Promise<Cruise | null> => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = createPublicClient();
  const cruise = await fetchCruiseById(supabase, id);
  if (!cruise || !cruise.is_active) return null;
  if (!cruise.images.length) {
    // Bản "Dinner"/"Day" cùng tên dùng chung bộ ảnh (giống trang danh sách)
    const { data: sib } = await supabase.from("cruises").select("id").eq("name", cruise.name).neq("id", id);
    for (const s of sib ?? []) {
      const other = await fetchCruiseById(supabase, s.id as string);
      if (other?.images.length) {
        cruise.images = other.images;
        break;
      }
    }
  }
  return publicCruise(cruise);
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const c = await load((await params).id);
  if (!c) return { title: "Du thuyền – VivaTrip" };
  const description = [c.duration_label, c.capacity ? `${c.capacity} chỗ` : ""].filter(Boolean).join(" · ") || undefined;
  return {
    title: `${c.name} – VivaTrip`,
    description,
    robots: { index: false, follow: false },
    openGraph: { title: `${c.name} – VivaTrip`, description, images: [c.images[0]?.url || "/brand/vivatrip-logo.png"] },
  };
}

export default async function CruiseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const cruise = await load((await params).id);
  if (!cruise) notFound();

  return (
    <main className="mx-auto max-w-2xl px-4 py-5 sm:px-6 sm:py-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/vivatrip-logo.png" alt="VivaTrip" className="mx-auto mb-1 h-9 w-auto" />
      <CruiseSaleView cruises={[cruise]} single />
    </main>
  );
}
