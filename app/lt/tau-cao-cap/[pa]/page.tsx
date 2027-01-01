import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TourDetail } from "@/components/luxury/tour-detail";
import { cityOf, flightOf, thumb, vndK } from "@/lib/luxury-cruises";
import { load, range, type P } from "./load";

export async function generateMetadata(p: P): Promise<Metadata> {
  const r = await load(p);
  if (!r) return { title: "Lịch trình tàu cao cấp – VivaTrip", robots: { index: false, follow: false } };
  const { o, t } = r;
  const title = `${o.ship}: ${o.name}${t?.dates.length ? ` (${range(o, t.dates)})` : ""} – VivaTrip`;
  const description = `${o.duration}${t?.price ? `, giá từ ${vndK(t.price)}/người, ${flightOf(o).text.toLowerCase()}` : ` từ ${cityOf(o)}`}. ${o.highlights.join(" · ")}`;
  return { title, description, robots: { index: false, follow: false }, openGraph: { title, description, siteName: "VivaTrip", images: [{ url: thumb(o.cover) }] } };
}

export default async function LuxuryCruiseDetail(p: P) {
  const r = await load(p);
  if (!r) notFound();
  const q = await p.searchParams;
  return <TourDetail r={r} picked={Boolean(q.thang || q.di)} />;
}
