import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { QuoteToolbar } from "@/components/quote/quote-toolbar";
import { TourPdf } from "@/components/tours/tour-pdf";
import { attractionsOf, cleanTourName, pdfFileName } from "@/lib/tour-pdf-layout";
import { findBySlug, loadTourFull, slugBase } from "@/lib/tour-slug";
import { flagOf, isFull } from "@/lib/tour-utils";

// LỊCH TRÌNH TOUR GỬI KHÁCH — baogia.vivatrip.vn/lt/dubai-6n5d. Ai có link cũng xem được (không cần mật khẩu).
// Có giá các ngày khởi hành còn chỗ (tối đa 16 ngày; ngày trùng giá gộp 1 ô). Không có nút nội bộ của sale. Nút "Tải PDF" tải file dựng sẵn (/lt/<tên>/pdf).
export const dynamic = "force-dynamic";
const HOTLINE = "0942988699";

const get = cache(async (slug: string) => {
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return {};
  const r = await findBySlug(slug);
  return r.one ? { tour: await loadTourFull(r.one.id) } : { many: r.many };
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { tour: t } = await get((await params).slug);
  if (!t) return { title: "Lịch trình tour – VivaTrip", robots: { index: false, follow: false } };
  const dur = t.days ? ` ${t.days}N${t.nights ?? t.days - 1}Đ` : "";
  const title = `${flagOf(t)} Lịch trình ${cleanTourName(t.name)}${dur} – VivaTrip`;
  const description = [t.airline ? `Bay ${t.airline.split(/[,(]/)[0].trim()}` : "", t.from_city ? `Khởi hành ${t.from_city}` : "", ...attractionsOf(t.itinerary, t.from_city, 5)].filter(Boolean).join(" · ");
  const cover = t.cover_url || t.images[0];
  return { title, description, robots: { index: false, follow: false }, openGraph: { title, description, siteName: "VivaTrip", ...(cover ? { images: [{ url: cover }] } : {}) } };
}

export default async function LtTourPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await get(slug);
  if (r.many?.length) {
    return (
      <main className="mx-auto min-h-dvh max-w-lg bg-paper px-4 py-8">
        <h1 className="mb-4 font-display text-xl text-ink">Chọn lịch trình</h1>
        <div className="space-y-2">
          {r.many.map((t) => (
            <Link key={t.id} href={`/lt/${slugBase(t)}-${t.id.slice(0, 6)}`} className="block rounded-xl bg-white px-4 py-3 font-bold text-ink shadow-card">
              {flagOf(t)} {cleanTourName(t.name)} · {t.days}N{t.nights}Đ{t.from_city ? ` · từ ${t.from_city}` : ""}
            </Link>
          ))}
        </div>
      </main>
    );
  }
  const t = r.tour;
  if (!t) notFound();
  // Chỉ đưa giá bán cho khách — bỏ com, số chỗ, đã bán (trang công khai).
  const departures = t.departures
    .filter((d) => !isFull(d))
    .slice(0, 16)
    .map((d) => ({ ...d, com: null, seats: null, sold: null }));
  return (
    <main className="min-h-dvh bg-paper pb-8 print:bg-white print:pb-0">
      <QuoteToolbar salePhone={HOTLINE} fileName={pdfFileName(t.name)} pdfHref={`/lt/${slug}/pdf`} />
      <div className="sm:px-4 print:px-0">
        <TourPdf tour={t} departures={departures} />
      </div>
    </main>
  );
}
