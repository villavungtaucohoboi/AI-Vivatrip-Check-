import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-auth";
import { cleanPrice } from "@/lib/cruise-price-core";
import { PRICE_TAG, writePrice } from "@/lib/cruise-prices";
import { optionOf } from "@/lib/luxury-cruises";
import { r2Ready } from "@/lib/r2";

export async function POST(req: NextRequest) {
  if (!(await isAdminSession())) return NextResponse.json({ error: "Chưa đăng nhập Admin" }, { status: 401 });
  const missing = r2Ready();
  if (missing) return NextResponse.json({ error: missing }, { status: 500 });
  const body = (await req.json().catch(() => null)) as { slug?: unknown } | null;
  const o = typeof body?.slug === "string" ? optionOf(body.slug) : null;
  if (!o) return NextResponse.json({ error: "Không có phương án này" }, { status: 400 });
  const price = cleanPrice(o, body);
  if (typeof price === "string") return NextResponse.json({ error: price }, { status: 400 });
  try {
    await writePrice(o.slug, price);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
  revalidateTag(PRICE_TAG);
  revalidatePath("/lt/tau-cao-cap", "layout");
  return NextResponse.json({ ok: true });
}
