import { NextRequest, NextResponse } from "next/server";
import { searchResorts, type ResortSearchBody } from "@/lib/resort-search";

export type { ResortPartner, ResortRateResult, ResortResult, ResortSearchResponse } from "@/lib/resort-search";

export async function POST(req: NextRequest) {
  try {
    return NextResponse.json(await searchResorts((await req.json().catch(() => ({}))) as ResortSearchBody));
  } catch (e) {
    const message = (e as { message?: string })?.message ?? "Lỗi tìm kiếm";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
