import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { createServiceClient as createClient } from "@/lib/supabase/service"; // ghi bằng khoá máy chủ (RLS chặn ghi công khai)

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: productId } = await params;
  const { imageUrls }: { imageUrls: string[] } = await req.json().catch(() => ({ imageUrls: null }));
  if (!Array.isArray(imageUrls)) return NextResponse.json({ error: "Thiếu danh sách ảnh" }, { status: 400 });
  const supabase = await createClient();

  // GHI MỚI TRƯỚC, XOÁ CŨ SAU (trước: xoá hết rồi mới ghi → ghi lỗi là mất sạch ảnh)
  const { data: old, error: oldError } = await supabase.from("product_images").select("id").eq("product_id", productId);
  if (oldError) return NextResponse.json({ error: oldError.message }, { status: 400 });
  if (imageUrls.length > 0) {
    const { error: insertError } = await supabase.from("product_images").insert(
      imageUrls.map((image_url, sort_order) => ({ product_id: productId, image_url, sort_order }))
    );
    if (insertError) return NextResponse.json({ error: insertError.message }, { status: 400 });
  }
  const oldIds = (old ?? []).map((r) => r.id as string);
  for (let i = 0; i < oldIds.length; i += 150) {
    const { error: deleteError } = await supabase.from("product_images").delete().in("id", oldIds.slice(i, i + 150));
    if (deleteError) return NextResponse.json({ error: deleteError.message }, { status: 400 });
  }

  const { error: updateError } = await supabase
    .from("products")
    .update({ thumbnail_url: imageUrls[0] ?? null })
    .eq("id", productId);
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 400 });

  revalidatePath(`/admin/products/${productId}/edit`);
  revalidatePath(`/products/${productId}`);
  revalidatePath("/search");
  revalidateTag("products");
  return NextResponse.json({ ok: true });
}
