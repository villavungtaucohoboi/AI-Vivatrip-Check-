import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { createServiceClient as createClient } from "@/lib/supabase/service"; // ghi bằng khoá máy chủ (RLS chặn ghi công khai)

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  revalidatePath("/admin/products");
  revalidatePath("/search");
  revalidateTag("products");
  return NextResponse.json({ ok: true });
}

// Chấm sao nhanh từ bảng danh sách sản phẩm: body { star: 1..5 | null }
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as { star?: unknown };
  const star = body.star === null ? null : Number(body.star);
  if (star !== null && !(Number.isInteger(star) && star >= 1 && star <= 5)) {
    return NextResponse.json({ error: "Hạng sao phải từ 1 đến 5" }, { status: 400 });
  }
  const supabase = await createClient();
  const { error } = await supabase.from("products").update({ star }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  revalidatePath("/admin/products");
  revalidatePath(`/products/${id}`);
  revalidatePath("/search");
  revalidateTag("products");
  return NextResponse.json({ ok: true, star });
}
