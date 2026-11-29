// Dung lượng đang dùng so với gói miễn phí — chỉ Admin (middleware chặn /api/admin/*).
import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { usageWarnings, type UsageStats } from "@/lib/usage-limits";

export async function GET() {
  try {
    const { data, error } = await createServiceClient().rpc("usage_stats");
    if (error) throw new Error(error.message);
    const stats = data as UsageStats;
    return NextResponse.json({ stats, warnings: usageWarnings(stats) }, { headers: { "Cache-Control": "private, max-age=600" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Lỗi đo dung lượng" }, { status: 500 });
  }
}
