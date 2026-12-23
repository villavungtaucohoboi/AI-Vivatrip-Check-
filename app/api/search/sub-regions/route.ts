import { NextRequest, NextResponse } from "next/server";
import { getCachedSubRegionsForArea } from "@/lib/product-search";

/** Tiểu khu vực của 1 khu vực (cho bộ lọc) — trình duyệt khỏi phải tải cả thư viện Supabase */
export async function GET(req: NextRequest) {
  const area = (req.nextUrl.searchParams.get("area") ?? "").trim().slice(0, 100);
  if (!area) return NextResponse.json({ subRegions: [] });
  try {
    return NextResponse.json({ subRegions: await getCachedSubRegionsForArea(area) });
  } catch {
    return NextResponse.json({ subRegions: [] });
  }
}
