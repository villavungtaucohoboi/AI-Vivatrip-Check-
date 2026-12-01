// KIỂM TRA THIẾU: sản phẩm chưa có ảnh / ảnh ít / chưa có nội dung / chưa có giá — lọc + tải Excel. (/admin/* đã khoá mật khẩu Admin)
import { createClient } from "@/lib/supabase/server";
import { fetchAll } from "@/lib/fetch-all";
import { auditRow, type AuditInput } from "@/lib/content-audit";
import { ContentAudit } from "@/components/admin/content-audit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kiểm tra thiếu ảnh & nội dung · VivaTrip" };

export default async function ContentAuditPage() {
  const sb = await createClient();
  const [products, imgs] = await Promise.all([
    fetchAll((a, b) =>
      sb.from("products").select("id, product_code, product_name, type, area, note, price, price_weekday, updated_at").order("area").order("product_name").order("id").range(a, b)
    ),
    fetchAll((a, b) => sb.from("product_images").select("product_id").order("id").range(a, b)),
  ]);
  const count = new Map<string, number>();
  for (const i of (imgs ?? []) as { product_id: string }[]) count.set(i.product_id, (count.get(i.product_id) ?? 0) + 1);
  const rows = ((products ?? []) as Omit<AuditInput, "images">[]).map((p) => auditRow({ ...p, images: count.get(p.id) ?? 0 }));
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <ContentAudit rows={rows} />
    </main>
  );
}
