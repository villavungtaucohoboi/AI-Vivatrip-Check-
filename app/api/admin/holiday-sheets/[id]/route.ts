import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createServiceClient as createClient } from "@/lib/supabase/service"; // ghi bằng khoá máy chủ (RLS chặn ghi công khai)

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body: { name?: string; default_year?: number; sort_order?: number } = await req.json();

  const supabase = await createClient();
  const { error } = await supabase.from("holiday_fund_sheets").update(body).eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/holiday-funds");
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { error } = await supabase.from("holiday_fund_sheets").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/holiday-funds");
  return NextResponse.json({ ok: true });
}
