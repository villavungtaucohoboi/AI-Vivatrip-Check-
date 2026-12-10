import { NextRequest, NextResponse } from "next/server";
import { sanitizeAttraction } from "@/lib/attraction-sanitize";
import { createServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };
const UUID = /^[0-9a-f-]{36}$/i;

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ error: "Không tìm thấy." }, { status: 404 });
  const s = sanitizeAttraction(await req.json().catch(() => null));
  if (!s.ok) return NextResponse.json({ error: s.error }, { status: 400 });
  const { slug: _slug, ...patch } = s.value; // giữ slug cũ (khoá seed)
  const { data, error } = await createServiceClient()
    .from("attractions")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Không tìm thấy." }, { status: 404 });
  return NextResponse.json({ attraction: data });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ error: "Không tìm thấy." }, { status: 404 });
  const { error } = await createServiceClient().from("attractions").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
