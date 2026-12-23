import { NextRequest, NextResponse } from "next/server";
import { searchProducts } from "@/lib/product-search";
import type { SearchRequestBody } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    return NextResponse.json(await searchProducts((await req.json()) as SearchRequestBody));
  } catch (e) {
    const message = (e as { message?: string })?.message ?? "Lỗi tìm kiếm";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
