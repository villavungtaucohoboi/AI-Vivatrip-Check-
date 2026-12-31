import Link from "next/link";
import { ArrowLeft, Ship } from "lucide-react";
import { EuropaTourForm } from "@/components/admin/europa-tour-form";
import { readEuropa } from "@/lib/europa-tour";
import { DEFAULT_EUROPA, EUROPA_PATH } from "@/lib/europa-tour-core";
import { r2Ready } from "@/lib/r2";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ngày đi và giá tour MSC World Europa" };

export default async function EuropaTourPage() {
  let error = r2Ready();
  let info = DEFAULT_EUROPA;
  if (!error) {
    try {
      info = await readEuropa();
    } catch (e) {
      error = (e as Error).message;
    }
  }
  const link = `https://baogia.vivatrip.vn${EUROPA_PATH}`;
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Quản lý sản phẩm
      </Link>
      <h1 className="mt-3 flex items-center gap-2 font-display text-2xl text-ink"><Ship className="h-6 w-6 shrink-0 text-teal" /> MSC World Europa</h1>
      <p className="mt-1 text-sm text-ink-muted">Cài ngày khởi hành và giá bán rồi bấm Lưu, trang khách đổi ngay. Link gửi khách: <a href={link} target="_blank" rel="noopener noreferrer" className="break-all font-semibold text-teal-dark underline">{link}</a></p>
      {error ? <p className="mt-5 rounded-xl bg-danger-light px-3.5 py-2.5 text-sm text-danger">{error}</p> : <EuropaTourForm start={info} />}
    </div>
  );
}
