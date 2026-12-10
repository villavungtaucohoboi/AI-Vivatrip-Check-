import { NextRequest, NextResponse } from "next/server";
import { getAllProducts } from "@/lib/catalog";
import { pickGallery, stayGroupKey } from "@/lib/ai-quote";
import { createPublicClient } from "@/lib/supabase/public-client";

export const dynamic = "force-dynamic";

// Ảnh slide của 1 nơi ở: ảnh bìa + ảnh của dòng sản phẩm + ảnh các dòng cùng khách sạn (đối tác khác). ?product=<id>[&max=12]
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("product");
  const max = Math.min(20, Math.max(1, Number(req.nextUrl.searchParams.get("max")) || 12));
  const products = await getAllProducts();
  const p = products.find((x) => x.id === id);
  if (!p) return NextResponse.json({ error: "Không tìm thấy sản phẩm." }, { status: 404 });
  const key = stayGroupKey(p);
  const sib = products.filter((x) => x.id !== p.id && stayGroupKey(x) === key);
  const { data } = await createPublicClient()
    .from("product_images")
    .select("product_id,image_url,sort_order")
    .in("product_id", [p.id, ...sib.map((x) => x.id)])
    .order("sort_order");
  const rows = data ?? [];
  const own = rows.filter((r) => r.product_id === p.id).map((r) => r.image_url as string);
  const others = [...sib.map((x) => x.thumbnail_url ?? ""), ...rows.filter((r) => r.product_id !== p.id).map((r) => r.image_url as string)];
  return NextResponse.json({ images: pickGallery(p.thumbnail_url, own, others, max) });
}
