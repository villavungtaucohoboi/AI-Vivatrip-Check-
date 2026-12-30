import Link from "next/link";
import { ArrowLeft, Ship } from "lucide-react";
import { SoloTourForm } from "@/components/admin/solo-tour-form";
import { r2Ready } from "@/lib/r2";
import { readSolo } from "@/lib/solo-tour";
import { EMPTY_SOLO, SOLO_PATH } from "@/lib/solo-tour-core";

export const dynamic = "force-dynamic";
export const metadata = { title: "Giá tour Hạ Long – Yên Tử – Quang Hanh" };

export default async function SoloTourPage() {
  let error = r2Ready();
  let info = EMPTY_SOLO;
  if (!error) {
    try {
      info = await readSolo();
    } catch (e) {
      error = (e as Error).message;
    }
  }
  const link = `https://baogia.vivatrip.vn${SOLO_PATH}`;
  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Quản lý sản phẩm
      </Link>
      <h1 className="mt-3 flex items-center gap-2 font-display text-2xl text-ink"><Ship className="h-6 w-6 text-teal" /> Hạ Long – Yên Tử – Quang Hanh</h1>
      <p className="mt-1 text-sm text-ink-muted">Điền giá rồi bấm Lưu, trang khách đổi ngay. Chỉ nhập giá bán. Link gửi khách: <a href={link} target="_blank" rel="noopener noreferrer" className="break-all font-semibold text-teal-dark underline">{link}</a></p>
      {error ? <p className="mt-5 rounded-xl bg-danger-light px-3.5 py-2.5 text-sm text-danger">{error}</p> : <SoloTourForm start={info} />}
    </div>
  );
}
