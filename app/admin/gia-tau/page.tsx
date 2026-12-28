import Link from "next/link";
import { ArrowLeft, Ship } from "lucide-react";
import { CruisePlanner, type StockTour } from "@/components/admin/cruise-planner";
import { readPlan } from "@/lib/cruise-plan";
import { basePrice, familyOf, fullPlan, imagesOf, normalize, type SavedPlan } from "@/lib/cruise-plan-core";
import { MONTHS, OPTIONS, flightOf } from "@/lib/luxury-cruises";
import { r2Ready } from "@/lib/r2";
import { todayVN } from "@/lib/tour-utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tour tàu cao cấp theo tháng" };

export default async function CruisePlanPage() {
  let error = r2Ready();
  let saved: SavedPlan = normalize({});
  if (!error) {
    try {
      saved = await readPlan();
    } catch (e) {
      error = (e as Error).message;
    }
  }
  const stock: StockTour[] = OPTIONS.map((o) => ({ slug: o.slug, family: familyOf(o), name: o.name, ship: o.ship, duration: o.duration, flight: flightOf(o).text, img: o.cover.src, images: imagesOf(o).map((x) => ({ src: x.src, alt: x.alt })), price: basePrice(o) }));
  return (
    <div className="mx-auto max-w-[1480px] px-4 py-6">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Quản lý sản phẩm
      </Link>
      <h1 className="mt-3 flex items-center gap-2 font-display text-2xl text-ink">
        <Ship className="h-6 w-6 text-teal" /> Tour tàu cao cấp theo tháng
      </h1>
      <p className="mt-1 text-sm text-ink-muted">Thêm tour, nhập ngày đi và giá, rồi bấm Lưu. Trang khách baogia.vivatrip.vn/tau-cao-cap đổi ngay. Chỉ nhập giá bán.</p>
      {error ? (
        <p className="mt-5 rounded-xl bg-danger-light px-3.5 py-2.5 text-sm text-danger">{error}</p>
      ) : (
        <CruisePlanner rev={saved.rev} start0={{ months: fullPlan(saved.months), covers: saved.covers, names: saved.names, prices: saved.prices, percents: saved.percents }} stock={stock} start={MONTHS.find((m) => m >= todayVN().slice(0, 7)) ?? MONTHS[0]} />
      )}
    </div>
  );
}
