import Link from "next/link";
import { ArrowLeft, Ship } from "lucide-react";
import { CruisePriceForm } from "@/components/admin/cruise-price-form";
import { applyPrices } from "@/lib/cruise-price-core";
import { readPrices } from "@/lib/cruise-prices";
import { OPTIONS } from "@/lib/luxury-cruises";
import { r2Ready } from "@/lib/r2";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sửa giá tàu cao cấp" };

export default async function CruisePricePage() {
  let error = r2Ready();
  let options = OPTIONS;
  if (!error) {
    try {
      options = applyPrices(OPTIONS, await readPrices());
    } catch (e) {
      error = (e as Error).message;
    }
  }
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Quản lý sản phẩm
      </Link>
      <h1 className="mt-3 flex items-center gap-2 font-display text-2xl text-ink">
        <Ship className="h-6 w-6 text-teal" /> Sửa giá tàu cao cấp
      </h1>
      <p className="mt-1 text-sm text-ink-muted">Bấm Lưu là trang khách baogia.vivatrip.vn/tau-cao-cap đổi giá ngay. Để trống ô giá thì trang hiện “Liên hệ”. Chỉ nhập giá bán.</p>
      {error ? (
        <p className="mt-5 rounded-xl bg-danger-light px-3.5 py-2.5 text-sm text-danger">{error}</p>
      ) : (
        <div className="mt-5 space-y-5">{options.map((o) => <CruisePriceForm key={o.slug} o={o} />)}</div>
      )}
    </div>
  );
}
