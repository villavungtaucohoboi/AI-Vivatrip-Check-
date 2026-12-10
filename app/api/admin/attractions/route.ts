import { NextRequest, NextResponse } from "next/server";
import { sanitizeAttraction } from "@/lib/attraction-sanitize";
import { createServiceClient } from "@/lib/supabase/service";

// Thư viện điểm tham quan (Admin — /api/admin/* đã khoá bằng middleware). Ghi bằng service role.
export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await createServiceClient().from("attractions").select("*").order("area").order("sort").order("name");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ attractions: data ?? [] });
}

export async function POST(req: NextRequest) {
  const s = sanitizeAttraction(await req.json().catch(() => null));
  if (!s.ok) return NextResponse.json({ error: s.error }, { status: 400 });
  const sb = createServiceClient();
  // slug trùng → thêm hậu tố
  let slug = s.value.slug || "diem";
  for (let i = 2; i < 50; i++) {
    const { data } = await sb.from("attractions").select("id").eq("slug", slug).maybeSingle();
    if (!data) break;
    slug = `${s.value.slug}-${i}`;
  }
  const { data, error } = await sb.from("attractions").insert({ ...s.value, slug }).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ attraction: data });
}
